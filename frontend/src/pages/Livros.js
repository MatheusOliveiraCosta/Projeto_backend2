import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY = { titulo: '', autor: '', editora: '', ano_publicacao: '', categoria: '', isbn: '', quantidade_total: 1 };

export default function Livros() {
  const { canEdit, isAdmin } = useAuth();
  const [livros, setLivros] = useState([]);
  const [filtros, setFiltros] = useState({ titulo: '', autor: '', categoria: '', isbn: '', disponivel: '' });
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

 const carregar = async () => {
  try {
    const params = {};
    if (filtros.titulo) params.titulo = filtros.titulo;
    if (filtros.autor) params.autor = filtros.autor;
    if (filtros.categoria) params.categoria = filtros.categoria;
    if (filtros.isbn) params.isbn = filtros.isbn; 
    if (filtros.disponivel !== '') params.disponivel = filtros.disponivel;
    
    // -> A NOVA LINHA AQUI: Envia a página atual para a API
    params.page = pagina; 

    const { data } = await api.get('/livros', { params });
    
    // -> AS DUAS LINHAS ALTERADAS AQUI: 
    setLivros(data.livros || []); // Pega a matriz de livros que veio dentro do objeto
    setTotalPaginas(data.totalPages); // Atualiza o total de páginas para os botões

  } catch (e) { 
    setErro(e.response?.data?.erro || 'Erro ao carregar livros.'); 
  }
};

  useEffect(() => {
  carregar();
}, [pagina]); // <- O número da página tem que estar dentro das chaves aqui!

  const abrirNovo = () => { setForm(EMPTY); setEditId(null); setModal(true); setErro(''); };
  const abrirEditar = (l) => { setForm({ ...l }); setEditId(l.id); setModal(true); setErro(''); };
  const fechar = () => { setModal(false); setErro(''); };

  const salvar = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro('');
    try {
      if (editId) await api.put(`/livros/${editId}`, form);
      else await api.post('/livros', form);
      fechar();
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao salvar.');
    } finally { setLoading(false); }
  };

  const excluir = async (id) => {
    if (!window.confirm('Excluir este livro?')) return;
    try { await api.delete(`/livros/${id}`); carregar(); }
    catch (err) { alert(err.response?.data?.erro || 'Erro ao excluir.'); }
  };

  const badgeStatus = (l) => ({
    background: l.quantidade_disponivel > 0 ? '#c6f6d5' : '#fed7d7',
    color: l.quantidade_disponivel > 0 ? '#276749' : '#9b2c2c',
    padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
  });

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>Acervo de Livros</h2>
        {canEdit() && <button style={styles.btnPrimary} onClick={abrirNovo}>+ Novo Livro</button>}
      </div>

      {/* Filtros */}
      <div style={styles.filtros}>
        {/* Basta adicionar 'isbn' no array abaixo! */}
        {['titulo', 'autor', 'categoria', 'isbn'].map(f => (
          <input key={f} style={styles.input} 
            placeholder={f === 'isbn' ? 'ISBN' : f.charAt(0).toUpperCase() + f.slice(1)}
            value={filtros[f]} 
            onChange={e => setFiltros({ ...filtros, [f]: e.target.value })} 
          />
        ))}
        <select style={styles.input} value={filtros.disponivel} onChange={e => setFiltros({ ...filtros, disponivel: e.target.value })}>
          <option value="">Todos</option>
          <option value="true">Disponíveis</option>
          <option value="false">Indisponíveis</option>
        </select>
        <button style={styles.btnSecondary} onClick={carregar}>Buscar</button>
      </div>

      {/* Tabela */}
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.thead}>
            {['Título', 'Autor', 'Categoria', 'ISBN', 'Total', 'Disponível', 'Status', canEdit() ? 'Ações' : ''].map((h, i) => (
              <th key={i} style={styles.th}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {livros.map(l => (
              <tr key={l.id} style={styles.tr}>
                <td style={styles.td}><b>{l.titulo}</b></td>
                <td style={styles.td}>{l.autor}</td>
                <td style={styles.td}>{l.categoria}</td>
                <td style={styles.td}>{l.isbn}</td>
                <td style={styles.td}>{l.quantidade_total}</td>
                <td style={styles.td}>{l.quantidade_disponivel}</td>
                <td style={styles.td}><span style={badgeStatus(l)}>{l.quantidade_disponivel > 0 ? 'Disponível' : 'Indisponível'}</span></td>
                {canEdit() && (
                  <td style={styles.td}>
                    <button style={styles.btnEdit} onClick={() => abrirEditar(l)}>Editar</button>
                    {isAdmin() && <button style={styles.btnDel} onClick={() => excluir(l.id)}>Excluir</button>}
                  </td>
                )}
              </tr>
            ))}
            {livros.length === 0 && <tr><td colSpan={8} style={{ ...styles.td, textAlign: 'center', color: '#718096' }}>Nenhum livro encontrado.</td></tr>}
          </tbody>
        </table>
        {/* CONTROLES DE PAGINAÇÃO */}
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '20px', paddingBottom: '20px' }}>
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

      {/* Modal */}
      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 20px' }}>{editId ? 'Editar Livro' : 'Novo Livro'}</h3>
            <form onSubmit={salvar}>
              {[
                ['Título *', 'titulo', 'text', true],
                ['Autor *', 'autor', 'text', true],
                ['Editora', 'editora', 'text', false],
                ['Ano de Publicação', 'ano_publicacao', 'number', false],
                ['Categoria', 'categoria', 'text', false],
                ['ISBN', 'isbn', 'text', false],
                ['Quantidade Total', 'quantidade_total', 'number', false],
              ].map(([label, field, type, req]) => (
                <div key={field} style={styles.group}>
                  <label style={styles.label}>{label}</label>
                  <input style={styles.input} type={type} required={req}
                    value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}
              {erro && <p style={styles.erro}>{erro}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button style={styles.btnPrimary} type="submit" disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</button>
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
  filtros: { display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
  tableWrap: { overflowX: 'auto', background: '#fff', borderRadius: 10, boxShadow: '0 1px 8px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 13, color: '#4a5568', fontWeight: 600, borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: 14, color: '#2d3748' },
  input: { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 7, fontSize: 14 },
  btnPrimary: { background: '#4299e1', color: '#fff', border: 'none', borderRadius: 7, padding: '9px 18px', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  btnSecondary: { background: '#edf2f7', color: '#4a5568', border: 'none', borderRadius: 7, padding: '9px 18px', cursor: 'pointer', fontSize: 14 },
  btnEdit: { background: '#ebf8ff', color: '#2b6cb0', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', marginRight: 6, fontSize: 13 },
  btnDel: { background: '#fff5f5', color: '#c53030', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 13 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#fff', borderRadius: 12, padding: 32, width: 460, maxHeight: '90vh', overflowY: 'auto' },
  group: { marginBottom: 14 },
  label: { display: 'block', marginBottom: 5, fontWeight: 600, color: '#4a5568', fontSize: 13 },
  erro: { color: '#e53e3e', fontSize: 13 },
};
