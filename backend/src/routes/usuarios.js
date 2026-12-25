const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/usuarioController');
const { authMiddleware, authorize } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Usuários
 *   description: Gerenciamento de usuários do sistema
 */

/**
 * @swagger
 * /usuarios:
 *   get:
 *     tags: [Usuários]
 *     summary: Lista todos os usuários
 *     parameters:
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *           enum: [administrador, bibliotecario, leitor]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ativo, inativo]
 *       - in: query
 *         name: nome
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de usuários
 */
router.get('/', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.listar);

/**
 * @swagger
 * /usuarios/{id}:
 *   get:
 *     tags: [Usuários]
 *     summary: Busca usuário por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dados do usuário
 *       403:
 *         description: Leitor tentando ver o cadastro de outra pessoa
 *       404:
 *         description: Usuário não encontrado
 */
router.get('/:id', authMiddleware, ctrl.buscarPorId);

/**
 * @swagger
 * /usuarios:
 *   post:
 *     tags: [Usuários]
 *     summary: Cria novo usuário
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome:
 *                 type: string
 *               email:
 *                 type: string
 *               senha:
 *                 type: string
 *               tipo:
 *                 type: string
 *                 enum: [administrador, bibliotecario, leitor]
 *               cpf_ra:
 *                 type: string
 *               telefone:
 *                 type: string
 *               endereco:
 *                 type: string
 *     responses:
 *       201:
 *         description: Usuário criado
 *       403:
 *         description: Bibliotecário tentando cadastrar um perfil que não é leitor
 *       409:
 *         description: Email já cadastrado
 */
router.post('/', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.criar);

/**
 * @swagger
 * /usuarios/{id}:
 *   put:
 *     tags: [Usuários]
 *     summary: Atualiza usuário
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Usuário atualizado
 *       403:
 *         description: Sem permissão para editar esse cadastro
 */
router.put('/:id', authMiddleware, ctrl.atualizar);

/**
 * @swagger
 * /usuarios/{id}:
 *   delete:
 *     tags: [Usuários]
 *     summary: Exclui usuário (apenas administrador)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Usuário excluído
 */
router.delete('/:id', authMiddleware, authorize('administrador'), ctrl.excluir);

module.exports = router;
