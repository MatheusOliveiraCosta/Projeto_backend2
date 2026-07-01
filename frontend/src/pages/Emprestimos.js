import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Emprestimos() {
  const { isLeitor, canEdit } = useAuth();
  const [lista, setLista] = useState([]);
  const [leitores, setLeitores] = useState([]);
  const [livros, setLivros] = useState([]);
  const [filtros, setFiltros] = useState({ status: '', usuario_id: '', data_emprestimo: '' });
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ usuario_id: '', livro_id: '', data_prevista_devolucao: '' });
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

const carregar = async () => {
    try {
      const params = {};
      if (filtros.status) params.status = filtros.status;
      if (filtros.usuario_id) params.usuario_id = filtros.usuario_id;
      if (filtros.data_emprestimo) params.data_emprestimo = filtros.data_emprestimo;
      
      // Envia a página atual
      params.page = pagina; 

      const { data } = await api.get('/emprestimos', { params });
      
      // Lê o objeto da resposta
      setLista(data.emprestimos || []); 
      setTotalPaginas(data.totalPages || 1);
    } catch (e) { 
      setErro(e.response?.data?.erro || 'Erro ao carregar.'); 
    }
  };

   useEffect(() => { carregar(); }, [pagina]);

const carregarSelects = async () => {
    if (!canEdit()) return;
    try {
      console.log("Enviando requisição para carregar os selects...");
      
      const [ul, ll] = await Promise.all([
        api.get('/usuarios', { params: { tipo: 'leitor', status: 'ativo', limit: 1000 } }),
        api.get('/livros', { params: { disponivel: 'true', limit: 1000 } }),
      ]);
      
      // LOGS PARA VER O QUE ESTÁ VINDO NO F12
      console.log("Resposta de Usuários:", ul.data);
      console.log("Resposta de Livros:", ll.data);
      
      // Tentativa de extração dos dados
      const dadosLeitores = ul.data.usuarios || (Array.isArray(ul.data) ? ul.data : []);
      const dadosLivros = ll.data.livros || (Array.isArray(ll.data) ? ll.data : []);

      console.log("Leitores processados para o estado:", dadosLeitores);
      console.log("Livros processados para o estado:", dadosLivros);

      setLeitores(dadosLeitores);
      setLivros(dadosLivros);
    } catch (err) {
      console.error("Erro detalhado no carregarSelects:", err);
      setErro('Erro ao carregar listas de seleção.');
    }
  };

  const abrirModal = async () => {
    await carregarSelects();
    const hoje = new Date();
    const devolucao = new Date(hoje.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setForm({ usuario_id: '', livro_id: '', data_prevista_devolucao: devolucao });
    setModal(true);
    setErro('');
  };

  const fechar = () => { setModal(false); setErro(''); };

  const salvar = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro('');
    try {
      await api.post('/emprestimos', form);
      fechar();
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao registrar empréstimo.');
    } finally { setLoading(false); }
  };

  const devolver = async (id) => {
    if (!window.confirm('Confirmar devolução?')) return;
    try { await api.patch(`/emprestimos/${id}/devolver`); carregar(); }
    catch (err) { alert(err.response?.data?.erro || 'Erro ao registrar devolução.'); }
  };

  const statusStyle = (s) => {
    const map = {
      em_aberto: { background: '#bee3f8', color: '#2c5282' },
      devolvido: { background: '#c6f6d5', color: '#276749' },
      atrasado: { background: '#fed7d7', color: '#9b2c2c' },
    };
    return { ...map[s], padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 };
  };

  const statusLabel = { em_aberto: 'Em Aberto', devolvido: 'Devolvido', atrasado: '⚠ Atrasado' };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>Empréstimos</h2>
        {canEdit() && <button style={styles.btnPrimary} onClick={abrirModal}>+ Novo Empréstimo</button>}
      </div>

      {/* Filtros */}
      <div style={styles.filtros}>
        {/* Filtro de Status */}
        <select style={styles.input} value={filtros.status} onChange={e => setFiltros({ ...filtros, status: e.target.value })}>
          <option value="">Todos os status</option>
          <option value="em_aberto">Em Aberto</option>
          <option value="devolvido">Devolvido</option>
          <option value="atrasado">Atrasado</option>
        </select>

        {/* Filtro de Leitor (Nome ou ID) - Apenas para Admin/Bibliotecário */}
        {!isLeitor() && (
          <input style={styles.input} placeholder="Buscar por leitor..." type="text"
            value={filtros.usuario_id} onChange={e => setFiltros({ ...filtros, usuario_id: e.target.value })} />
        )}

        {/* Filtros de Data */}
        <input 
          style={styles.input} 
          type="date" 
          title="Data do Empréstimo"
          value={filtros.data_emprestimo}
          onChange={e => setFiltros({ ...filtros, data_emprestimo: e.target.value })} 
        />

        <button style={styles.btnSecondary} onClick={carregar}>Buscar</button>
      </div>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.thead}>
            {['#', 'Leitor', 'Livro', 'Empréstimo', 'Prev. Devolução', 'Dev. Real', 'Status', canEdit() ? 'Ações' : ''].map((h, i) => <th key={i} style={styles.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {lista.map(e => (
              <tr key={e.id} style={styles.tr}>
                <td style={styles.td}>{e.id}</td>
                <td style={styles.td}>{e.leitor?.nome}</td>
                <td style={styles.td}>{e.livro?.titulo}</td>
                <td style={styles.td}>{e.data_emprestimo}</td>
                <td style={styles.td}>{e.data_prevista_devolucao}</td>
                <td style={styles.td}>{e.data_real_devolucao || '—'}</td>
                <td style={styles.td}><span style={statusStyle(e.status)}>{statusLabel[e.status]}</span></td>
                {canEdit() && (
                  <td style={styles.td}>
                    {e.status !== 'devolvido' && (
                      <button style={styles.btnEdit} onClick={() => devolver(e.id)}>Devolver</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {lista.length === 0 && <tr><td colSpan={8} style={{ ...styles.td, textAlign: 'center', color: '#718096' }}>Nenhum empréstimo encontrado.</td></tr>}
          </tbody>
        </table>
        {/* CONTROLES DE PAGINAÇÃO */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '30px', paddingBottom: '20px' }}>
          <button 
            style={styles.btnSecondary} 
            disabled={pagina === 1} 
            onClick={() => setPagina(pagina - 1)}
          >
            Anterior
          </button>
          
          <span style={{ fontWeight: 'bold' }}>
            Página {pagina} de {totalPaginas}
          </span>
          
          <button 
            style={styles.btnSecondary} 
            disabled={pagina === totalPaginas} 
            onClick={() => setPagina(pagina + 1)}
          >
            Próxima
          </button>
        </div>
      </div>

      {/* Modal Novo Empréstimo */}
      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 20px' }}>Registrar Empréstimo</h3>
            <form onSubmit={salvar}>
              <div style={styles.group}>
                <label style={styles.label}>Leitor *</label>
                <select style={styles.inputFull} required value={form.usuario_id}
                  onChange={e => setForm({ ...form, usuario_id: e.target.value })}>
                  <option value="">Selecione o leitor</option>
                  {leitores.map(l => <option key={l.id} value={l.id}>{l.nome} ({l.cpf_ra})</option>)}
                </select>
              </div>
              <div style={styles.group}>
                <label style={styles.label}>Livro *</label>
                <select style={styles.inputFull} required value={form.livro_id}
                  onChange={e => setForm({ ...form, livro_id: e.target.value })}>
                  <option value="">Selecione o livro</option>
                  {livros.map(l => <option key={l.id} value={l.id}>{l.titulo} - {l.autor} ({l.quantidade_disponivel} disp.)</option>)}
                </select>
              </div>
              <div style={styles.group}>
                <label style={styles.label}>Data Prevista de Devolução *</label>
                <input style={styles.inputFull} type="date" required value={form.data_prevista_devolucao}
                  onChange={e => setForm({ ...form, data_prevista_devolucao: e.target.value })} />
              </div>
              {erro && <p style={styles.erro}>{erro}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button style={styles.btnPrimary} type="submit" disabled={loading}>{loading ? 'Registrando...' : 'Registrar'}</button>
                <button style={styles.btnSecondary} type="button" onClick={fechar}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: 24 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  titulo: { margin: 0, color: '#2d3748' },
  filtros: { display: 'flex', gap: 10, marginBottom: 20 },
  tableWrap: { overflowX: 'auto', background: '#fff', borderRadius: 10, boxShadow: '0 1px 8px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 13, color: '#4a5568', fontWeight: 600, borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: 14, color: '#2d3748' },
  input: { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 7, fontSize: 14 },
  inputFull: { width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 7, fontSize: 14, boxSizing: 'border-box' },
  btnPrimary: { background: '#4299e1', color: '#fff', border: 'none', borderRadius: 7, padding: '9px 18px', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  btnSecondary: { background: '#edf2f7', color: '#4a5568', border: 'none', borderRadius: 7, padding: '9px 18px', cursor: 'pointer', fontSize: 14 },
  btnEdit: { background: '#f0fff4', color: '#276749', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 13 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#fff', borderRadius: 12, padding: 32, width: 480 },
  group: { marginBottom: 14 },
  label: { display: 'block', marginBottom: 5, fontWeight: 600, color: '#4a5568', fontSize: 13 },
  erro: { color: '#e53e3e', fontSize: 13 },
};
