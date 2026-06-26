const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Usuario = sequelize.define('Usuario', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  senha: { type: DataTypes.STRING(255), allowNull: false },
  tipo: {
    type: DataTypes.ENUM('administrador', 'bibliotecario', 'leitor'),
    allowNull: false,
    defaultValue: 'leitor',
  },
  cpf_ra: { type: DataTypes.STRING(20), unique: true },
  telefone: { type: DataTypes.STRING(20) },
  endereco: { type: DataTypes.STRING(255) },
  status: {
    type: DataTypes.ENUM('ativo', 'inativo'),
    defaultValue: 'ativo',
  },
}, { tableName: 'usuarios' });

module.exports = Usuario;
