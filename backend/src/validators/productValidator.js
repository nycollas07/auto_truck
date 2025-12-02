const validateProduct = (req, res, next) => {
  const { name, price, description, image } = req.body;
  const errors = [];

  // Validate name - somente letras
  if (!name || typeof name !== 'string') {
    errors.push('Nome é obrigatório');
  } else if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(name.trim())) {
    errors.push('Nome deve conter apenas letras');
  }

  // Validate price - somente números
  if (price === undefined || price === null || price === '') {
    errors.push('Preço é obrigatório');
  } else {
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || !/^\d+(\.\d{1,2})?$/.test(price.toString())) {
      errors.push('Preço deve ser um número válido');
    } else if (priceNum <= 0) {
      errors.push('Preço deve ser maior que zero');
    }
  }

  // Validate description - mínimo 10 caracteres
  if (!description || typeof description !== 'string') {
    errors.push('Descrição é obrigatória');
  } else if (description.trim().length < 10) {
    errors.push('Descrição deve ter no mínimo 10 caracteres');
  }

  // Validate image - pode ser URL ou caminho de arquivo
  if (!image || typeof image !== 'string') {
    errors.push('Imagem é obrigatória');
  }

  // Validate category
  const validCategories = ['hamburguer', 'hot-dog', 'bebidas', 'acompanhamentos', 'combos', 'outros'];
  if (req.body.category && !validCategories.includes(req.body.category)) {
    errors.push('Categoria inválida');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // Normalize data
  req.body.name = name.trim();
  req.body.price = parseFloat(price);
  req.body.description = description.trim();
  req.body.image = image.trim();
  req.body.category = req.body.category || 'outros';

  next();
};

const validateProductUpdate = (req, res, next) => {
  const { name, price, description, image } = req.body;
  const errors = [];

  // Validate name if provided
  if (name !== undefined) {
    if (typeof name !== 'string') {
      errors.push('Nome deve ser uma string');
    } else if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(name.trim())) {
      errors.push('Nome deve conter apenas letras');
    } else {
      req.body.name = name.trim();
    }
  }

  // Validate price if provided
  if (price !== undefined) {
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || !/^\d+(\.\d{1,2})?$/.test(price.toString())) {
      errors.push('Preço deve ser um número válido');
    } else if (priceNum <= 0) {
      errors.push('Preço deve ser maior que zero');
    } else {
      req.body.price = priceNum;
    }
  }

  // Validate description if provided
  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Descrição deve ser uma string');
    } else if (description.trim().length < 10) {
      errors.push('Descrição deve ter no mínimo 10 caracteres');
    } else {
      req.body.description = description.trim();
    }
  }

  // Validate image if provided
  if (image !== undefined) {
    if (typeof image !== 'string') {
      errors.push('Imagem deve ser uma string');
    } else {
      req.body.image = image.trim();
    }
  }

  // Validate category if provided
  const validCategories = ['hamburguer', 'hot-dog', 'bebidas', 'acompanhamentos', 'combos', 'outros'];
  if (req.body.category !== undefined && !validCategories.includes(req.body.category)) {
    errors.push('Categoria inválida');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

module.exports = {
  validateProduct,
  validateProductUpdate
};

