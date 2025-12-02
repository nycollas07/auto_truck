const Product = require('../models/Product');

const ProductController = {
  // GET /products - Listar todos os produtos
  async getAll(req, res) {
    try {
      const products = await Product.findAll({
        order: [['createdAt', 'DESC']]
      });
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar produtos', message: error.message });
    }
  },

  // GET /products/:id - Buscar produto por ID
  async getById(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id);

      if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar produto', message: error.message });
    }
  },

  // POST /products - Criar novo produto
  async create(req, res) {
    try {
      const { name, price, description, image, category } = req.body;
      
      console.log('Dados recebidos:', { name, price, description, image, category });
      
      const product = await Product.create({
        name: name.trim(),
        price: parseFloat(price),
        description: description.trim(),
        image: image.trim(),
        category: category || 'outros'
      });

      console.log('Produto criado com sucesso:', product.id);
      res.status(201).json(product);
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      res.status(500).json({ 
        error: 'Erro ao criar produto', 
        message: error.message,
        details: error.errors ? error.errors.map(e => e.message) : undefined
      });
    }
  },

  // PUT /products/:id - Editar produto
  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, price, description, image, category } = req.body;

      const product = await Product.findByPk(id);

      if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      await product.update({
        name: name || product.name,
        price: price !== undefined ? price : product.price,
        description: description || product.description,
        image: image || product.image,
        category: category || product.category
      });

      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao atualizar produto', message: error.message });
    }
  },

  // DELETE /products/:id - Deletar produto
  async delete(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id);

      if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      // Verificar se o produto está sendo usado em algum pedido
      const { OrderItem } = require('../models');
      const itemsUsingProduct = await OrderItem.findAll({
        where: { productId: id }
      });

      if (itemsUsingProduct.length > 0) {
        return res.status(400).json({ 
          error: 'Não é possível deletar este produto pois ele está sendo usado em pedidos',
          ordersCount: itemsUsingProduct.length
        });
      }

      await product.destroy();
      res.json({ message: 'Produto deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      res.status(500).json({ error: 'Erro ao deletar produto', message: error.message });
    }
  }
};

module.exports = ProductController;

