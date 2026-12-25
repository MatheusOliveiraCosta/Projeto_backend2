import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { C, F, base, perfilBadge } from '../theme';

const EMPTY = { nome: '', email: '', cpf_ra: '', telefone: '', endereco: '', tipo: 'leitor', senha: '', status: 'ativo' };

export default function Leitores() {
  const { usuario, isAdmin, canEdit } = useAuth();
  const [lista, setLista]         = useState([]);
  const [filtros, setFiltros]     = useState({ nome: '', cpf_ra: '', tipo: '', status: '' });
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
      if (filtros.nome)   params.nome   = filtros.nome;
      if (filtros.cpf_ra) params.cpf_ra = filtros.cpf_ra;
      if (filtros.tipo)   params.tipo   = filtros.tipo;
      if (filtros.status) params.status = filtros.status;
      params.page = pagina;
      const { data } = await api.get('/usuarios', { params });
      setLista(data.usuarios || []);
      setTotalPaginas(data.totalPages || 1);
    } catch (e) { setErro(e.response?.data?.erro || 'Erro ao carregar.'); }
  };

  useEffect(() => { carregar(); }, [pagina]);

  const abrirNovo   = () => { setForm(EMPTY); setEditId(null); setModal(true); setErro(''); };
  const abrirEditar = (u) => { setForm({ ...u, senha: '' }); setEditId(u.id); setModal(true); setErro(''); };
  const fechar      = () => { setModal(false); setErro(''); };

  const salvar = async (e) => {
    e.preventDefault(); setLoading(true); setErro('');
    try {
      const dados = { ...form };
      if (!dados.senha) delete dados.senha;
      if (editId) await api.put(`/usuarios/${editId}`, dados);
      else        await api.post('/usuarios', dados);
      fechar(); carregar();
    } catch (err) { setErro(err.response?.data?.erro || 'Erro ao salvar.'); }
    finally { setLoading(false); }
  };

  const excluir = async (id) => {
    if (!window.confirm('Remover este usuário do sistema?')) return;
    try { await api.delete(`/usuarios/${id}`); carregar(); }
    catch (err) { alert(err.response?.data?.erro || 'Erro ao excluir.'); }
  };

  // Mesma regra da API: bibliotecário edita leitores e o próprio cadastro
  const podeEditar = (u) => isAdmin() || u.tipo === 'leitor' || u.id === usuario?.id;

  const perfilDe = (tipo) => perfilBadge[tipo] || perfilBadge.leitor;

  const statusBadge = (status) => ({
    background: status === 'ativo' ? 'rgba(45,106,45,0.3)' : 'rgba(155,28,28,0.25)',
    color:      status === 'ativo' ? '#afd0af' : '#ff8080',
    border:     status === 'ativo' ? '1px solid rgba(45,106,45,0.5)' : '1px solid rgba(155,28,28,0.4)',
    padding: '2px 10px', borderRadius: 12,
    fontSize: 11, fontFamily: F.display, fontWeight: 600,
  });

  return (
    <div style={base.page}>
      <div style={base.header}>
        <h2 style={base.sectionTitle}>Usuários Registrados</h2>
        <button style={base.btnPrimary} onClick={abrirNovo}>✦ Novo Usuário</button>
      </div>

      <div style={base.filtros}>
        <input style={base.input} placeholder="Nome do usuário..." value={filtros.nome}
          onChange={e => setFiltros({ ...filtros, nome: e.target.value })} />
        <input style={base.input} placeholder="CPF / RA..." value={filtros.cpf_ra}
          onChange={e => setFiltros({ ...filtros, cpf_ra: e.target.value })} />
        <select style={base.input} value={filtros.tipo} onChange={e => setFiltros({ ...filtros, tipo: e.target.value })}>
          <option value="">Todos os tipos</option>
          
          {/* A opção abaixo só será desenhada se o usuário for Administrador */}
          {isAdmin() && <option value="administrador">Administrador</option>}
          
          <option value="bibliotecario">Bibliotecário</option>
          <option value="leitor">Leitor</option>
        </select>
        <select style={base.input} value={filtros.status} onChange={e => setFiltros({ ...filtros, status: e.target.value })}>
          <option value="">Todos os Status</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
        <button style={base.btnSecondary} onClick={carregar}>Buscar</button>
      </div>

      <div style={base.tableWrap}>
        <table style={base.table}>
          <thead>
            <tr style={base.thead}>
              {['Nome', 'E-mail', 'CPF/RA', 'Telefone', 'Perfil', 'Status', 'Ações'].map((h, i) => (
                <th key={i} style={base.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lista.map(u => {
              const perfil = perfilDe(u.tipo);
              return (
                <tr key={u.id} style={base.tr}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}>
                  <td style={base.td}><b style={{ color: C.parchment }}>{u.nome}</b></td>
                  <td style={{ ...base.td, color: C.silver, fontSize: 12 }}>{u.email}</td>
                  <td style={{ ...base.td, color: C.silver, fontSize: 12 }}>{u.cpf_ra}</td>
                  <td style={{ ...base.td, fontSize: 12 }}>{u.telefone}</td>
                  <td style={base.td}>
                    <span style={{ background: perfil.bg, color: perfil.color, padding: '2px 10px', borderRadius: 12, fontSize: 11, fontFamily: F.display, fontWeight: 600 }}>
                      {perfil.label}
                    </span>
                  </td>
                  <td style={base.td}><span style={statusBadge(u.status)}>{u.status}</span></td>
                  <td style={base.td}>
                    {podeEditar(u) && <button style={base.btnEdit} onClick={() => abrirEditar(u)}>Editar</button>}
                    {isAdmin() && <button style={base.btnDel} onClick={() => excluir(u.id)}>Excluir</button>}
                  </td>
                </tr>
              );
            })}
            {lista.length === 0 && (
              <tr><td colSpan={7} style={{ ...base.td, textAlign: 'center', color: 'rgba(245,230,200,0.35)', fontStyle: 'italic', padding: 32 }}>
                Nenhum usuário encontrado.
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
            <h3 style={base.modalTitle}>{editId ? '✦ Editar Usuário' : '✦ Registrar Novo Usuário'}</h3>
            <form onSubmit={salvar}>
              {[
                ['Nome *', 'nome', 'text', true],
                ['E-mail *', 'email', 'email', true],
                [editId ? 'Senha (em branco para manter)' : 'Senha *', 'senha', 'password', !editId],
                ['CPF / RA', 'cpf_ra', 'text', false],
                ['Telefone', 'telefone', 'text', false],
                ['Endereço', 'endereco', 'text', false],
              ].map(([label, field, type, req]) => (
                <div key={field} style={base.group}>
                  <label style={base.label}>{label}</label>
                  <input style={base.inputFull} type={type} required={req}
                    value={form[field] || ''}
                    onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}

              {isAdmin() && (
                <div style={base.group}>
                  <label style={base.label}>Perfil / Tipo</label>
                  <select style={base.inputFull} value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
                    <option value="leitor">Leitor</option>
                    <option value="bibliotecario">Bibliotecário</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>
              )}

              {canEdit() && (
                <div style={base.group}>
                  <label style={base.label}>Status</label>
                  <select style={base.inputFull} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="ativo">✓ Ativo</option>
                    <option value="inativo">✗ Inativo (Bloqueado)</option>
                  </select>
                </div>
              )}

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
