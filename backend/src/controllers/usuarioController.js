const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { Usuario } = require('../models');

const listar = async (req, res) => {
  try {
    // 1. Adicionado o cpf_ra na desestruturação
    const { tipo, status, nome, cpf_ra } = req.query; 
    const where = {};
    
    if (tipo) where.tipo = tipo;
    if (status) where.status = status;
    if (nome) where.nome = { [Op.like]: `%${nome}%` };
    
    // 2. Adicionado o filtro para o CPF/RA com busca parcial (Op.like)
    if (cpf_ra) where.cpf_ra = { [Op.like]: `%${cpf_ra}%` };

    const usuarios = await Usuario.findAll({
      where,
      attributes: { exclude: ['senha'] },
      order: [['nome', 'ASC']],
    });
    return res.json(usuarios);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const buscarPorId = async (req, res) => {
  try {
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
