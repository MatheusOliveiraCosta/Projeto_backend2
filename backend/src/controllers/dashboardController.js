const { Livro, Emprestimo } = require('../models');

const obterDadosDashboard = async (req, res) => {
  try {
    
    const totalLivros = await Livro.count();

    
    const maisEmprestadosRaw = await Emprestimo.findAll({
      attributes: [
        'livro_id',
        [Emprestimo.sequelize.fn('COUNT', Emprestimo.sequelize.col('livro_id')), 'qtd']
      ],
      group: ['livro_id', 'livro.id'],
      include: [{ model: Livro, as: 'livro', attributes: ['titulo'] }],
      order: [[Emprestimo.sequelize.literal('qtd'), 'DESC']],
      limit: 5 // Traz apenas o Top 5
    });

    
    const maisEmprestados = maisEmprestadosRaw.map(item => ({
      titulo: item.livro?.titulo || 'Livro Removido',
      quantidade: parseInt(item.get('qtd')) || 0
    }));

    return res.json({
      totalLivros,
      maisEmprestados
    });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
};

module.exports = { obterDadosDashboard };