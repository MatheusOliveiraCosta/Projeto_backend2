const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Livro = require('./Livro');
const Emprestimo = require('./Emprestimo');

// Associações
Emprestimo.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'leitor' });
Emprestimo.belongsTo(Livro, { foreignKey: 'livro_id', as: 'livro' });
Usuario.hasMany(Emprestimo, { foreignKey: 'usuario_id', as: 'emprestimos' });
Livro.hasMany(Emprestimo, { foreignKey: 'livro_id', as: 'emprestimos' });

module.exports = { sequelize, Usuario, Livro, Emprestimo };
