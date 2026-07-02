import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { C, F, base } from '../theme';

export default function Emprestimos() {
  const { isLeitor, canEdit } = useAuth();
  const [lista, setLista]         = useState([]);
  const [leitores, setLeitores]   = useState([]);
  const [livros, setLivros]       = useState([]);
  const [filtros, setFiltros]     = useState({ status: '', usuario_id: '', data_emprestimo: '' });
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState({ usuario_id: '', livro_id: '', data_prevista_devolucao: '' });
  const [erro, setErro]           = useState('');
  const [loading, setLoading]     = useState(false);
  const [pagina, setPagina]       = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const carregar = async () => {
    try {
      const params = {};
      if (filtros.status)         params.status = filtros.status;
      if (filtros.usuario_id)     params.usuario_id = filtros.usuario_id;
      if (filtros.data_emprestimo) params.data_emprestimo = filtros.data_emprestimo;
      params.page = pagina;
      const { data } = await api.get('/emprestimos', { params });
      setLista(data.emprestimos || []);
      setTotalPaginas(data.totalPages || 1);
    } catch (e) { setErro(e.response?.data?.erro || 'Erro ao carregar.'); }
  };

  const carregarSelects = async () => {
    if (!canEdit()) return;
    try {
      const [ul, ll] = await Promise.all([
        api.get('/usuarios', { params: { tipo: 'leitor', status: 'ativo', limit: 1000 } }),
        api.get('/livros', { params: { disponivel: 'true', limit: 1000 } }),
      ]);
      const dadosLeitores = ul.data.usuarios || (Array.isArray(ul.data) ? ul.data : []);
      const dadosLivros   = ll.data.livros   || (Array.isArray(ll.data) ? ll.data : []);
      setLeitores(dadosLeitores);
      setLivros(dadosLivros);
    } catch { setErro('Erro ao carregar listas.'); }
  };

  useEffect(() => { carregar(); }, [pagina]);

  const abrirModal = async () => {
    await carregarSelects();
    const devolucao = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];
    setForm({ usuario_id: '', livro_id: '', data_prevista_devolucao: devolucao });
    setModal(true); setErro('');
  };

  const fechar = () => { setModal(false); setErro(''); };

  const salvar = async (e) => {
    e.preventDefault(); setLoading(true); setErro('');
    try {
      await api.post('/emprestimos', form);
      fechar(); carregar();
    } catch (err) { setErro(err.response?.data?.erro || 'Erro ao registrar.'); }
    finally { setLoading(false); }
  };

  const devolver = async (id) => {
    if (!window.confirm('Confirmar devolução deste tomo?')) return;
    try { await api.patch(`/emprestimos/${id}/devolver`); carregar(); }
    catch (err) { alert(err.response?.data?.erro || 'Erro ao registrar devolução.'); }
  };

  const statusBadge = (s) => {
    const map = {
      em_aberto: { bg: 'rgba(26,26,94,0.5)',   color: '#9090f0', border: '1px solid rgba(90,90,200,0.4)' },
      devolvido: { bg: 'rgba(26,90,26,0.4)',   color: '#afd0af', border: '1px solid rgba(45,106,45,0.5)' },
      atrasado:  { bg: 'rgba(116,0,1,0.4)',    color: '#ff8080', border: '1px solid rgba(155,28,28,0.5)' },
    };
    const m = map[s] || map.em_aberto;
    return {
      background: m.bg, color: m.color, border: m.border,
      padding: '2px 10px', borderRadius: 12,
      fontSize: 11, fontFamily: F.display, fontWeight: 600,
    };
  };
  const statusLabel = { em_aberto: '📖 Em Aberto', devolvido: '✓ Devolvido', atrasado: '⚠ Atrasado' };

  return (
    <div style={base.page}>
      <div style={base.header}>
        <h2 style={base.sectionTitle}> Registros de Empréstimos</h2>
        {canEdit() && <button style={base.btnPrimary} onClick={abrirModal}>✦ Novo Empréstimo</button>}
      </div>

      {/* Filtros */}
      <div style={base.filtros}>
        <select style={base.input} value={filtros.status} onChange={e => setFiltros({ ...filtros, status: e.target.value })}>
          <option value="">Todos os Status</option>
          <option value="em_aberto">Em Aberto</option>
          <option value="devolvido">Devolvido</option>
          <option value="atrasado">Atrasado</option>
        </select>
        {!isLeitor() && (
          <input style={base.input} placeholder="Buscar por leitor..." type="text"
            value={filtros.usuario_id} onChange={e => setFiltros({ ...filtros, usuario_id: e.target.value })} />
        )}
        <input style={base.input} type="date" title="Data do Empréstimo"
          value={filtros.data_emprestimo}
          onChange={e => setFiltros({ ...filtros, data_emprestimo: e.target.value })} />
        <button style={base.btnSecondary} onClick={carregar}>🔍 Buscar</button>
      </div>

      {/* Tabela */}
      <div style={base.tableWrap}>
        <table style={base.table}>
          <thead>
            <tr style={base.thead}>
              {['#', 'Leitor', 'Livro', 'Empréstimo', 'Prev. Devolução', 'Dev. Real', 'Status', canEdit() ? 'Ações' : ''].map((h, i) => (
                <th key={i} style={base.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lista.map(e => (
              <tr key={e.id} style={base.tr}
                onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(212,175,55,0.04)'}
                onMouseLeave={ev => ev.currentTarget.style.background = ''}>
                <td style={{ ...base.td, color: C.goldDk, fontFamily: F.display }}>{e.id}</td>
                <td style={base.td}>{e.leitor?.nome}</td>
                <td style={{ ...base.td, color: C.goldLt, fontStyle: 'italic' }}>{e.livro?.titulo}</td>
                <td style={{ ...base.td, fontSize: 12 }}>{e.data_emprestimo}</td>
                <td style={{ ...base.td, fontSize: 12 }}>{e.data_prevista_devolucao}</td>
                <td style={{ ...base.td, fontSize: 12 }}>{e.data_real_devolucao || '—'}</td>
                <td style={base.td}><span style={statusBadge(e.status)}>{statusLabel[e.status]}</span></td>
                {canEdit() && (
                  <td style={base.td}>
                    {e.status !== 'devolvido' && (
                      <button style={base.btnEdit} onClick={() => devolver(e.id)}>Devolver</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {lista.length === 0 && (
              <tr><td colSpan={8} style={{ ...base.td, textAlign: 'center', color: 'rgba(245,230,200,0.35)', fontStyle: 'italic', padding: 32 }}>
                Nenhum empréstimo encontrado nos arquivos.
              </td></tr>
            )}
          </tbody>
        </table>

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
            <h3 style={base.modalTitle}>✦ Registrar Empréstimo</h3>
            <form onSubmit={salvar}>
              <div style={base.group}>
                <label style={base.label}>Leitor *</label>
                <select style={base.inputFull} required value={form.usuario_id}
                  onChange={e => setForm({ ...form, usuario_id: e.target.value })}>
                  <option value="">Selecione o bruxo leitor</option>
                  {leitores.map(l => <option key={l.id} value={l.id}>{l.nome} ({l.cpf_ra})</option>)}
                </select>
              </div>
              <div style={base.group}>
                <label style={base.label}>Livro *</label>
                <select style={base.inputFull} required value={form.livro_id}
                  onChange={e => setForm({ ...form, livro_id: e.target.value })}>
                  <option value="">Selecione o tomo</option>
                  {livros.map(l => <option key={l.id} value={l.id}>{l.titulo} — {l.autor} ({l.quantidade_disponivel} disp.)</option>)}
                </select>
              </div>
              <div style={base.group}>
                <label style={base.label}>Data Prevista de Devolução *</label>
                <input style={base.inputFull} type="date" required value={form.data_prevista_devolucao}
                  onChange={e => setForm({ ...form, data_prevista_devolucao: e.target.value })} />
              </div>
              {erro && <p style={base.erro}>⚠ {erro}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button style={base.btnPrimary} type="submit" disabled={loading}>{loading ? 'Registrando...' : '✦ Registrar'}</button>
                <button style={base.btnSecondary} type="button" onClick={fechar}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
