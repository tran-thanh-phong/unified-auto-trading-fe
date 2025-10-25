# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` - Start development server with hot module replacement
- `npm run build` - Type-check with TypeScript and build for production
- `npm run lint` - Run ESLint on the codebase
- `npm run preview` - Preview production build locally
- `npm run generate:api` - Generate TypeScript types and API client from OpenAPI spec

## Architecture

### Tech Stack
- React 19 + TypeScript + Vite
- Chakra UI for component library
- React Router v7 for routing
- Zustand for state management
- Supabase for authentication only
- Backend REST API for data operations
- OpenAPI/Swagger for API contract
- Lightweight Charts for charting

### State Management Pattern
The app uses Zustand stores (in `src/store/`) for global state:
- `botsStore` - Trading bot CRUD operations and state
- `strategiesStore` - Trading strategy CRUD operations
- `connectorsStore` - Exchange connector management
- `uiStore` - UI preferences (persisted to localStorage)

All stores follow the same pattern:
1. Define state interface with data + loading flag
2. Implement async functions that call backend API services
3. After mutations, refetch data to sync with backend
4. Handle errors with console logging

### API Integration Architecture
The app uses a **type-safe OpenAPI-driven** architecture:

#### API Client Setup (`src/api/`)
- **`client.ts`** - Base `openapi-fetch` client with JWT authentication middleware
  - Auto-injects Bearer token from Supabase session
  - Configured with `VITE_API_BASE_URL` environment variable
- **`generated.ts`** - Auto-generated TypeScript types from OpenAPI spec
  - Generated via `npm run generate:api`
  - Must have backend server running at `http://localhost:5001`
  - **This file is gitignored** - regenerate locally after backend changes

#### Service Layer Pattern (`src/api/services/`)
Each backend endpoint group has a dedicated service file:
- **`bots.service.ts`** - Bot management endpoints (CRUD + start/stop/pause)
- **`strategies.service.ts`** - Strategy endpoints (CRUD + validate/clone)
- **`connectors.service.ts`** - Exchange connector endpoints (CRUD + test/balance)

All services export functions that:
1. Call the typed API client
2. Return standardized `ApiResponse<T>` format: `{ success: boolean, data?: T, error?: ApiError }`
3. Handle network errors and timeouts

Example service call:
```typescript
import { botsService } from '../api/services';

const response = await botsService.getAll();
if (!response.success) {
  throw new Error(response.error?.message);
}
const bots = response.data; // Fully typed!
```

#### API Generation Workflow
1. Start backend server (must be running on port 5001)
2. Run `npm run generate:api` to fetch OpenAPI spec and generate types
3. Update service files if new endpoints were added
4. TypeScript will enforce type safety across the app

### Authentication Flow
- **Supabase is used for authentication ONLY** (not for database operations)
- Auth is managed via `useAuth` hook in `src/hooks/useAuth.tsx`
- Supabase client configured in `src/lib/supabase.ts`
- JWT tokens from Supabase are automatically injected into backend API requests
- Required environment variables:
  - `VITE_SUPABASE_URL` - Supabase project URL
  - `VITE_SUPABASE_SUPABASE_ANON_KEY` - Supabase anon key
  - `VITE_API_BASE_URL` - Backend API base URL (default: `http://localhost:5001/api`)
- Auth context wraps entire app and provides: `user`, `session`, `signIn`, `signUp`, `signOut`, `resetPassword`, `signInWithMagicLink`
- Route protection via `ProtectedRoute` and `PublicRoute` wrapper components
- Backend validates JWT tokens and extracts `user_id` for data isolation

### Routing Structure
Two route groups:
1. **Public routes** (`/auth/*`) - Sign in, sign up, password reset
2. **Protected routes** (`/`) - All authenticated pages wrapped in `AppShell` layout

Protected routes use nested routing with `AppShell` as parent:
- `/` - Dashboard
- `/bots` - Bot management
- `/strategies` - Strategy library
- `/connectors` - Exchange API connections
- `/backtest` - Backtesting interface
- `/settings` - User settings

### Layout System
`AppShell` (in `src/app/layout/`) provides the main authenticated layout:
- `Sidebar` - Collapsible navigation (width controlled by `uiStore`)
- `Header` - Top bar with user menu
- `Breadcrumbs` - Dynamic breadcrumb navigation
- Main content area with `Outlet` for nested routes

### Data Types
Core types defined in `src/types/index.ts`:
- `Bot` - Trading bot configuration and performance metrics
- `Strategy` - Trading strategy with engine type (pinescript/python/javascript)
- `Connector` - Exchange API connection with status tracking
- `BacktestConfig` & `BacktestResult` - Backtesting parameters and results
- `Trade` - Individual trade record
- `TimeSeriesData` & `OHLCVData` - Chart data structures

### Backend API Integration
The backend REST API handles all data operations:
- **Bots** - Bot configurations, performance metrics, control operations
- **Strategies** - Strategy definitions, validation, cloning
- **Connectors** - Exchange API credentials, connection testing, balance retrieval
- **User Profiles** - User settings and preferences

All API requests:
1. Require JWT authentication (auto-injected from Supabase session)
2. Validate user permissions on the backend
3. Filter data by `user_id` extracted from JWT token
4. Return standardized response format: `{ success: boolean, data?: T, error?: ApiError }`

The Supabase integration is now **limited to authentication only**. User profile creation still happens via Supabase but all other data operations use the backend API.
