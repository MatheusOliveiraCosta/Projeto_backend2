import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const tipoBadge = { administrador: '#e53e3e', bibliotecario: '#38a169', leitor: '#3182ce' };

export default function Navbar() {
  const { usuario, logout, isAdmin, canEdit } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

 const link = (to, label) => {
    const ativo = to === '/' ? pathname === '/' || pathname === '/dashboard' : pathname.startsWith(to);

    return (
      <Link to={to} style={{ ...styles.link, ...(ativo ? styles.active : {}) }}>
        {label}
      </Link>
    );
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>📚 Biblioteca</div>
      <div style={styles.links}>
        {link('/', 'Dashboard')}
        {link('/livros', 'Livros')}
        {canEdit() && link('/leitores', 'Leitores')}
        
        {/* REQUISITO CUMPRIDO: Acesso liberado para o Leitor */}
        {link('/emprestimos', usuario?.tipo === 'leitor' ? 'Meus Empréstimos' : 'Empréstimos')}
        
        {isAdmin() && link('/usuarios', 'Usuários')}
      </div>
      <div style={styles.user}>
        <span style={{ ...styles.badge, background: tipoBadge[usuario?.tipo] }}>
          {usuario?.tipo}
        </span>
        <span style={styles.nome}>{usuario?.nome}</span>
        <button onClick={handleLogout} style={styles.logout}>Sair</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: { background: '#2d3748', color: '#fff', display: 'flex', alignItems: 'center', padding: '0 24px', height: 56, gap: 24 },
  brand: { fontWeight: 700, fontSize: 18, marginRight: 16 },
  links: { display: 'flex', gap: 4, flex: 1 },
  link: { color: '#cbd5e0', textDecoration: 'none', padding: '6px 14px', borderRadius: 6, fontSize: 14 },
  active: { background: '#4a5568', color: '#fff' },
  user: { display: 'flex', alignItems: 'center', gap: 10 },
  badge: { fontSize: 11, padding: '2px 8px', borderRadius: 12, color: '#fff', fontWeight: 600, textTransform: 'uppercase' },
  nome: { fontSize: 14 },
  logout: { background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 13 },
};