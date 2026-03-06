import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContextSimple';

export const useAuthNavigation = () => {
  const router = useRouter();
  const { logout: contextLogout } = useAuth();

  const logout = () => {
    contextLogout(() => {
      router.replace('/login');
    });
  };

  const navigateToUsers = () => {
    router.push('/users');
  };

  const navigateToHome = () => {
    router.push('/home');
  };

  return {
    logout,
    navigateToUsers,
    navigateToHome,
  };
};