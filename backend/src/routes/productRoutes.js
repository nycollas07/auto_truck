const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/ProductController');
const { validateProduct, validateProductUpdate } = require('../validators/productValidator');

// Middleware de tratamento de erros
const handleError = (err, req, res, next) => {
  console.error('Erro na rota de produtos:', err);
  res.status(500).json({ 
    error: 'Erro interno do servidor', 
    message: err.message 
  });
};

// GET /api/products - Listar todos os produtos
router.get('/', ProductController.getAll);

// GET /api/products/:id - Buscar produto por ID
router.get('/:id', ProductController.getById);

// POST /api/products - Criar novo produto
router.post('/', validateProduct, ProductController.create);

// PUT /api/products/:id - Editar produto
router.put('/:id', validateProductUpdate, ProductController.update);

// DELETE /api/products/:id - Deletar produto
router.delete('/:id', ProductController.delete);

// Middleware de erro
router.use(handleError);

module.exports = router;

