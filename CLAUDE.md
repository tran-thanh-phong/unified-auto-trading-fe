# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` - Start development server with hot module replacement
- `npm run build` - Type-check with TypeScript and build for production
- `npm run lint` - Run ESLint on the codebase
- `npm run preview` - Preview production build locally

## Architecture

### Tech Stack
- React 19 + TypeScript + Vite
- Chakra UI for component library
- React Router v7 for routing
- Zustand for state management
- Supabase for backend (auth, database)
- Lightweight Charts for charting

### State Management Pattern
The app uses Zustand stores (in `src/store/`) for global state:
- `botsStore` - Trading bot CRUD operations and state
- `strategiesStore` - Trading strategy CRUD operations
- `connectorsStore` - Exchange connector management
- `uiStore` - UI preferences (persisted to localStorage)

All stores follow the same pattern:
1. Define state interface with data + loading flag
2. Implement async functions that call Supabase
3. After mutations, refetch data to sync with backend
4. Handle errors with console logging

### Authentication Flow
- Auth is managed via `useAuth` hook in `src/hooks/useAuth.tsx`
- Supabase client configured in `src/lib/supabase.ts`
- Required environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_SUPABASE_ANON_KEY`
- Auth context wraps entire app and provides: `user`, `session`, `signIn`, `signUp`, `signOut`, `resetPassword`, `signInWithMagicLink`
- Route protection via `ProtectedRoute` and `PublicRoute` wrapper components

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

### Supabase Integration
Database tables expected:
- `bots` - Stores bot configurations (linked to strategies table)
- `strategies` - Trading strategy definitions
- `connectors` - Exchange API credentials
- `profiles` - User profile data (auto-created on signup)

All stores authenticate via `supabase.auth.getUser()` before mutations and use Row Level Security (user_id filtering handled by Supabase policies).
