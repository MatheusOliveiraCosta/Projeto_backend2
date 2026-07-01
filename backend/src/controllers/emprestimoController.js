const { Op } = require('sequelize');
const { Emprestimo, Livro, Usuario } = require('../models');

// Atualiza status de emprestimos atrasados automaticamente
const atualizarAtrasados = async () => {
  const hoje = new Date().toISOString().split('T')[0];
  await Emprestimo.update(
    { status: 'atrasado' },
    {
      where: {
        status: 'em_aberto',
        data_prevista_devolucao: { [Op.lt]: hoje },
      },
    }
  );
};

const listar = async (req, res) => {
  try {
    await atualizarAtrasados();
    
    const { status, usuario_id, data_emprestimo } = req.query;
    const where = {};
    
    // Preparamos o include do leitor separadamente para podermos injetar um 'where' nele se necessário
    const includeLeitor = { 
      model: Usuario, 
      as: 'leitor', 
      attributes: ['id', 'nome', 'email', 'cpf_ra'] 
    };

    // 1. Lógica do Filtro de Leitor (ID vs Nome)
    if (req.usuario.tipo === 'leitor') {
      where.usuario_id = req.usuario.id;
    } else if (usuario_id) {
      if (!isNaN(usuario_id)) {
        // Se o usuário digitou um NÚMERO (ex: 2), busca direto na tabela de Empréstimos
        where.usuario_id = usuario_id;
      } else {
        // Se o usuário digitou TEXTO (ex: "matheus"), busca dentro da tabela de Usuários vinculada
        includeLeitor.where = {
          nome: { [Op.like]: `%${usuario_id}%` }
        };
      }
    }

    // 2. Filtro de Status
    if (status) where.status = status;

    // 3. Filtro da Data Exata
    if (data_emprestimo) {
      where.data_emprestimo = data_emprestimo; 
    }

    const emprestimos = await Emprestimo.findAll({
      where,
      include: [
        includeLeitor, // Adicionamos o leitor (com ou sem filtro de nome embutido)
        { model: Livro, as: 'livro', attributes: ['id', 'titulo', 'autor', 'isbn'] },
      ],
      order: [['created_at', 'DESC']],
    });
    
    return res.json(emprestimos);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const buscarPorId = async (req, res) => {
  try {
    const emprestimo = await Emprestimo.findByPk(req.params.id, {
      include: [
        { model: Usuario, as: 'leitor', attributes: { exclude: ['senha'] } },
        { model: Livro, as: 'livro' },
      ],
    });
    if (!emprestimo) return res.status(404).json({ erro: 'Empréstimo não encontrado.' });

    // Leitor só vê o próprio
    if (req.usuario.tipo === 'leitor' && emprestimo.usuario_id !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }
    return res.json(emprestimo);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const criar = async (req, res) => {
  try {
    const { usuario_id, livro_id, data_prevista_devolucao } = req.body;
    if (!usuario_id || !livro_id || !data_prevista_devolucao) {
      return res.status(400).json({ erro: 'Leitor, livro e data prevista de devolução são obrigatórios.' });
    }

    const leitor = await Usuario.findByPk(usuario_id);
    if (!leitor) return res.status(404).json({ erro: 'Leitor não encontrado.' });
    if (leitor.status === 'inativo') return res.status(400).json({ erro: 'Leitor inativo não pode realizar empréstimos.' });

    const livro = await Livro.findByPk(livro_id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
    if (livro.quantidade_disponivel <= 0) return res.status(400).json({ erro: 'Livro indisponível no momento.' });

    const data_emprestimo = new Date().toISOString().split('T')[0];
    const emprestimo = await Emprestimo.create({
      usuario_id, livro_id, data_emprestimo, data_prevista_devolucao, status: 'em_aberto',
    });

    // Atualiza estoque
    await livro.update({
      quantidade_disponivel: livro.quantidade_disponivel - 1,
      status: livro.quantidade_disponivel - 1 === 0 ? 'indisponivel' : 'disponivel',
    });

    const result = await Emprestimo.findByPk(emprestimo.id, {
      include: [
        { model: Usuario, as: 'leitor', attributes: ['id', 'nome', 'email'] },
        { model: Livro, as: 'livro', attributes: ['id', 'titulo', 'autor'] },
      ],
    });
    return res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const registrarDevolucao = async (req, res) => {
  try {
    const emprestimo = await Emprestimo.findByPk(req.params.id, {
      include: [{ model: Livro, as: 'livro' }],
    });
    if (!emprestimo) return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    if (emprestimo.status === 'devolvido') return res.status(400).json({ erro: 'Livro já devolvido.' });

    const data_real_devolucao = new Date().toISOString().split('T')[0];
    await emprestimo.update({ status: 'devolvido', data_real_devolucao });

    // Restaura estoque
    const livro = emprestimo.livro;
    await livro.update({
      quantidade_disponivel: livro.quantidade_disponivel + 1,
      status: 'disponivel',
    });

    return res.json({ mensagem: 'Devolução registrada com sucesso.', emprestimo });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

const atrasados = async (req, res) => {
  try {
    await atualizarAtrasados();
    const lista = await Emprestimo.findAll({
      where: { status: 'atrasado' },
      include: [
        { model: Usuario, as: 'leitor', attributes: ['id', 'nome', 'email', 'telefone'] },
        { model: Livro, as: 'livro', attributes: ['id', 'titulo', 'autor'] },
      ],
      order: [['data_prevista_devolucao', 'ASC']],
    });
    return res.json(lista);
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

module.exports = { listar, buscarPorId, criar, registrarDevolucao, atrasados };
