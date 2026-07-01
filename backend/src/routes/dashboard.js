const express = require('express');
const router = express.Router();
const dashboardCtrl = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/auth');

// Rota protegida do Dashboard (o caminho completo ficará /dashboard/stats)
router.get('/stats', authMiddleware, dashboardCtrl.obterDadosDashboard);

module.exports = router;