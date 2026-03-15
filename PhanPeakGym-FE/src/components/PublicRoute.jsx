import { Navigate } from 'react-router-dom';
import AuthService from '../services/api/AuthService';

/**
 * Public Route Component
 * Redirects to dashboard if user is already authenticated
 * Used for login/register pages
 */
const PublicRoute = ({ children }) => {
  const isAuthenticated = AuthService.isAuthenticated();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PublicRoute;

