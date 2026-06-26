const { Op } = require('sequelize');
const { Livro } = require('../models');

const listar = async (req, res) => {
  try {
    const { titulo, autor, categoria, isbn, disponivel } = req.query;
    const where = {};
    if (titulo) where.titulo = { [Op.like]: `%${titulo}%` };
    if (autor) where.autor = { [Op.like]: `%${autor}%` };
    if (categoria) where.categoria = { [Op.like]: `%${categoria}%` };
    if (isbn) where.isbn = isbn;
    if (disponivel === 'true') where.quantidade_disponivel = { [Op.gt]: 0 };
    if (disponivel === 'false') where.quantidade_disponivel = 0;

    const livros = await Livro.findAll({ where, order: [['titulo', 'ASC']] });
    return res.json(livros);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const buscarPorId = async (req, res) => {
  try {
    const livro = await Livro.findByPk(req.params.id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
    return res.json(livro);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const criar = async (req, res) => {
  try {
    const { titulo, autor, editora, ano_publicacao, categoria, isbn, quantidade_total } = req.body;
    if (!titulo || !autor) return res.status(400).json({ erro: 'Título e autor são obrigatórios.' });

    const qtd = quantidade_total || 1;
    const livro = await Livro.create({
      titulo, autor, editora, ano_publicacao, categoria, isbn,
      quantidade_total: qtd,
      quantidade_disponivel: qtd,
      status: 'disponivel',
    });
    return res.status(201).json(livro);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const atualizar = async (req, res) => {
  try {
    const livro = await Livro.findByPk(req.params.id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
    await livro.update(req.body);
    return res.json(livro);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const excluir = async (req, res) => {
  try {
    const livro = await Livro.findByPk(req.params.id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
    await livro.destroy();
    return res.json({ mensagem: 'Livro excluído com sucesso.' });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
