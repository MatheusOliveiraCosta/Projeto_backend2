import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { C, F, perfilBadge } from '../theme';

export default function Navbar() {
  const { usuario, logout, isAdmin, canEdit } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const link = (to, label, icon) => {
    const ativo = to === '/' ? pathname === '/' : pathname.startsWith(to);
    return (
      <Link key={to} to={to} style={{ ...styles.link, ...(ativo ? styles.active : {}) }}>
        {icon && <span style={styles.linkIcon}>{icon}</span>}{label}
      </Link>
    );
  };

  const perfil = perfilBadge[usuario?.tipo] || perfilBadge.leitor;

  return (
    <nav style={styles.nav}>
      <div style={styles.navInner}>
        {/* Logo */}
        <div style={styles.brand}>
          <span style={styles.brandIcon}>📚</span>
          <span style={styles.brandText}>Biblioteca</span>
        </div>

        {/* Links */}
        <div style={styles.links}>
          {link('/', 'Painel')}
          {link('/livros', 'Acervo')}
          
          {/* Lógica inteligente para separar Admin de Bibliotecário */}
          {isAdmin() ? link('/usuarios', 'Usuários') : (canEdit() && link('/leitores', 'Leitores'))}
          
          {link('/emprestimos', usuario?.tipo === 'leitor' ? 'Meus Empréstimos' : 'Empréstimos')}
        </div>

        {/* Usuário */}
        <div style={styles.userArea}>
          <span style={{ ...styles.badge, background: perfil.bg, color: perfil.color }}>
            {perfil.label}
          </span>
          <span style={styles.userName}>{usuario?.nome?.split(' ')[0]}</span>
          <button onClick={handleLogout} style={styles.btnLogout}>Sair</button>
        </div>
      </div>

      {/* Linha dourada decorativa */}
      <div style={styles.goldenLine} />
    </nav>
  );
}

const styles = {
  nav: {
    background: `linear-gradient(90deg, ${C.crimsonDk} 0%, #1a0000 50%, ${C.crimsonDk} 100%)`,
    boxShadow: '0 2px 16px rgba(0,0,0,0.7)',
    position: 'sticky', top: 0, zIndex: 50,
  },
  navInner: {
    display: 'flex', alignItems: 'center',
    padding: '0 24px', height: 58, gap: 16,
    maxWidth: 1300, margin: '0 auto',
  },
  goldenLine: {
    height: 2,
    background: `linear-gradient(90deg, transparent, ${C.goldDk}, ${C.gold}, ${C.goldDk}, transparent)`,
  },
  brand: { display: 'flex', alignItems: 'center', gap: 8, marginRight: 12, flexShrink: 0 },
  brandIcon: {
    fontSize: 22,
    filter: 'drop-shadow(0 0 6px rgba(212,175,55,0.9))',
  },
  brandText: {
    fontFamily: F.display, fontWeight: 700,
    fontSize: 16, color: C.gold,
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  links: { display: 'flex', gap: 2, flex: 1 },
  link: {
    display: 'flex', alignItems: 'center', gap: 5,
    color: 'rgba(245,230,200,0.7)',
    textDecoration: 'none',
    padding: '6px 12px', borderRadius: 6,
    fontSize: 13, fontFamily: F.display,
    letterSpacing: '0.03em',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  },
  active: {
    background: 'rgba(212,175,55,0.15)',
    color: C.goldLt,
    boxShadow: `inset 0 0 0 1px rgba(212,175,55,0.3)`,
  },
  linkIcon: { fontSize: 14 },
  userArea: { display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 },
  badge: {
    fontSize: 10, padding: '3px 9px', borderRadius: 12,
    fontFamily: F.display, fontWeight: 700,
    letterSpacing: '0.05em', whiteSpace: 'nowrap',
    boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
  },
  userName: {
    fontFamily: F.body, fontSize: 13,
    color: C.parchment, fontStyle: 'italic',
  },
  btnLogout: {
    background: 'rgba(155,28,28,0.25)',
    color: '#ff9090', border: '1px solid rgba(155,28,28,0.5)',
    borderRadius: 5, padding: '5px 12px',
    cursor: 'pointer', fontSize: 12,
    fontFamily: F.display, letterSpacing: '0.03em',
    transition: 'all 0.2s',
  },
};
