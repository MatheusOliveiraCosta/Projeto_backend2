const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Livro = sequelize.define('Livro', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  titulo: { type: DataTypes.STRING(200), allowNull: false },
  autor: { type: DataTypes.STRING(150), allowNull: false },
  editora: { type: DataTypes.STRING(100) },
  ano_publicacao: { type: DataTypes.INTEGER },
  categoria: { type: DataTypes.STRING(80) },
  isbn: { type: DataTypes.STRING(20), unique: true },
  quantidade_total: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  quantidade_disponivel: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  status: {
    type: DataTypes.ENUM('disponivel', 'indisponivel'),
    defaultValue: 'disponivel',
  },
}, { tableName: 'livros' });

module.exports = Livro;
