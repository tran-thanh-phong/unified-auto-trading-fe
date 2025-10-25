# API Integration

This directory contains the type-safe API client and service layer for communicating with the backend REST API.

## Directory Structure

```
src/api/
├── client.ts           # Base openapi-fetch client with auth middleware
├── generated.ts        # Auto-generated types from OpenAPI spec (gitignored)
├── services/
│   ├── index.ts       # Service exports
│   ├── bots.service.ts
│   ├── strategies.service.ts
│   └── connectors.service.ts
└── README.md          # This file
```

## Getting Started

### 1. Generate API Types

Before using the API client, you need to generate TypeScript types from the backend OpenAPI spec:

```bash
# Make sure the backend server is running on http://localhost:5001
npm run generate:api
```

This will:
- Fetch the OpenAPI spec from `http://localhost:5001/swagger/v1/swagger.json`
- Generate TypeScript types in `src/api/generated.ts`
- Provide full type safety for all API requests

**Note:** `generated.ts` is gitignored. Each developer must run this command locally.

### 2. Use Services in Stores/Components

Import services from the centralized export:

```typescript
import { botsService, strategiesService, connectorsService } from '@/api/services';

// All service calls return ApiResponse<T>
const response = await botsService.getAll();

if (response.success) {
  const bots = response.data; // Fully typed!
} else {
  console.error(response.error?.message);
}
```

## API Client Architecture

### Base Client (`client.ts`)

The base client uses `openapi-fetch` for type-safe HTTP requests:

**Features:**
- Automatically injects JWT Bearer token from Supabase session
- Type-safe requests/responses based on OpenAPI spec
- Configured via `VITE_API_BASE_URL` environment variable

**Authentication Middleware:**
```typescript
client.use({
  async onRequest({ request }) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      request.headers.set('Authorization', `Bearer ${session.access_token}`);
    }
    return request;
  },
});
```

### Service Layer (`services/`)

Each service file corresponds to a backend endpoint group (based on OpenAPI tags):

| Service | Endpoints | Operations |
|---------|-----------|------------|
| `bots.service.ts` | `/api/bots/*` | CRUD, start, stop, pause |
| `strategies.service.ts` | `/api/strategies/*` | CRUD, validate, clone |
| `connectors.service.ts` | `/api/connectors/*` | CRUD, test connection, get balance |

### Response Format

All service functions return a standardized response:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}
```

## Adding New Services

When the backend adds new endpoints:

1. **Regenerate types:**
   ```bash
   npm run generate:api
   ```

2. **Create new service file** (if new endpoint group):
   ```typescript
   // src/api/services/newfeature.service.ts
   import { client, handleApiResponse, type ApiResponse } from '../client';
   import type { NewFeature } from '../../types';

   export const newFeatureService = {
     async getAll(): Promise<ApiResponse<NewFeature[]>> {
       return handleApiResponse(
         client.GET('/api/newfeature')
       );
     },
     // ... other methods
   };
   ```

3. **Export from index:**
   ```typescript
   // src/api/services/index.ts
   export { newFeatureService } from './newfeature.service';
   ```

4. **Update stores to use the service:**
   ```typescript
   // src/store/newFeatureStore.ts
   import { newFeatureService } from '../api/services';
   ```

## Error Handling

Services handle errors at multiple levels:

1. **Network errors** - Caught and wrapped in `ApiResponse.error`
2. **HTTP errors** - Status codes mapped to error messages
3. **Store level** - Stores log errors and update loading states
4. **Component level** - Toast notifications for user feedback

**Example:**
```typescript
try {
  const response = await botsService.create(botData);

  if (!response.success) {
    throw new Error(response.error?.message || 'Failed to create bot');
  }

  // Success - data is fully typed
  const newBot = response.data;
} catch (error) {
  console.error('Error creating bot:', error);
  toast({ title: 'Failed to create bot', status: 'error' });
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5001/api` |
| `VITE_SUPABASE_URL` | Supabase project URL | Required |
| `VITE_SUPABASE_SUPABASE_ANON_KEY` | Supabase anon key (for auth) | Required |

## Type Safety

The OpenAPI-driven approach provides:
- ✅ Type-safe request parameters
- ✅ Type-safe response data
- ✅ Auto-completion in IDE
- ✅ Compile-time error detection
- ✅ Single source of truth (OpenAPI spec)

**Before OpenAPI:**
```typescript
// No type safety, easy to break
const response = await fetch('/api/bots');
const bots = await response.json(); // any type
```

**After OpenAPI:**
```typescript
// Full type safety
const response = await botsService.getAll();
const bots = response.data; // Bot[] type
```

## Troubleshooting

### Generated types are missing

**Solution:** Run `npm run generate:api` with backend server running.

### TypeScript errors after backend changes

**Solution:** Regenerate types to sync with latest API spec.

### Authentication errors (401)

**Solution:** Check that Supabase session is active. The client auto-injects JWT tokens but requires a valid session.

### CORS errors

**Solution:** Ensure backend allows requests from the frontend origin (usually `http://localhost:5173` for Vite dev server).
