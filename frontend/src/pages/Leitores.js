import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY = { nome: '', email: '', cpf_ra: '', telefone: '', endereco: '', tipo: 'leitor', senha: '', status: 'ativo' };

export default function Leitores() {
  const { isAdmin, canEdit } = useAuth();
  const [lista, setLista] = useState([]);
  const [filtros, setFiltros] = useState({ nome: '', cpf_ra: '', tipo: 'leitor', status: '' });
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
      if (filtros.nome) params.nome = filtros.nome;
      if (filtros.cpf_ra) params.cpf_ra = filtros.cpf_ra; 
      if (filtros.tipo) params.tipo = filtros.tipo;
      if (filtros.status) params.status = filtros.status;

      // -> FALTAVA ISSO: Enviar a página atual
      params.page = pagina; 

      const { data } = await api.get('/usuarios', { params });

      // -> FALTAVA ISSO: Ler as propriedades corretas do objeto
      setLista(data.usuarios || []); // Pega a lista de usuários
      setTotalPaginas(data.totalPages || 1); // Pega o total de páginas

    } catch (e) { 
      setErro(e.response?.data?.erro || 'Erro ao carregar.'); 
    }
  };

  useEffect(() => { carregar(); }, [pagina]);

  const abrirNovo = () => { setForm(EMPTY); setEditId(null); setModal(true); setErro(''); };
  const abrirEditar = (u) => { setForm({ ...u, senha: '' }); setEditId(u.id); setModal(true); setErro(''); };
  const fechar = () => { setModal(false); setErro(''); };

  const salvar = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro('');
    try {
      const dados = { ...form };
      if (!dados.senha) delete dados.senha;
      if (editId) await api.put(`/usuarios/${editId}`, dados);
      else await api.post('/usuarios', dados);
      fechar();
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao salvar.');
    } finally { setLoading(false); }
  };

  const excluir = async (id) => {
    if (!window.confirm('Excluir usuário?')) return;
    try { await api.delete(`/usuarios/${id}`); carregar(); }
    catch (err) { alert(err.response?.data?.erro || 'Erro ao excluir.'); }
  };

  const tipoCores = { administrador: '#fed7d7', bibliotecario: '#c6f6d5', leitor: '#bee3f8' };
  const tipoCoresTexto = { administrador: '#9b2c2c', bibliotecario: '#276749', leitor: '#2c5282' };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>Usuários / Leitores</h2>
        <button style={styles.btnPrimary} onClick={abrirNovo}>+ Novo Usuário</button>
      </div>

      <div style={styles.filtros}>
        <input style={styles.input} placeholder="Buscar por nome..." value={filtros.nome}
          onChange={e => setFiltros({ ...filtros, nome: e.target.value })} />
          <input style={styles.input} placeholder="Buscar por CPF/RA..." value={filtros.cpf_ra}
          onChange={e => setFiltros({ ...filtros, cpf_ra: e.target.value })} />
        <select style={styles.input} value={filtros.tipo} onChange={e => setFiltros({ ...filtros, tipo: e.target.value })}>
          <option value="">Todos os tipos</option>
          <option value="administrador">Administrador</option>
          <option value="bibliotecario">Bibliotecário</option>
          <option value="leitor">Leitor</option>
        </select>
        <select style={styles.input} value={filtros.status} onChange={e => setFiltros({ ...filtros, status: e.target.value })}>
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
        <button style={styles.btnSecondary} onClick={carregar}>Buscar</button>
      </div>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.thead}>
            {['Nome', 'Email', 'CPF/RA', 'Telefone', 'Tipo', 'Status', 'Ações'].map((h, i) => <th key={i} style={styles.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {lista.map(u => (
              <tr key={u.id} style={styles.tr}>
                <td style={styles.td}><b>{u.nome}</b></td>
                <td style={styles.td}>{u.email}</td>
                <td style={styles.td}>{u.cpf_ra}</td>
                <td style={styles.td}>{u.telefone}</td>
                <td style={styles.td}>
                  <span style={{ background: tipoCores[u.tipo], color: tipoCoresTexto[u.tipo], padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
                    {u.tipo}
                  </span>
                </td>
                <td style={styles.td}>
                  <span style={{ background: u.status === 'ativo' ? '#c6f6d5' : '#fed7d7', color: u.status === 'ativo' ? '#276749' : '#9b2c2c', padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
                    {u.status}
                  </span>
                </td>
                <td style={styles.td}>
                  <button style={styles.btnEdit} onClick={() => abrirEditar(u)}>Editar</button>
                  {isAdmin() && <button style={styles.btnDel} onClick={() => excluir(u.id)}>Excluir</button>}
                </td>
              </tr>
            ))}
            {lista.length === 0 && <tr><td colSpan={7} style={{ ...styles.td, textAlign: 'center', color: '#718096' }}>Nenhum usuário encontrado.</td></tr>}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '20px', marginBottom: '20px' }}>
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

      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 20px' }}>{editId ? 'Editar Usuário' : 'Novo Usuário'}</h3>
            <form onSubmit={salvar}>
              {[
                ['Nome *', 'nome', 'text', true],
                ['Email *', 'email', 'email', true],
                [`Senha${editId ? ' (deixe em branco para manter)' : ' *'}`, 'senha', 'password', !editId],
                ['CPF / RA', 'cpf_ra', 'text', false],
                ['Telefone', 'telefone', 'text', false],
                ['Endereço', 'endereco', 'text', false],
              ].map(([label, field, type, req]) => (
                <div key={field} style={styles.group}>
                  <label style={styles.label}>{label}</label>
                  <input style={styles.inputFull} type={type} required={req}
                    value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}
              {isAdmin() && (
                <div style={styles.group}>
                  <label style={styles.label}>Tipo de Acesso</label>
                  <select style={styles.inputFull} value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
                    <option value="leitor">Leitor</option>
                    <option value="bibliotecario">Bibliotecário</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>
              )}

              {/* Admin e Bibliotecário vêem e editam o STATUS */}
              {canEdit() && (
                <div style={styles.group}>
                  <label style={styles.label}>Status do Usuário</label>
                  <select style={styles.inputFull} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo (Bloqueado)</option>
                  </select>
                </div>
              )}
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
  input: { padding: '8px 12px', border: '1px solid #f0e2e2', borderRadius: 7, fontSize: 14 },
  inputFull: { width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 7, fontSize: 14, boxSizing: 'border-box' },
  btnPrimary: { background: '#4299e1', color: '#fff', border: 'none', borderRadius: 7, padding: '9px 18px', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  btnSecondary: { background: '#edf2f7', color: '#4a5568', border: 'none', borderRadius: 7, padding: '9px 18px', cursor: 'pointer', fontSize: 14 },
  btnEdit: { background: '#ebf8ff', color: '#2b6cb0', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', marginRight: 6, fontSize: 13 },
  btnDel: { background: '#fff5f5', color: '#c53030', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 13 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#fff', borderRadius: 12, padding: 32, width: 480, maxHeight: '90vh', overflowY: 'auto' },
  group: { marginBottom: 14 },
  label: { display: 'block', marginBottom: 5, fontWeight: 600, color: '#4a5568', fontSize: 13 },
  erro: { color: '#e53e3e', fontSize: 13 },
};
