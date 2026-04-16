import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function SmartDashboard() {
  const { isAdmin, isOwner } = useAuth();

  if (isAdmin) return <Navigate to="/admin/dashboard" replace />;
  if (isOwner) return <Navigate to="/owner/dashboard" replace />;
  return <Navigate to="/stores" replace />;
}
