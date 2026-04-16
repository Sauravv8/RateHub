import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { user, token, setAuth, clearAuth } = useAuthStore();
  const isAuthenticated = !!token && !!user;

  return {
    user,
    token,
    isAuthenticated,
    isAdmin: user?.role === 'admin',
    isOwner: user?.role === 'store_owner',
    isNormalUser: user?.role === 'normal_user',
    setAuth,
    logout: clearAuth,
  };
}
