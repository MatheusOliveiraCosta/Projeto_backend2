const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { Usuario } = require('../models');

const listar = async (req, res) => {
  try {
    
    const { tipo, status, nome, cpf_ra, page } = req.query; 
    const where = {};
    
    if (tipo) where.tipo = tipo;
    if (status) where.status = status;
    if (nome) where.nome = { [Op.like]: `%${nome}%` };
    if (cpf_ra) where.cpf_ra = { [Op.like]: `%${cpf_ra}%` };

    if (req.usuario.tipo === 'bibliotecario') {
      if (!tipo) {
        // Se a busca for "Todos os perfis", traz todo mundo MENOS o administrador
        where.tipo = { [Op.ne]: 'administrador' }; 
      } else if (tipo === 'administrador') {
        // Se tentarem burlar pela URL, força a pesquisa a não achar nada
        where.tipo = 'bloqueado'; 
      }
    }

    // --- LÓGICA DE PAGINAÇÃO ---
    const paginaAtual = parseInt(page) || 1;

    const limitePorPagina = req.query.limit ? parseInt(req.query.limit) : 5;

    const offset = (paginaAtual - 1) * limitePorPagina;

    
    const { count, rows: usuarios } = await Usuario.findAndCountAll({
      where,
      limit: limitePorPagina,
      offset: offset,
      attributes: { exclude: ['senha'] },
      order: [['nome', 'ASC']],
    });

    
    return res.json({
      totalItems: count,
      totalPages: Math.ceil(count / limitePorPagina),
      currentPage: paginaAtual,
      usuarios: usuarios // A lista de usuários agora vai aqui dentro
    });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const buscarPorId = async (req, res) => {
  try {
    // Leitor só pode ver o próprio cadastro
    if (req.usuario.tipo === 'leitor' && req.usuario.id !== Number(req.params.id)) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    const usuario = await Usuario.findByPk(req.params.id, {
      attributes: { exclude: ['senha'] },
    });
    if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    return res.json(usuario);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const criar = async (req, res) => {
  try {
    const { nome, email, senha, tipo, cpf_ra, telefone, endereco } = req.body;
    if (!nome || !email || !senha) return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios.' });

    // Bibliotecário só pode cadastrar leitores
    if (req.usuario.tipo === 'bibliotecario' && tipo && tipo !== 'leitor') {
      return res.status(403).json({ erro: 'Bibliotecário só pode cadastrar leitores.' });
    }

    const existe = await Usuario.findOne({ where: { email } });
    if (existe) return res.status(409).json({ erro: 'Email já cadastrado.' });

    const hash = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({ nome, email, senha: hash, tipo, cpf_ra, telefone, endereco });

    const { senha: _, ...dados } = usuario.toJSON();
    return res.status(201).json(dados);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const atualizar = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });

    // Leitor só pode editar a si mesmo
    if (req.usuario.tipo === 'leitor' && req.usuario.id !== usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    // Bibliotecário só pode editar leitores e o próprio cadastro
    if (req.usuario.tipo === 'bibliotecario' && usuario.tipo !== 'leitor' && req.usuario.id !== usuario.id) {
      return res.status(403).json({ erro: 'Bibliotecário só pode editar leitores e o próprio cadastro.' });
    }

    const { nome, email, senha, tipo, cpf_ra, telefone, endereco, status } = req.body;
    const dados = { nome, email, cpf_ra, telefone, endereco };

    // Só admin pode alterar tipo
    if (req.usuario.tipo === 'administrador') {
      if (tipo) dados.tipo = tipo;
    }

    //Admin e Bibliotecário podem alterar o STATUS (Suspender/Ativar leitor)
    if (req.usuario.tipo === 'administrador' || req.usuario.tipo === 'bibliotecario') {
      if (status) dados.status = status;
    }

    if (senha) dados.senha = await bcrypt.hash(senha, 10);

    await usuario.update(dados);
    const { senha: _, ...resultado } = usuario.toJSON();
    return res.json(resultado);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const excluir = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    await usuario.destroy();
    return res.json({ mensagem: 'Usuário excluído com sucesso.' });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
