import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';

const AuthContext = createContext();

const API_URL = '/api/auth';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  // Function to initialize socket connection
  const initSocket = (userId) => {
    const newSocket = io(); // Defaults to current origin
    newSocket.emit('join', userId);
    
    newSocket.on('force_logout', () => {
      console.log('Received force_logout event from server');
      logoutLocally('You have been logged out from another session.');
    });

    setSocket(newSocket);
  };

  const logoutLocally = (message) => {
    localStorage.removeItem('token');
    setUser(null);
    if (socket) socket.disconnect();
    if (message) alert(message);
  };

  const login = async (email, password) => {
    const { data } = await axios.post(`${API_URL}/login`, { email, password });
    localStorage.setItem('token', data.token);
    setUser(data);
    initSocket(data._id);
    return data;
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Logout failed on server', err);
    } finally {
      logoutLocally();
    }
  };

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await axios.get(`${API_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser({ ...data, token });
      initSocket(data._id);
    } catch (err) {
      console.error('Auth verification failed', err);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
