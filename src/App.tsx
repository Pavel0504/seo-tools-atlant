import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { NavigationProvider } from './contexts/NavigationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

function App() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const toggleAuthMode = () => {
    setAuthMode(authMode === 'login' ? 'signup' : 'login');
  };

  return (
    <AuthProvider>
      <NavigationProvider>
        <ProtectedRoute
          fallback={
            authMode === 'login' ? (
              <Login onToggleMode={toggleAuthMode} />
            ) : (
              <Signup onToggleMode={toggleAuthMode} />
            )
          }
        >
          <Dashboard />
        </ProtectedRoute>
      </NavigationProvider>
    </AuthProvider>
  );
}

export default App;
