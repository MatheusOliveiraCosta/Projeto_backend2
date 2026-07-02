import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { C, F, base, shadows } from '../theme';

const EMPTY = { titulo: '', autor: '', editora: '', ano_publicacao: '', categoria: '', isbn: '', quantidade_total: 1 };

export default function Livros() {
  const { canEdit, isAdmin } = useAuth();
  const [livros, setLivros]       = useState([]);
  const [filtros, setFiltros]     = useState({ titulo: '', autor: '', categoria: '', isbn: '', disponivel: '' });
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [editId, setEditId]       = useState(null);
  const [erro, setErro]           = useState('');
  const [loading, setLoading]     = useState(false);
  const [pagina, setPagina]       = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const carregar = async () => {
    try {
      const params = {};
      if (filtros.titulo)    params.titulo    = filtros.titulo;
      if (filtros.autor)     params.autor     = filtros.autor;
      if (filtros.categoria) params.categoria = filtros.categoria;
      if (filtros.isbn)      params.isbn      = filtros.isbn;
      if (filtros.disponivel !== '') params.disponivel = filtros.disponivel;
      params.page = pagina;
      const { data } = await api.get('/livros', { params });
      setLivros(data.livros || []);
      setTotalPaginas(data.totalPages || 1);
    } catch (e) { setErro(e.response?.data?.erro || 'Erro ao carregar livros.'); }
  };

  useEffect(() => { carregar(); }, [pagina]);

  const abrirNovo   = () => { setForm(EMPTY); setEditId(null); setModal(true); setErro(''); };
  const abrirEditar = (l) => { setForm({ ...l }); setEditId(l.id); setModal(true); setErro(''); };
  const fechar      = () => { setModal(false); setErro(''); };

  const salvar = async (e) => {
    e.preventDefault(); setLoading(true); setErro('');
    try {
      if (editId) await api.put(`/livros/${editId}`, form);
      else        await api.post('/livros', form);
      fechar(); carregar();
    } catch (err) { setErro(err.response?.data?.erro || 'Erro ao salvar.'); }
    finally { setLoading(false); }
  };

  const excluir = async (id) => {
    if (!window.confirm('Remover este livro do acervo?')) return;
    try { await api.delete(`/livros/${id}`); carregar(); }
    catch (err) { alert(err.response?.data?.erro || 'Erro ao excluir.'); }
  };

  const badgeDisp = (l) => ({
    background: l.quantidade_disponivel > 0 ? 'rgba(45,106,45,0.3)' : 'rgba(155,28,28,0.3)',
    color:      l.quantidade_disponivel > 0 ? '#afd0af' : '#ff8080',
    border:     l.quantidade_disponivel > 0 ? '1px solid rgba(45,106,45,0.5)' : '1px solid rgba(155,28,28,0.5)',
    padding: '2px 10px', borderRadius: 12, fontSize: 11,
    fontFamily: F.display, fontWeight: 600, letterSpacing: '0.04em',
  });

  return (
    <div style={base.page}>
      <div style={base.header}>
        <div>
          <h2 style={base.sectionTitle}>📚 Acervo de Livros</h2>
        </div>
        {canEdit() && (
          <button style={base.btnPrimary} onClick={abrirNovo}>
            ✦ Catalogar Novo Livro
          </button>
        )}
      </div>

      {/* Filtros */}
      <div style={base.filtros}>
        {['titulo', 'autor', 'categoria', 'isbn'].map(f => (
          <input key={f} style={base.input}
            placeholder={f === 'isbn' ? 'ISBN' : f.charAt(0).toUpperCase() + f.slice(1)}
            value={filtros[f]}
            onChange={e => setFiltros({ ...filtros, [f]: e.target.value })} />
        ))}
        <select style={base.input} value={filtros.disponivel} onChange={e => setFiltros({ ...filtros, disponivel: e.target.value })}>
          <option value="">Todos os Livros</option>
          <option value="true">Disponíveis</option>
          <option value="false">Indisponíveis</option>
        </select>
        <button style={base.btnSecondary} onClick={carregar}>🔍 Buscar</button>
      </div>

      {/* Tabela */}
      <div style={base.tableWrap}>
        <table style={base.table}>
          <thead>
            <tr style={base.thead}>
              {['Título', 'Autor', 'Categoria', 'ISBN', 'Total', 'Disponível', 'Status', canEdit() ? 'Ações' : ''].map((h, i) => (
                <th key={i} style={base.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {livros.map(l => (
              <tr key={l.id} style={{ ...base.tr, transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}>
                <td style={base.td}><b style={{ color: C.goldLt }}>{l.titulo}</b></td>
                <td style={base.td}>{l.autor}</td>
                <td style={base.td}>{l.categoria}</td>
                <td style={{ ...base.td, fontSize: 11, color: C.silver }}>{l.isbn}</td>
                <td style={{ ...base.td, textAlign: 'center' }}>{l.quantidade_total}</td>
                <td style={{ ...base.td, textAlign: 'center' }}>{l.quantidade_disponivel}</td>
                <td style={base.td}><span style={badgeDisp(l)}>{l.quantidade_disponivel > 0 ? 'Disponível' : 'Indisponível'}</span></td>
                {canEdit() && (
                  <td style={base.td}>
                    <button style={base.btnEdit} onClick={() => abrirEditar(l)}>Editar</button>
                    {isAdmin() && <button style={base.btnDel} onClick={() => excluir(l.id)}>Excluir</button>}
                  </td>
                )}
              </tr>
            ))}
            {livros.length === 0 && (
              <tr><td colSpan={8} style={{ ...base.td, textAlign: 'center', color: 'rgba(245,230,200,0.35)', fontStyle: 'italic', padding: 32 }}>
                Nenhum Livro encontrado no acervo.
              </td></tr>
            )}
          </tbody>
        </table>

        {/* Paginação */}
        <div style={base.paginacao}>
          <button style={base.btnSecondary} disabled={pagina === 1} onClick={() => setPagina(p => p - 1)}>← Anterior</button>
          <span>Página {pagina} de {totalPaginas}</span>
          <button style={base.btnSecondary} disabled={pagina === totalPaginas} onClick={() => setPagina(p => p + 1)}>Próxima →</button>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div style={base.overlay}>
          <div style={base.modal}>
            <h3 style={base.modalTitle}>{editId ? '✦ Editar Livro' : '✦ Catalogar Novo Livro'}</h3>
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
                <div key={field} style={base.group}>
                  <label style={base.label}>{label}</label>
                  <input style={base.inputFull} type={type} required={req}
                    value={form[field] || ''}
                    onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}
              {erro && <p style={base.erro}>⚠ {erro}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button style={base.btnPrimary} type="submit" disabled={loading}>{loading ? 'Salvando...' : '✦ Salvar'}</button>
                <button style={base.btnSecondary} type="button" onClick={fechar}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
