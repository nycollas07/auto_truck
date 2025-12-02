const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = require('../middleware/upload');

// POST /api/upload - Upload de imagem
router.post('/', (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Erro no multer:', err);
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'Arquivo muito grande. Máximo 5MB' });
        }
        return res.status(400).json({ error: 'Erro no upload: ' + err.message });
      }
      return res.status(400).json({ error: err.message || 'Erro ao processar arquivo' });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Nenhuma imagem enviada' });
      }

      const imageUrl = `/uploads/${req.file.filename}`;
      console.log('Upload bem-sucedido:', imageUrl);
      res.json({ imageUrl, filename: req.file.filename });
    } catch (error) {
      console.error('Erro no upload:', error);
      res.status(500).json({ error: 'Erro ao fazer upload da imagem', message: error.message });
    }
  });
});

module.exports = router;

