const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Product = require('./Product');
const User = require('./User');

// Definir relacionamentos
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });

module.exports = {
  Order,
  OrderItem,
  Product,
  User
};

