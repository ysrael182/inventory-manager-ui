import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface User {
  username: string;
  role: string;
}

function isValidToken(token: string): boolean {
  return token && token !== 'undefined' && token !== 'null' && token.length > 10;
}

export const useAuthStore = defineStore('auth', () => {
  const initialToken = localStorage.getItem('token') || '';
  const token = ref<string>(isValidToken(initialToken) ? initialToken : '');
  const user = ref<User | null>(null);

  // Initialize user from localStorage on app start
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    try {
      user.value = JSON.parse(storedUser);
    } catch {
      localStorage.removeItem('user');
    }
  }

  function setAuth(newToken: string, newUser: User) {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  }

  function logout() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  function isAuthenticated(): boolean {
    return isValidToken(token.value);
  }

  function hasRole(role: string): boolean {
    return user.value?.role === role;
  }

  function hasAnyRole(roles: string[]): boolean {
    return user.value ? roles.includes(user.value.role) : false;
  }

  return {
    token,
    user,
    setAuth,
    logout,
    isAuthenticated,
    hasRole,
    hasAnyRole,
  };
});