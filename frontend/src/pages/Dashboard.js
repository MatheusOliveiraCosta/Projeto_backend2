import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Dashboard() {
  const [dados, setDados] = useState({ totalLivros: 0, maisEmprestados: [] });
  const [erro, setErro] = useState('');

  const carregarDados = async () => {
    try {
      const { data } = await api.get('/dashboard/stats');
      setDados(data); // <-- O ajuste é só nessa linha! (Trocar setStats por setDados)
    } catch (e) {
      console.error(e);
      setErro('Erro ao carregar os dados estatísticos.');
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  // Encontra o livro mais emprestado para servir como base de 100% da largura do gráfico
  const maxEmprestimos = Math.max(...dados.maisEmprestados.map(l => l.quantidade), 1);

  return (
    <div style={styles.page}>
      <h2 style={styles.titulo}>Painel de Controle</h2>
      {erro && <p style={styles.erro}>{erro}</p>}

      {/* CARD INDICADOR */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <span style={styles.cardLabel}>Acervo Total</span>
          <h3 style={styles.cardValue}>{dados.totalLivros} Livros Cadastrados</h3>
        </div>
      </div>

      {/* GRÁFICO DE BARRAS PURE CSS */}
      <div style={styles.graficoSeccao}>
        <h3 style={styles.subtitulo}>Livros Mais Emprestados (Top 5)</h3>
        
        {dados.maisEmprestados.length === 0 ? (
          <p style={styles.semDados}>Nenhum empréstimo registrado até o momento.</p>
        ) : (
          <div style={styles.listaGrafico}>
            {dados.maisEmprestados.map((item, index) => {
              // Calcula a porcentagem da barra baseado no livro mais emprestado
              const porcentagemLargura = (item.quantidade / maxEmprestimos) * 100;

              return (
                <div key={index} style={styles.linhaGrafico}>
                  <div style={styles.tituloLivro} title={item.titulo}>
                    {item.titulo}
                  </div>
                  <div style={styles.containerBarra}>
                    <div style={{ ...styles.barraProgresso, width: `${porcentagemLargura}%` }}>
                      <span style={styles.textoBarra}>{item.quantidade}x</span>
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
  page: { padding: 24 },
  titulo: { color: '#2d3748', marginBottom: 24 },
  subtitulo: { color: '#4a5568', fontSize: 16, marginBottom: 20, fontWeight: 600 },
  grid: { display: 'flex', gap: 20, marginBottom: 32 },
  card: { background: '#fff', padding: 24, borderRadius: 10, minWidth: 250, boxShadow: '0 1px 8px rgba(0,0,0,0.08)', borderLeft: '5px solid #4299e1' },
  cardLabel: { fontSize: 12, color: '#718096', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' },
  cardValue: { margin: '8px 0 0', fontSize: 22, color: '#2d3748', fontWeight: 700 },
  graficoSeccao: { background: '#fff', padding: 24, borderRadius: 10, boxShadow: '0 1px 8px rgba(0,0,0,0.08)' },
  listaGrafico: { display: 'flex', flexDirection: 'column', gap: 16 },
  linhaGrafico: { display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  tituloLivro: { width: '220px', fontSize: 14, color: '#4a5568', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  containerBarra: { flex: 1, minWidth: '200px', background: '#edf2f7', height: 24, borderRadius: 6, overflow: 'hidden' },
  barraProgresso: { height: '100%', background: '#4299e1', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '8px', boxSizing: 'border-box', transition: 'width 0.6s ease-in-out' },
  textoBarra: { color: '#fff', fontSize: 12, fontWeight: 700 },
  semDados: { color: '#718096', fontSize: 14, fontStyle: 'italic' },
  erro: { color: '#e53e3e', fontSize: 14, marginBottom: 16 }
};