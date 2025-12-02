const { Order, OrderItem, Product } = require('../models');

const STATUS_MESSAGES = {
  em_andamento: 'Seu pedido está em preparação. Aguarde novidades em breve.',
  pronto: 'Seu pedido está finalizando a preparação.',
  saiu_para_entrega: 'Seu pedido saiu para entrega.',
  entregue: 'Seu pedido foi entregue. Obrigado!',
  cancelado: 'Seu pedido foi cancelado pelo estabelecimento. Entre em contato para mais detalhes.'
};

const attachStatusMessage = (order) => {
  if (!order) return;
  order.dataValues.customerMessage = STATUS_MESSAGES[order.status] || '';
};

const OrderController = {
  // GET /orders - Listar todos os pedidos
  async getAll(req, res) {
    try {
      const orders = await Order.findAll({
        include: [{
          model: OrderItem,
          as: 'items'
        }],
        order: [['createdAt', 'DESC']]
      });
      
      // Buscar produtos para cada item
      for (const order of orders) {
        if (order.items) {
          for (const item of order.items) {
            const product = await Product.findByPk(item.productId);
            item.dataValues.product = product;
          }
        }
      }
      
      orders.forEach(attachStatusMessage);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar pedidos', message: error.message });
    }
  },

  // GET /orders/phone/:phone - Buscar pedidos por telefone
  async getByPhone(req, res) {
    try {
      const { phone } = req.params;
      const orders = await Order.findAll({
        where: { customerPhone: phone },
        include: [{
          model: OrderItem,
          as: 'items'
        }],
        order: [['createdAt', 'DESC']]
      });

      // Buscar produtos para cada item
      for (const order of orders) {
        if (order.items) {
          for (const item of order.items) {
            const product = await Product.findByPk(item.productId);
            item.dataValues.product = product;
          }
        }
      }

      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar pedidos', message: error.message });
    }
  },

  // GET /orders/:id - Buscar pedido por ID
  async getById(req, res) {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id, {
        include: [{
          model: OrderItem,
          as: 'items'
        }]
      });

      if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
      }

      // Buscar produtos para cada item
      if (order.items) {
        for (const item of order.items) {
          const product = await Product.findByPk(item.productId);
          item.dataValues.product = product;
        }
      }

      attachStatusMessage(order);
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar pedido', message: error.message });
    }
  },

  // POST /orders - Criar novo pedido
  async create(req, res) {
    try {
      const { customerName, customerPhone, address, paymentMethod, items } = req.body;

      // Validações
      if (!customerName || !customerPhone || !address || !paymentMethod) {
        return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
      }

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'O pedido deve conter pelo menos um item' });
      }

      // Calcular total
      let total = 0;
      for (const item of items) {
        if (!item.productId || !item.quantity) {
          return res.status(400).json({ error: 'Cada item deve ter productId e quantity' });
        }
        const product = await Product.findByPk(item.productId);
        if (!product) {
          return res.status(404).json({ error: `Produto ${item.productId} não encontrado` });
        }
        total += parseFloat(product.price) * item.quantity;
      }

      // Criar pedido
      const order = await Order.create({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        address: address.trim(),
        paymentMethod,
        total,
        status: 'em_andamento'
      });

      // Criar itens do pedido
      for (const item of items) {
        const product = await Product.findByPk(item.productId);
        await OrderItem.create({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: product.price
        });
      }

      // Buscar pedido completo
      const orderWithItems = await Order.findByPk(order.id, {
        include: [{
          model: OrderItem,
          as: 'items'
        }]
      });

      // Buscar produtos para cada item
      if (orderWithItems.items) {
        for (const item of orderWithItems.items) {
          const product = await Product.findByPk(item.productId);
          item.dataValues.product = product;
        }
      }

      attachStatusMessage(orderWithItems);
      res.status(201).json(orderWithItems);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao criar pedido', message: error.message });
    }
  },

  // PUT /orders/:id/status - Atualizar status do pedido
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      let { status } = req.body;

      // Limpar o status (remover espaços)
      if (status) {
        status = String(status).trim();
      }

      console.log('Atualizando status do pedido:', id, 'para:', status, '(tipo:', typeof status, ')');
      console.log('Body completo:', JSON.stringify(req.body));

      if (!status) {
        return res.status(400).json({ error: 'Status é obrigatório' });
      }

      const validStatuses = ['em_andamento', 'pronto', 'saiu_para_entrega', 'entregue', 'cancelado'];
      if (!validStatuses.includes(status)) {
        console.error('Status inválido recebido:', status, 'Status válidos:', validStatuses);
        return res.status(400).json({ 
          error: 'Status inválido',
          received: status,
          validStatuses: validStatuses 
        });
      }

      const order = await Order.findByPk(id);
      if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
      }

      await order.update({ status });

      const orderWithItems = await Order.findByPk(id, {
        include: [{
          model: OrderItem,
          as: 'items'
        }]
      });

      // Buscar produtos para cada item
      if (orderWithItems.items) {
        for (const item of orderWithItems.items) {
          const product = await Product.findByPk(item.productId);
          item.dataValues.product = product;
        }
      }

      attachStatusMessage(orderWithItems);
      res.json(orderWithItems);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao atualizar status', message: error.message });
    }
  },

  // DELETE /orders/:id - Deletar pedido
  async delete(req, res) {
    try {
      const { id } = req.params;
      const orderId = parseInt(String(id).trim(), 10);

      if (Number.isNaN(orderId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      const order = await Order.findByPk(orderId);

      if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
      }

      // Deletar itens do pedido primeiro
      await OrderItem.destroy({ where: { orderId } });

      // Deletar pedido
      await order.destroy();
      res.json({ message: 'Pedido deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar pedido:', error);
      res.status(500).json({ error: 'Erro ao deletar pedido', message: error.message });
    }
  }
};

module.exports = OrderController;

