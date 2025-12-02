const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');

// POST /api/auth/register - Registrar novo usuário
router.post('/register', UserController.register);

// POST /api/auth/login - Login do usuário
router.post('/login', UserController.login);

// GET /api/auth/profile/:id - Buscar perfil do usuário
router.get('/profile/:id', UserController.getProfile);

// PUT /api/auth/profile/:id - Atualizar perfil do usuário
router.put('/profile/:id', UserController.updateProfile);

module.exports = router;

