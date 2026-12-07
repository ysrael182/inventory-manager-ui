// src/router/authGuard.ts
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import { useToastStore } from '@/store/toast';

export function authGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) {
  const authStore = useAuthStore();
  const toast = useToastStore();
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated()) {
    next({ name: 'Login' });
    return;
  } else if (to.meta.requiresAdmin && !authStore.hasRole('admin')) {
    toast.show('No tienes permisos para acceder a esta página', 'error');
    next({ name: 'Dashboard' });
    return;
  }
  next();
}
