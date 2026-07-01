const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/emprestimoController');
const { authMiddleware, authorize } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Empréstimos
 *   description: Gerenciamento de empréstimos e devoluções
 */

/**
 * @swagger
 * /emprestimos:
 *   get:
 *     tags: [Empréstimos]
 *     summary: Lista empréstimos (leitor vê apenas os próprios)
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [em_aberto, devolvido, atrasado]
 *       - in: query
 *         name: usuario_id
 *         description: ID numérico ou Nome parcial do leitor
 *         schema:
 *           type: string
 *       - in: query
 *         name: data_emprestimo
 *         description: Data exata em que o empréstimo foi realizado
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Lista de empréstimos
 */
router.get('/', authMiddleware, ctrl.listar);

/**
 * @swagger
 * /emprestimos/atrasados:
 *   get:
 *     tags: [Empréstimos]
 *     summary: Lista empréstimos atrasados
 *     responses:
 *       200:
 *         description: Lista de empréstimos em atraso
 */
router.get('/atrasados', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.atrasados);

/**
 * @swagger
 * /emprestimos/{id}:
 *   get:
 *     tags: [Empréstimos]
 *     summary: Busca empréstimo por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dados do empréstimo
 */
router.get('/:id', authMiddleware, ctrl.buscarPorId);

/**
 * @swagger
 * /emprestimos:
 *   post:
 *     tags: [Empréstimos]
 *     summary: Registra novo empréstimo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [usuario_id, livro_id, data_prevista_devolucao]
 *             properties:
 *               usuario_id:
 *                 type: integer
 *               livro_id:
 *                 type: integer
 *               data_prevista_devolucao:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Empréstimo registrado
 *       400:
 *         description: Livro indisponível ou leitor inativo
 */
router.post('/', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.criar);

/**
 * @swagger
 * /emprestimos/{id}/devolver:
 *   patch:
 *     tags: [Empréstimos]
 *     summary: Registra devolução de um empréstimo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Devolução registrada
 */
router.patch('/:id/devolver', authMiddleware, authorize('administrador', 'bibliotecario'), ctrl.registrarDevolucao);

module.exports = router;
