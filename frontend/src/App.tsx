import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import SmartDashboard from './pages/SmartDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import StoresPage from './pages/stores/StoresPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCreateUserPage from './pages/admin/AdminCreateUserPage';
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage';
import AdminStoresPage from './pages/admin/AdminStoresPage';
import AdminCreateStorePage from './pages/admin/AdminCreateStorePage';
import AdminStoreDetailPage from './pages/admin/AdminStoreDetailPage';
import OwnerDashboard from './pages/owner/OwnerDashboard';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-red-400 mb-2">403</h1>
            <p className="text-slate-400">You don't have permission to access this page.</p>
          </div>
        </div>
      } />

      {/* Smart landing — redirect based on role */}
      <Route path="/" element={
        <ProtectedRoute>
          <SmartDashboard />
        </ProtectedRoute>
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <SmartDashboard />
        </ProtectedRoute>
      } />

      {/* Change password — all authenticated roles */}
      <Route path="/change-password" element={
        <ProtectedRoute>
          <ChangePasswordPage />
        </ProtectedRoute>
      } />

      {/* Normal user */}
      <Route path="/stores" element={
        <ProtectedRoute allowedRoles={['normal_user']}>
          <StoresPage />
        </ProtectedRoute>
      } />

      {/* Store owner */}
      <Route path="/owner/dashboard" element={
        <ProtectedRoute allowedRoles={['store_owner']}>
          <OwnerDashboard />
        </ProtectedRoute>
      } />

      {/* Admin */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminUsersPage />
        </ProtectedRoute>
      } />
      <Route path="/admin/users/new" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminCreateUserPage />
        </ProtectedRoute>
      } />
      <Route path="/admin/users/:id" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminUserDetailPage />
        </ProtectedRoute>
      } />
      <Route path="/admin/stores" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminStoresPage />
        </ProtectedRoute>
      } />
      <Route path="/admin/stores/new" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminCreateStorePage />
        </ProtectedRoute>
      } />
      <Route path="/admin/stores/:id" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminStoreDetailPage />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
