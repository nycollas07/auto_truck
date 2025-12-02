const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const productRoutes = require('./src/routes/productRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');
const authRoutes = require('./src/routes/authRoutes');
const db = require('./src/config/database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Auto Truck API',
    endpoints: {
      products: '/api/products',
      orders: '/api/orders',
      upload: '/api/upload',
      auth: '/api/auth',
      health: '/api/health'
    }
  });
});

// Middleware de tratamento de erros (deve vir depois de todas as rotas)
app.use((err, req, res, next) => {
  console.error('Erro no servidor:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Middleware para rotas não encontradas (deve vir por último)
app.use((req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    path: req.path,
    method: req.method
  });
});

// Initialize database and start server
// Importar modelos para garantir relacionamentos
require('./src/models');

// Sincronizar banco de dados. Use force=true apenas se quiser recriar tabelas do zero.
// O alter=true estava criando tabelas temporárias (_backup) e gerando conflitos de unique.
db.sequelize.sync({ force: false, alter: true })
  .then(() => {
    console.log('Database connected and synced');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API endpoints:`);
      console.log(`  - GET  http://localhost:${PORT}/api/products`);
      console.log(`  - POST http://localhost:${PORT}/api/products`);
      console.log(`  - GET  http://localhost:${PORT}/api/orders`);
      console.log(`  - POST http://localhost:${PORT}/api/orders`);
      console.log(`  - POST http://localhost:${PORT}/api/upload`);
    });
  })
  .catch((error) => {
    console.error('Error connecting to database:', error);
    console.error('Detalhes do erro:', error.message);
  });

module.exports = app;

