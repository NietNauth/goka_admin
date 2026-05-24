import React, { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService.js';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await authService.getProfile();
          if (res && res.success) {
            if (res.data.role !== 'admin' && res.data.role !== 'staff') {
              toast.error('Tài khoản của bạn không có quyền truy cập hệ thống quản trị.');
              logout();
            } else {
              setUser(res.data);
            }
          } else {
            logout();
          }
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      if (res && res.success) {
        const { user: loggedUser, token: authToken } = res.data;
        
        if (loggedUser.role !== 'admin' && loggedUser.role !== 'staff') {
          toast.error('Chỉ tài khoản Quản trị (Admin) hoặc Nhân viên (Staff) mới có thể truy cập hệ thống này.');
          setLoading(false);
          return false;
        }

        localStorage.setItem('token', authToken);
        localStorage.setItem('user', JSON.stringify(loggedUser));
        setToken(authToken);
        setUser(loggedUser);
        toast.success('Đăng nhập thành công!');
        return true;
      }
      return false;
    } catch (error) {
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    toast.info('Đã đăng xuất khỏi hệ thống.');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    login,
    logout,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
