const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/OrderController');

// Rotas sem parâmetros primeiro
// GET /api/orders - Listar todos os pedidos
router.get('/', OrderController.getAll);

// POST /api/orders - Criar novo pedido
router.post('/', OrderController.create);

// Rotas específicas com parâmetros (devem vir antes das genéricas)
// GET /api/orders/phone/:phone - Buscar pedidos por telefone
router.get('/phone/:phone', OrderController.getByPhone);

// PUT /api/orders/:id/status - Atualizar status do pedido
router.put('/:id/status', OrderController.updateStatus);

// DELETE /api/orders/:id - Deletar pedido
router.delete('/:id', OrderController.delete);

// GET /api/orders/:id - Buscar pedido por ID (deve ser a última rota genérica)
router.get('/:id', OrderController.getById);

module.exports = router;

