const { Op } = require('sequelize');
const { Livro } = require('../models');

const listar = async (req, res) => {
  try {
    // 1. Extraia o isbn do req.query
    const { titulo, autor, categoria, isbn, disponivel } = req.query; 
    const where = {};

    if (titulo) where.titulo = { [Op.like]: `%${titulo}%` };
    if (autor) where.autor = { [Op.like]: `%${autor}%` };
    if (categoria) where.categoria = { [Op.like]: `%${categoria}%` };
    
    // 2. Adicione a regra do ISBN (busca exata ou parcial)
    if (isbn) where.isbn = { [Op.like]: `%${isbn}%` };

    const livros = await Livro.findAll({ where });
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
    if (!livro) {
      return res.status(404).json({ erro: 'Livro não encontrado.' });
    }

    await livro.destroy();
    return res.json({ mensagem: 'Livro excluído com sucesso.' });
    
  } catch (err) {
    // Intercepta o erro de chave estrangeira (quando o livro tem histórico de empréstimo)
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ 
        erro: 'Não é possível excluir este livro pois ele possui um histórico de empréstimos associado.' 
      });
    }
    
    // Retorna outros erros genéricos
    return res.status(500).json({ erro: err.message });
  }
};

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
