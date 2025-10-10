import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ChakraProvider, ColorModeScript } from '@chakra-ui/react';
import { AuthProvider } from './hooks/useAuth';
import theme from './theme';

import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import AppShell from './app/layout/AppShell';

import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import BotsPage from './pages/BotsPage';
import StrategiesPage from './pages/StrategiesPage';
import ConnectorsPage from './pages/ConnectorsPage';
import BacktestPage from './pages/BacktestPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <>
      <ColorModeScript initialColorMode={theme.config.initialColorMode} />
      <ChakraProvider theme={theme}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/auth/sign-in"
                element={
                  <PublicRoute>
                    <SignInPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/auth/sign-up"
                element={
                  <PublicRoute>
                    <SignUpPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/auth/reset-password"
                element={
                  <PublicRoute>
                    <ResetPasswordPage />
                  </PublicRoute>
                }
              />

              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="bots" element={<BotsPage />} />
                <Route path="strategies" element={<StrategiesPage />} />
                <Route path="connectors" element={<ConnectorsPage />} />
                <Route path="backtest" element={<BacktestPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ChakraProvider>
    </>
  );
}

export default App;
