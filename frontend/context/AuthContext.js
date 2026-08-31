import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Normalize backend role
  const normalizeRole = (role) => {
    if (!role) return null;

    const normalized = role.toString().toUpperCase();

    if (normalized === 'ADMIN') {
      return 'ROLE_ADMIN';
    }

    if (normalized === 'USER') {
      return 'ROLE_USER';
    }

    return normalized;
  };

  // Restore authentication from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser);

        const restoredUser = {
          ...parsedUser,
          role: normalizeRole(parsedUser.role),
        };

        setToken(storedToken);
        setUser(restoredUser);
      }
    } catch (error) {
      console.error('Failed to restore authentication:', error);

      localStorage.removeItem('token');
      localStorage.removeItem('user');

      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Login
  const login = async (credentialsOrEmail, password) => {
    const payload =
      typeof credentialsOrEmail === 'object'
        ? credentialsOrEmail
        : {
            email: credentialsOrEmail,
            password,
          };

    try {
      const response = await api.post('/auth/login', {
        email: payload.email,
        password: payload.password,
      });

      const {
        token,
        id,
        name,
        email: responseEmail,
        role,
      } = response.data;

      if (!token) {
        return {
          success: false,
          message: 'Login succeeded but no authentication token was returned.',
        };
      }

      const normalizedRole = normalizeRole(role);

      const userData = {
        id,
        name,
        email: responseEmail || payload.email,
        role: normalizedRole,
      };

      setUser(userData);
      setToken(token);

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));

      return {
        success: true,
        role: normalizedRole,
        user: userData,
      };
    } catch (error) {
      console.error('Login error:', error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          'Login failed. Please check your email and password.',
      };
    }
  };

  // Register
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);

      const {
        token,
        id,
        name,
        email,
        role,
      } = response.data;

      if (!token) {
        return {
          success: false,
          message: 'Registration succeeded but no authentication token was returned.',
        };
      }

      const normalizedRole = normalizeRole(role);

      const newUser = {
        id,
        name,
        email,
        role: normalizedRole,
      };

      setUser(newUser);
      setToken(token);

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(newUser));

      return {
        success: true,
        role: normalizedRole,
        user: newUser,
      };
    } catch (error) {
      console.error('Registration error:', error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          'Registration failed. Please try again.',
      };
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);

    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};