// ── Paleta Harry Potter ──────────────────────────────────────────────────────
export const C = {
  crimson:     '#740001',
  crimsonDk:   '#4a0001',
  crimsonLt:   '#9b1c1c',
  gold:        '#D4AF37',
  goldLt:      '#f0d060',
  goldDk:      '#a07820',
  midnight:    '#0d0d1a',
  navy:        '#1a1a2e',
  navyLt:      '#2a2a4e',
  parchment:   '#F5E6C8',
  parchmentDk: '#e8d4a8',
  cream:       '#FDF6E3',
  ink:         '#1a0a00',
  inkLt:       '#3d2b1f',
  silver:      '#c0c0c0',
  green:       '#1a3a1a',  // Sonserina
  greenLt:     '#2d6a2d',
};

// ── Tipografia ───────────────────────────────────────────────────────────────
export const F = {
  display: "'Cinzel', 'Palatino Linotype', Georgia, serif",
  body:    "'Lora', Georgia, 'Times New Roman', serif",
};

// ── Sombras ──────────────────────────────────────────────────────────────────
export const shadows = {
  card:   '0 4px 24px rgba(0,0,0,0.5), 0 1px 0 rgba(212,175,55,0.15) inset',
  modal:  '0 8px 48px rgba(0,0,0,0.8), 0 0 0 1px rgba(212,175,55,0.3)',
  glow:   '0 0 20px rgba(212,175,55,0.25)',
  inset:  'inset 0 1px 3px rgba(0,0,0,0.4)',
};

// ── Bordas decorativas ────────────────────────────────────────────────────────
export const borders = {
  gold:   `1px solid ${C.goldDk}`,
  goldBr: `1px solid rgba(212,175,55,0.3)`,
  parch:  `1px solid rgba(212,175,55,0.2)`,
};

// ── Estilos de badge por tipo de usuário (casas de Hogwarts) ─────────────────
export const houseBadge = {
  administrador: { bg: '#740001', color: '#f0d060', label: '⚡ Administrador', house: 'Grifinória' },
  bibliotecario: { bg: '#1a3a1a', color: '#afd0af', label: '🐍 Bibliotecário', house: 'Sonserina' },
  leitor:        { bg: '#1a1a5e', color: '#9090f0', label: '🦅 Leitor',         house: 'Corvinal' },
};

// ── Estilos base compartilhados ───────────────────────────────────────────────
export const base = {
  page: {
    padding: '28px 24px',
    minHeight: '100vh',
  },

  sectionTitle: {
    fontFamily: F.display,
    fontSize: 22,
    fontWeight: 700,
    color: C.gold,
    letterSpacing: '0.04em',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottom: `1px solid rgba(212,175,55,0.3)`,
  },

  // Card "pergaminho"
  card: {
    background: `linear-gradient(135deg, ${C.cream} 0%, ${C.parchment} 60%, ${C.parchmentDk} 100%)`,
    borderRadius: 8,
    border: borders.gold,
    boxShadow: shadows.card,
    color: C.ink,
  },

  // Card escuro (painéis de fundo)
  cardDark: {
    background: `linear-gradient(160deg, ${C.navyLt} 0%, ${C.navy} 100%)`,
    borderRadius: 8,
    border: borders.goldBr,
    boxShadow: shadows.card,
  },

  // Inputs
  input: {
    padding: '9px 13px',
    border: `1px solid ${C.goldDk}`,
    borderRadius: 6,
    fontSize: 14,
    fontFamily: F.body,
    background: C.cream,
    color: C.ink,
    outline: 'none',
  },
  inputFull: {
    width: '100%',
    padding: '9px 13px',
    border: `1px solid ${C.goldDk}`,
    borderRadius: 6,
    fontSize: 14,
    fontFamily: F.body,
    background: C.cream,
    color: C.ink,
    boxSizing: 'border-box',
    outline: 'none',
  },

  // Botões
  btnPrimary: {
    background: `linear-gradient(135deg, ${C.crimson} 0%, ${C.crimsonDk} 100%)`,
    color: C.gold,
    border: `1px solid ${C.goldDk}`,
    borderRadius: 6,
    padding: '9px 20px',
    cursor: 'pointer',
    fontFamily: F.display,
    fontWeight: 600,
    fontSize: 13,
    letterSpacing: '0.04em',
    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
    transition: 'all 0.2s',
  },
  btnSecondary: {
    background: 'rgba(212,175,55,0.1)',
    color: C.gold,
    border: `1px solid ${C.goldDk}`,
    borderRadius: 6,
    padding: '9px 18px',
    cursor: 'pointer',
    fontFamily: F.body,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  btnEdit: {
    background: 'rgba(212,175,55,0.15)',
    color: C.goldLt,
    border: `1px solid rgba(212,175,55,0.4)`,
    borderRadius: 5,
    padding: '4px 12px',
    cursor: 'pointer',
    marginRight: 6,
    fontSize: 12,
    fontFamily: F.body,
  },
  btnDel: {
    background: 'rgba(155,28,28,0.2)',
    color: '#ff8080',
    border: '1px solid rgba(155,28,28,0.4)',
    borderRadius: 5,
    padding: '4px 12px',
    cursor: 'pointer',
    fontSize: 12,
    fontFamily: F.body,
  },

  // Tabela
  tableWrap: {
    overflowX: 'auto',
    background: `linear-gradient(160deg, ${C.navyLt} 0%, ${C.navy} 100%)`,
    borderRadius: 10,
    border: borders.goldBr,
    boxShadow: shadows.card,
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: {
    background: `linear-gradient(90deg, ${C.crimsonDk} 0%, #3a0a0a 100%)`,
  },
  th: {
    padding: '13px 16px',
    textAlign: 'left',
    fontSize: 12,
    fontFamily: F.display,
    color: C.gold,
    fontWeight: 600,
    letterSpacing: '0.06em',
    borderBottom: `1px solid ${C.goldDk}`,
    textTransform: 'uppercase',
  },
  tr: { borderBottom: '1px solid rgba(212,175,55,0.1)' },
  td: {
    padding: '12px 16px',
    fontSize: 13,
    fontFamily: F.body,
    color: C.parchment,
  },

  // Modal
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.75)',
    backdropFilter: 'blur(3px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 100,
  },
  modal: {
    background: `linear-gradient(145deg, ${C.cream} 0%, ${C.parchment} 70%, ${C.parchmentDk} 100%)`,
    borderRadius: 10,
    padding: 36,
    width: 480,
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: shadows.modal,
    border: borders.gold,
    color: C.ink,
  },
  modalTitle: {
    margin: '0 0 22px',
    fontFamily: F.display,
    fontSize: 20,
    fontWeight: 700,
    color: C.crimson,
    borderBottom: `1px solid ${C.goldDk}`,
    paddingBottom: 10,
    letterSpacing: '0.03em',
  },

  // Form group
  group: { marginBottom: 16 },
  label: {
    display: 'block',
    marginBottom: 6,
    fontFamily: F.display,
    fontWeight: 600,
    color: C.inkLt,
    fontSize: 12,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },

  // Erro
  erro: { color: C.crimsonLt, fontSize: 13, fontFamily: F.body, marginBottom: 8 },

  // Filtros bar
  filtros: {
    display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap',
    padding: '14px 18px',
    background: 'rgba(212,175,55,0.06)',
    border: borders.goldBr,
    borderRadius: 8,
  },

  // Header
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22,
  },

  // Paginação
  paginacao: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    gap: 16, padding: '16px 0',
    fontFamily: F.display, fontSize: 13, color: C.gold,
  },
};
