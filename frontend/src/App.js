import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Livros from './pages/Livros';
import Leitores from './pages/Leitores';
import Emprestimos from './pages/Emprestimos';
import Dashboard from './pages/Dashboard';

function PrivateRoute({ children, roles }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.tipo)) return <Navigate to="/" replace />;
  return children;
}

function Layout({ children }) {
  return (
    <div style={{ minHeight: '100vh', background: '#f0f4f8' }}>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
        {children}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* 1. O Dashboard agora é a rota raiz oficial e está dentro do Layout */}
          <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          
          <Route path="/livros" element={<PrivateRoute><Layout><Livros /></Layout></PrivateRoute>} />
          <Route path="/leitores" element={<PrivateRoute roles={['administrador', 'bibliotecario']}><Layout><Leitores /></Layout></PrivateRoute>} />
          <Route path="/usuarios" element={<PrivateRoute roles={['administrador']}><Layout><Leitores /></Layout></PrivateRoute>} />
          <Route path="/emprestimos" element={<PrivateRoute><Layout><Emprestimos /></Layout></PrivateRoute>} />
          
          {/* 2. Qualquer endereço inválido agora joga o usuário para o Dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
