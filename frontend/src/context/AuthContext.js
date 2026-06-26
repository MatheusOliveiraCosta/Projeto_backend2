import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const login = async (email, senha) => {
    const { data } = await api.post('/auth/login', { email, senha });
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  const isAdmin = () => usuario?.tipo === 'administrador';
  const isBibliotecario = () => usuario?.tipo === 'bibliotecario';
  const isLeitor = () => usuario?.tipo === 'leitor';
  const canEdit = () => ['administrador', 'bibliotecario'].includes(usuario?.tipo);

  return (
    <AuthContext.Provider value={{ usuario, login, logout, isAdmin, isBibliotecario, isLeitor, canEdit }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
