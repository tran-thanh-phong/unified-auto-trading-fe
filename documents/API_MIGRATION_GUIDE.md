# API Migration Guide

This document explains the backend API integration that has been set up in this project.

## What Changed?

### Before
- Supabase was used for both **authentication** and **database operations**
- Stores directly queried Supabase tables (`bots`, `strategies`, `connectors`)
- Manual type definitions for all data structures

### After
- Supabase is used **only for authentication**
- All data operations go through the **backend REST API**
- **Type-safe API client** generated from OpenAPI spec
- Service layer provides clean abstraction over HTTP calls

## Architecture Overview

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│  React Components                           │
└──────┬──────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│  Zustand Stores (botsStore, etc.)          │
│  - No longer calls Supabase directly       │
│  - Now calls API services                  │
└──────┬──────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│  API Services (botsService, etc.)          │
│  - Type-safe wrappers                      │
│  - Standardized error handling             │
└──────┬──────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│  openapi-fetch Client                      │
│  - Auto-injects JWT from Supabase          │
│  - Type-safe based on OpenAPI spec         │
└──────┬──────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│  Backend REST API (http://localhost:5001)  │
│  - Validates JWT tokens                    │
│  - Filters by user_id                      │
│  - Returns standardized responses          │
└─────────────────────────────────────────────┘
```

## Quick Start

### 1. Install Dependencies

Already done! The following packages were installed:
- `openapi-typescript` - Generates TypeScript types from OpenAPI spec
- `openapi-fetch` - Type-safe fetch client

### 2. Configure Environment

Update your `.env.local` file:

```env
# Supabase (auth only)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_SUPABASE_ANON_KEY=your-anon-key

# Backend API
VITE_API_BASE_URL=http://localhost:5001/api
```

### 3. Start Backend Server

Make sure your backend API is running on `http://localhost:5001`.

### 4. Generate API Types

Run this command to generate TypeScript types from the OpenAPI spec:

```bash
npm run generate:api
```

This creates `src/api/generated.ts` with all type definitions based on your backend's Swagger spec.

**Important:** This file is gitignored, so each developer needs to run this command locally.

### 5. Start Development

```bash
npm run dev
```

The app will now use the backend API for all data operations!

## Files Changed

### New Files Created

```
src/api/
├── client.ts                    # Base API client with auth
├── generated.ts                 # Auto-generated types (gitignored)
├── services/
│   ├── index.ts                # Service exports
│   ├── bots.service.ts         # Bots API endpoints
│   ├── strategies.service.ts   # Strategies API endpoints
│   └── connectors.service.ts   # Connectors API endpoints
└── README.md                    # API documentation
```

### Modified Files

```
package.json                     # Added npm script and dependencies
.gitignore                       # Added generated.ts
CLAUDE.md                        # Updated architecture docs
src/store/botsStore.ts          # Now uses botsService
src/store/strategiesStore.ts    # Now uses strategiesService
src/store/connectorsStore.ts    # Now uses connectorsService
```

### Removed Dependencies

The old `src/services/api.ts` and `src/services/userService.ts` files are now replaced by the new service layer. They can be removed if not needed.

## Usage Examples

### In Stores

**Before (Supabase):**
```typescript
import { supabase } from '../lib/supabase';

const { data, error } = await supabase
  .from('bots')
  .select('*')
  .order('created_at', { ascending: false });

if (error) throw error;
set({ bots: data || [] });
```

**After (Backend API):**
```typescript
import { botsService } from '../api/services';

const response = await botsService.getAll();

if (!response.success) {
  throw new Error(response.error?.message);
}

set({ bots: response.data });
```

### In Components

Components don't need to change! They still use the same Zustand stores with the same interface.

```typescript
import { useBotsStore } from '@/store/botsStore';

function BotsPage() {
  const { bots, loading, fetchBots } = useBotsStore();

  useEffect(() => {
    fetchBots(); // Now calls backend API instead of Supabase
  }, [fetchBots]);

  // ... rest of component
}
```

## Available Services

### Bots Service

```typescript
import { botsService } from '@/api/services';

// Get all bots
await botsService.getAll();

// Get bot by ID
await botsService.getById(id);

// Create bot
await botsService.create(botData);

// Update bot
await botsService.update(id, updates);

// Delete bot
await botsService.delete(id);

// Control operations
await botsService.start(id);
await botsService.stop(id);
await botsService.pause(id);
```

### Strategies Service

```typescript
import { strategiesService } from '@/api/services';

// CRUD operations
await strategiesService.getAll();
await strategiesService.getById(id);
await strategiesService.create(data);
await strategiesService.update(id, updates);
await strategiesService.delete(id);

// Additional operations
await strategiesService.validate({ engine, code, parameters });
await strategiesService.clone(id, newName);
```

### Connectors Service

```typescript
import { connectorsService } from '@/api/services';

// CRUD operations
await connectorsService.getAll();
await connectorsService.getById(id);
await connectorsService.create(data);
await connectorsService.update(id, updates);
await connectorsService.delete(id);

// Exchange operations
await connectorsService.testConnection(id);
await connectorsService.getBalance(id);
await connectorsService.refreshStatus(id);
```

## Response Format

All service methods return a standardized response:

```typescript
interface ApiResponse<T> {
  success: boolean;      // True if request succeeded
  data?: T;             // Response data (fully typed)
  error?: ApiError;     // Error details if failed
}

interface ApiError {
  message: string;      // Human-readable error message
  code?: string;        // Error code (e.g., "HTTP_404")
  status?: number;      // HTTP status code
  details?: any;        // Additional error details
}
```

## Error Handling

Errors are handled at multiple levels:

**1. Service Layer** - Catches network errors and wraps responses
**2. Store Layer** - Logs errors and updates loading states
**3. Component Layer** - Shows toast notifications to users

Example:
```typescript
try {
  const response = await botsService.create(botData);

  if (!response.success) {
    throw new Error(response.error?.message || 'Failed to create bot');
  }

  toast({ title: 'Bot created successfully', status: 'success' });
} catch (error) {
  console.error('Error creating bot:', error);
  toast({ title: 'Failed to create bot', status: 'error' });
}
```

## Authentication Flow

1. User signs in via Supabase Auth
2. Supabase stores JWT token in session
3. API client middleware extracts JWT from session
4. JWT is injected as `Authorization: Bearer <token>` header
5. Backend validates JWT and extracts `user_id`
6. Backend filters data by `user_id` for multi-tenant isolation

**No changes needed in components!** The auth flow is handled automatically by the middleware.

## Adding New Endpoints

When the backend adds new endpoints:

1. **Regenerate types:**
   ```bash
   npm run generate:api
   ```

2. **Add methods to existing service** (if in same group):
   ```typescript
   // src/api/services/bots.service.ts
   export const botsService = {
     // ... existing methods

     async getMetrics(id: string): Promise<ApiResponse<BotMetrics>> {
       return handleApiResponse(
         client.GET('/api/bots/{id}/metrics', {
           params: { path: { id } }
         })
       );
     },
   };
   ```

3. **Or create new service file** (if new endpoint group):
   ```typescript
   // src/api/services/trades.service.ts
   import { client, handleApiResponse, type ApiResponse } from '../client';

   export const tradesService = {
     async getAll(): Promise<ApiResponse<Trade[]>> {
       return handleApiResponse(client.GET('/api/trades'));
     },
   };
   ```

4. **Export from index:**
   ```typescript
   // src/api/services/index.ts
   export { tradesService } from './trades.service';
   ```

## Troubleshooting

### "Cannot find module './generated'" error

**Solution:** Run `npm run generate:api` to generate the types file.

### Backend not running

**Solution:** Start your backend server on `http://localhost:5001` before running `npm run generate:api`.

### Type errors after backend changes

**Solution:** Regenerate types to sync with latest API:
```bash
npm run generate:api
```

### Authentication errors (401)

**Solution:**
1. Check that user is signed in via Supabase
2. Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_SUPABASE_ANON_KEY` are set
3. Check that backend validates Supabase JWT tokens correctly

### CORS errors

**Solution:** Configure backend to allow requests from frontend origin:
```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Headers: Authorization, Content-Type
```

## Next Steps

1. ✅ Install dependencies (done)
2. ✅ Set up API client architecture (done)
3. ✅ Migrate all stores (done)
4. ✅ Update documentation (done)
5. ⏳ Start backend server
6. ⏳ Run `npm run generate:api`
7. ⏳ Test the application

## Benefits of This Architecture

✅ **Type Safety** - Full TypeScript support from backend to frontend
✅ **Single Source of Truth** - OpenAPI spec defines the contract
✅ **Auto-completion** - IDE suggests available endpoints and parameters
✅ **Catch Errors Early** - Compile-time type checking prevents runtime errors
✅ **Standardized Responses** - Consistent error handling across the app
✅ **Automatic Auth** - JWT tokens injected automatically
✅ **Maintainability** - Regenerate types when backend changes

## Questions?

Refer to:
- [CLAUDE.md](./CLAUDE.md) - Project architecture overview
- [src/api/README.md](./src/api/README.md) - Detailed API documentation
- OpenAPI spec at `http://localhost:5001/swagger/v1/swagger.json`
