const errorHandler = (err, req, res, next) => {
  console.error('Erro:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Arquivo muito grande. Máximo 5MB' });
    }
    return res.status(400).json({ error: 'Erro no upload: ' + err.message });
  }
  
  if (err) {
    return res.status(500).json({ error: err.message || 'Erro interno do servidor' });
  }
  
  next();
};

module.exports = errorHandler;

