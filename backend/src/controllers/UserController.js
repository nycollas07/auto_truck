const { User } = require('../models');
const { Op } = require('sequelize');

const UserController = {
  // POST /api/auth/register - Registrar novo usuário
  async register(req, res) {
    try {
      const { name, email, phone, password } = req.body;

      // Validações básicas
      if (!name || !email || !phone || !password) {
        return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
      }

      if (password.length < 4) {
        return res.status(400).json({ error: 'A senha deve ter pelo menos 4 caracteres' });
      }

      // Verificar se o email já existe
      const existingUser = await User.findOne({ 
        where: { email: email.trim().toLowerCase() } 
      });
      if (existingUser) {
        return res.status(400).json({ error: 'Este email já está cadastrado' });
      }

      // Criar usuário (em produção, a senha deve ser hasheada)
      const user = await User.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password: password // Em produção, usar bcrypt para hash
      });

      // Retornar dados do usuário sem a senha
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };

      res.status(201).json({ 
        message: 'Usuário cadastrado com sucesso',
        user: userData
      });
    } catch (error) {
      console.error('Erro ao registrar usuário:', error);
      res.status(500).json({ error: 'Erro ao registrar usuário', message: error.message });
    }
  },

  // POST /api/auth/login - Login do usuário
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
      }

      // Buscar usuário por email
      const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });

      if (!user) {
        return res.status(401).json({ error: 'Email ou senha incorretos' });
      }

      // Verificar senha (em produção, usar bcrypt.compare)
      if (user.password !== password) {
        return res.status(401).json({ error: 'Email ou senha incorretos' });
      }

      // Retornar dados do usuário sem a senha
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };

      res.json({ 
        message: 'Login realizado com sucesso',
        user: userData
      });
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      res.status(500).json({ error: 'Erro ao fazer login', message: error.message });
    }
  },

  // GET /api/auth/profile/:id - Buscar perfil do usuário
  async getProfile(req, res) {
    try {
      const { id } = req.params;
      const userId = parseInt(String(id).trim(), 10);

      if (Number.isNaN(userId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      const user = await User.findByPk(userId);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Retornar dados do usuário sem a senha
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };

      res.json(userData);
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      res.status(500).json({ error: 'Erro ao buscar perfil', message: error.message });
    }
  },

  // PUT /api/auth/profile/:id - Atualizar perfil do usuário
  async updateProfile(req, res) {
    try {
      const { id } = req.params;
      const userId = parseInt(String(id).trim(), 10);
      const { name, email, phone, password } = req.body;

      if (Number.isNaN(userId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      const user = await User.findByPk(userId);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Atualizar campos fornecidos
      if (name) {
        user.name = name.trim();
      }
      if (email) {
        // Verificar se o email já está em uso por outro usuário
        const existingUser = await User.findOne({ 
          where: { 
            email: email.trim().toLowerCase(),
            id: { [Op.ne]: userId }
          } 
        });
        if (existingUser) {
          return res.status(400).json({ error: 'Este email já está em uso' });
        }
        user.email = email.trim().toLowerCase();
      }
      if (phone) {
        user.phone = phone.trim();
      }
      if (password) {
        if (password.length < 4) {
          return res.status(400).json({ error: 'A senha deve ter pelo menos 4 caracteres' });
        }
        user.password = password; // Em produção, usar bcrypt para hash
      }

      await user.save();

      // Retornar dados atualizados sem a senha
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };

      res.json({ 
        message: 'Perfil atualizado com sucesso',
        user: userData
      });
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      res.status(500).json({ error: 'Erro ao atualizar perfil', message: error.message });
    }
  }
};

module.exports = UserController;

