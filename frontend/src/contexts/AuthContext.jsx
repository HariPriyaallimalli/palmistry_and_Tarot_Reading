import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AuthContext = createContext(null);

export const useAuth = () => {
  return React.useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt to recover session on initial mount
    const recoverSession = async () => {
      const token = localStorage.getItem('token');
      const savedRole = localStorage.getItem('role');
      if (token) {
        try {
          // Verify token by loading user profile
          const res = await api.get('/users/profile');
          setUser(res.data);
          setRole(savedRole);
        } catch (err) {
          console.error("Session restoration failed:", err);
          logout();
        }
      }
      setLoading(false);
    };

    recoverSession();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);
      
      const res = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const { access_token, role: userRole } = res.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', userRole);
      
      // Load and set profile details
      const profileRes = await api.get('/users/profile');
      setUser(profileRes.data);
      setRole(userRole);
      
      setLoading(false);
      return { success: true, role: userRole };
    } catch (err) {
      setLoading(false);
      const errorMsg = err.response?.data?.detail || "Authentication failed.";
      return { success: false, error: errorMsg };
    }
  };

  const adminLogin = async (email, password) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);
      
      const res = await api.post('/auth/admin-login', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const { access_token, role: userRole } = res.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', userRole);
      
      const profileRes = await api.get('/users/profile');
      setUser(profileRes.data);
      setRole(userRole);
      
      setLoading(false);
      return { success: true, role: userRole };
    } catch (err) {
      setLoading(false);
      const errorMsg = err.response?.data?.detail || "Admin authentication failed.";
      return { success: false, error: errorMsg };
    }
  };

  const register = async (email, password) => {
    setLoading(true);
    try {
      await api.post('/auth/register', { email, password });
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      const errorMsg = err.response?.data?.detail || "Registration failed.";
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setUser(null);
    setRole(null);
    setLoading(false);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, login, adminLogin, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
