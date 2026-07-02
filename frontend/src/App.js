import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Livros from './pages/Livros';
import Leitores from './pages/Leitores';
import Usuarios from './pages/Usuarios';
import Emprestimos from './pages/Emprestimos';
import Dashboard from './pages/Dashboard';
import { C } from './theme';

function PrivateRoute({ children, roles }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.tipo)) return <Navigate to="/" replace />;
  return children;
}

function Layout({ children }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: `radial-gradient(ellipse at 20% 50%, rgba(116,0,1,0.12) 0%, transparent 50%),
                   radial-gradient(ellipse at 80% 20%, rgba(212,175,55,0.06) 0%, transparent 40%),
                   ${C.navy}`,
    }}>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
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
          <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          <Route path="/livros" element={<PrivateRoute><Layout><Livros /></Layout></PrivateRoute>} />
          <Route path="/leitores" element={<PrivateRoute roles={['administrador', 'bibliotecario']}><Layout><Leitores /></Layout></PrivateRoute>} />
          <Route path="/usuarios" element={<PrivateRoute roles={['administrador']}><Layout><Usuarios /></Layout></PrivateRoute>} />
          <Route path="/emprestimos" element={<PrivateRoute><Layout><Emprestimos /></Layout></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

//docker compose start
//docker compose stop
//frontend: npm start