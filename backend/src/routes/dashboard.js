const express = require('express');
const router = express.Router();
const dashboardCtrl = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/auth');


router.get('/stats', authMiddleware, dashboardCtrl.obterDadosDashboard);

module.exports = router;