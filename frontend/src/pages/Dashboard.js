import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { C, F, base, shadows } from '../theme';

export default function Dashboard() {
  const [dados, setDados]  = useState({ totalLivros: 0, maisEmprestados: [] });
  const [erro, setErro]    = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(r => setDados(r.data))
      .catch(() => setErro('Erro ao carregar os dados do Painel.'));
  }, []);

  const maxEmprestimos = Math.max(...dados.maisEmprestados.map(l => l.quantidade), 1);

  return (
    <div style={base.page}>
      {/* Cabeçalho */}
      <div style={styles.pageHeader}>
        <h2 style={styles.titulo}>Gráfico dos mais buscados</h2>
        <p style={styles.subtituloFrase}>
          "A biblioteca é o coração de Hogwarts." — Hermione Granger
        </p>
      </div>

      {erro && <p style={{ ...base.erro, marginBottom: 16 }}>⚠ {erro}</p>}

      {/* Card indicador */}
      <div style={styles.grid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📚</div>
          <div>
            <p style={styles.statLabel}>Acervo Total</p>
            <p style={styles.statValue}>{dados.totalLivros}</p>
            <p style={styles.statSub}>Livros Cadastrados</p>
          </div>
        </div>
      </div>

      {/* Gráfico de barras */}
      <div style={styles.graficoCard}>
        <h3 style={styles.graficoTitulo}>Livros Mais Solicitadas — Top 5</h3>

        {dados.maisEmprestados.length === 0 ? (
          <p style={styles.semDados}>Nenhum tomo foi emprestado até o momento.</p>
        ) : (
          <div style={styles.listaGrafico}>
            {dados.maisEmprestados.map((item, i) => {
              const pct = (item.quantidade / maxEmprestimos) * 100;
              const cores = ['#740001','#8b2500','#9b4400','#6a3600','#5a2d00'];
              return (
                <div key={i} style={styles.linhaGrafico}>
                  <div style={styles.rankNum}>{i + 1}</div>
                  <div style={styles.tituloLivro} title={item.titulo}>{item.titulo}</div>
                  <div style={styles.containerBarra}>
                    <div style={{ ...styles.barraProgresso, width: `${pct}%`, background: `linear-gradient(90deg, ${cores[i]}, ${C.crimsonLt})` }}>
                      <span style={styles.textoBarra}>{item.quantidade}✕</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  pageHeader: { marginBottom: 28 },
  titulo: {
    fontFamily: F.display, fontSize: 24, fontWeight: 700,
    color: C.gold, letterSpacing: '0.04em', marginBottom: 6,
  },
  subtituloFrase: {
    fontFamily: F.body, fontStyle: 'italic',
    fontSize: 13, color: 'rgba(245,230,200,0.55)',
  },
  grid: { display: 'flex', gap: 20, marginBottom: 28 },
  statCard: {
    display: 'flex', alignItems: 'center', gap: 20,
    background: `linear-gradient(135deg, #2a0a0a 0%, #1a0000 100%)`,
    border: `1px solid ${C.goldDk}`,
    borderLeft: `4px solid ${C.crimson}`,
    borderRadius: 10, padding: '20px 28px',
    boxShadow: shadows.card,
    minWidth: 260,
  },
  statIcon: { fontSize: 38, filter: 'drop-shadow(0 0 6px rgba(212,175,55,0.5))' },
  statLabel: {
    fontFamily: F.display, fontSize: 10,
    color: C.goldDk, letterSpacing: '0.1em',
    textTransform: 'uppercase', marginBottom: 4,
  },
  statValue: {
    fontFamily: F.display, fontSize: 36,
    fontWeight: 700, color: C.gold, lineHeight: 1,
  },
  statSub: { fontFamily: F.body, fontSize: 12, color: 'rgba(245,230,200,0.5)', marginTop: 2 },
  graficoCard: {
    background: `linear-gradient(160deg, #1e0a0a 0%, ${C.navyLt} 100%)`,
    border: `1px solid rgba(212,175,55,0.25)`,
    borderRadius: 10, padding: '24px 28px',
    boxShadow: shadows.card,
  },
  graficoTitulo: {
    fontFamily: F.display, fontSize: 15, fontWeight: 600,
    color: C.gold, letterSpacing: '0.04em',
    marginBottom: 22, paddingBottom: 12,
    borderBottom: `1px solid rgba(212,175,55,0.2)`,
  },
  listaGrafico: { display: 'flex', flexDirection: 'column', gap: 14 },
  linhaGrafico: { display: 'flex', alignItems: 'center', gap: 14 },
  rankNum: {
    fontFamily: F.display, fontSize: 13, fontWeight: 700,
    color: C.goldDk, width: 20, flexShrink: 0, textAlign: 'right',
  },
  tituloLivro: {
    width: 200, fontSize: 13, fontFamily: F.body,
    color: C.parchment, fontWeight: 500,
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    flexShrink: 0,
  },
  containerBarra: {
    flex: 1, minWidth: 120,
    background: 'rgba(255,255,255,0.05)',
    height: 26, borderRadius: 4,
    overflow: 'hidden',
    border: '1px solid rgba(212,175,55,0.1)',
  },
  barraProgresso: {
    height: '100%', borderRadius: 4,
    display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
    paddingRight: 8, boxSizing: 'border-box',
    transition: 'width 0.6s ease-in-out',
  },
  textoBarra: { color: C.goldLt, fontSize: 11, fontFamily: F.display, fontWeight: 700 },
  semDados: { color: 'rgba(245,230,200,0.4)', fontStyle: 'italic', fontFamily: F.body, fontSize: 14 },
};
