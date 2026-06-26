const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/livroController');
const { authMiddleware, authorize } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Livros
 *   description: Gerenciamento do acervo de livros
 */

/**
 * @swagger
 * /livros:
 *   get:
 *     tags: [Livros]
 *     summary: Lista e filtra livros
 *     parameters:
 *       - in: query
 *         name: titulo
 *         schema:
 *           type: string
 *       - in: query
 *         name: autor
 *         schema:
 *           type: string
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: string
 *       - in: query
 *         name: isbn
 *         schema:
 *           type: string
 *       - in: query
 *         name: disponivel
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Lista de livros
 */
router.get('/', authMiddleware, ctrl.listar);

/**
 * @swagger
 * /livros/{id}:
 *   get:
 *     tags: [Livros]
 *     summary: Busca livro por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dados do livro
 *       404:
 *         description: Livro não encontrado
 */
router.get('/:id', authMiddleware, ctrl.buscarPorId);

/**
 * @swagger
 * /livros:
 *   post:
 *     tags: [Livros]
 *     summary: Cadastra novo livro
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titulo, autor]
 *             properties:
 *               titulo:
 *                 type: string
 *               autor:
 *                 type: string
 *               editora:
 *                 type: string
 *               ano_publicacao:
 *                 type: integer
 *               categoria:
 *                 type: string
 *               isbn:
 *                 type: string
 *               quantidade_total:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Livro cadastrado
 */
router.post('/', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.criar);

/**
 * @swagger
 * /livros/{id}:
 *   put:
 *     tags: [Livros]
 *     summary: Atualiza dados do livro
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
 *         description: Livro atualizado
 */
router.put('/:id', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.atualizar);

/**
 * @swagger
 * /livros/{id}:
 *   delete:
 *     tags: [Livros]
 *     summary: Exclui livro (administrador)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Livro excluído
 */
router.delete('/:id', authMiddleware, authorize('administrador'), ctrl.excluir);

module.exports = router;
