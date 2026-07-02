import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { C, F, shadows, base } from '../theme';

export default function Login() {
  const [email, setEmail]   = useState('');
  const [senha, setSenha]   = useState('');
  const [erro, setErro]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setLoading(true);
    try {
      await login(email, senha);
      navigate('/');
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Estrelas decorativas */}
      <div style={styles.stars} aria-hidden>
        {['✦','✧','✦','✧','✦','✧','✦','✧'].map((s, i) => (
          <span key={i} style={{ ...styles.star, left: `${10 + i * 12}%`, animationDelay: `${i * 0.4}s` }}>{s}</span>
        ))}
      </div>

      <div style={styles.card}>
        {/* Brasão decorativo */}
        <div style={styles.crest}>⚡</div>
        <h1 style={styles.title}>Biblioteca Mágica</h1>
        <p style={styles.subtitle}>Sistema de Gerenciamento de Biblioteca</p>

        <div style={styles.divider}><span style={styles.dividerText}>✦ Acesso Restrito ✦</span></div>

        <form onSubmit={handleSubmit}>
          <div style={base.group}>
            <label style={styles.label}>Endereço de E-mail</label>
            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </div>
          <div style={base.group}>
            <label style={styles.label}>Senha</label>
            <input
              style={styles.input}
              type="password"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {erro && <p style={styles.erro}>⚠ {erro}</p>}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? '🔮 Verificando...' : 'ENTRAR'}
          </button>
        </form>

        <div style={styles.hint}>
          <p style={styles.hintTitle}>Credenciais de Teste (senha: 123456)</p>
          <p style={styles.hintLine}>admin@biblioteca.com → Administrador</p>
          <p style={styles.hintLine}>biblio@biblioteca.com → Bibliotecário</p>
          <p style={styles.hintLine}>joao@email.com | ana@email.com → Leitor</p>
        </div>
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50%       { opacity: 1;   transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: `radial-gradient(ellipse at 30% 40%, #2a0a0a 0%, ${C.midnight} 60%)`,
    position: 'relative', overflow: 'hidden',
  },
  stars: { position: 'absolute', inset: 0, pointerEvents: 'none' },
  star: {
    position: 'absolute', top: '15%',
    color: C.gold, fontSize: 18, opacity: 0.4,
    animation: 'twinkle 3s ease-in-out infinite',
  },
  card: {
    background: `linear-gradient(145deg, ${C.cream} 0%, ${C.parchment} 60%, ${C.parchmentDk} 100%)`,
    borderRadius: 12,
    padding: '40px 44px',
    width: 400,
    boxShadow: '0 8px 48px rgba(0,0,0,0.8), 0 0 0 1px rgba(212,175,55,0.4), 0 0 40px rgba(116,0,1,0.3)',
    border: `1px solid ${C.goldDk}`,
    position: 'relative',
    zIndex: 1,
  },
  crest: {
    textAlign: 'center', fontSize: 40, marginBottom: 6,
    filter: 'drop-shadow(0 0 8px rgba(212,175,55,0.8))',
  },
  title: {
    textAlign: 'center', margin: '0 0 4px',
    fontFamily: F.display, fontSize: 26, fontWeight: 700,
    color: C.crimson, letterSpacing: '0.04em',
  },
  subtitle: {
    textAlign: 'center', fontFamily: F.body, fontSize: 13,
    color: C.inkLt, marginBottom: 20, fontStyle: 'italic',
  },
  divider: { textAlign: 'center', margin: '0 0 22px', position: 'relative' },
  dividerText: {
    background: C.parchment,
    padding: '0 10px', fontSize: 11,
    fontFamily: F.display, color: C.goldDk,
    letterSpacing: '0.1em',
  },
  label: {
    display: 'block', marginBottom: 7,
    fontFamily: F.display, fontWeight: 600,
    color: C.inkLt, fontSize: 11,
    letterSpacing: '0.07em', textTransform: 'uppercase',
  },
  input: {
    width: '100%', padding: '11px 13px',
    border: `1px solid ${C.goldDk}`,
    borderRadius: 6, fontSize: 14,
    fontFamily: F.body, background: '#fffdf5',
    color: C.ink, boxSizing: 'border-box',
    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
    outline: 'none',
  },
  btn: {
    width: '100%', padding: '12px',
    background: `linear-gradient(135deg, ${C.crimson} 0%, ${C.crimsonDk} 100%)`,
    color: C.goldLt, border: `1px solid ${C.goldDk}`,
    borderRadius: 7, fontSize: 15,
    fontFamily: F.display, fontWeight: 600,
    cursor: 'pointer', marginTop: 10,
    letterSpacing: '0.04em',
    boxShadow: '0 4px 16px rgba(116,0,1,0.5)',
    transition: 'all 0.2s',
  },
  erro: {
    color: C.crimsonLt, fontSize: 13,
    fontFamily: F.body, marginBottom: 10,
    padding: '8px 12px',
    background: 'rgba(155,28,28,0.1)',
    borderRadius: 5, border: '1px solid rgba(155,28,28,0.3)',
  },
  hint: {
    marginTop: 24,
    background: `linear-gradient(135deg, rgba(212,175,55,0.1), rgba(212,175,55,0.05))`,
    borderRadius: 8, padding: '12px 16px',
    border: `1px solid rgba(212,175,55,0.25)`,
  },
  hintTitle: {
    fontFamily: F.display, fontSize: 11,
    color: C.goldDk, letterSpacing: '0.05em',
    marginBottom: 6, fontWeight: 700,
  },
  hintLine: {
    fontFamily: F.body, fontSize: 11,
    color: C.inkLt, lineHeight: 1.7,
  },
};
