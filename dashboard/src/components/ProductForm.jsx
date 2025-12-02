import { useState, useEffect } from 'react'
import './ProductForm.css'

const API_URL = 'http://localhost:3000/api/products'
const UPLOAD_URL = 'http://localhost:3000/api/upload'

const CATEGORIES = [
  { value: 'hamburguer', label: 'Hambúrguer' },
  { value: 'hot-dog', label: 'Hot Dog' },
  { value: 'bebidas', label: 'Bebidas' },
  { value: 'acompanhamentos', label: 'Acompanhamentos' },
  { value: 'combos', label: 'Combos' },
  { value: 'outros', label: 'Outros' }
]

function ProductForm({ product, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    image: '',
    category: 'outros'
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        price: product.price || '',
        description: product.description || '',
        image: product.image || '',
        category: product.category || 'outros'
      })
      setImagePreview(product.image || '')
    }
  }, [product])

  const validateField = (name, value) => {
    const fieldErrors = []

    switch (name) {
      case 'name':
        if (!value || typeof value !== 'string') {
          fieldErrors.push('Nome é obrigatório')
        } else if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(value.trim())) {
          fieldErrors.push('Nome deve conter apenas letras')
        }
        break

      case 'price':
        if (value === undefined || value === null || value === '') {
          fieldErrors.push('Preço é obrigatório')
        } else {
          const priceNum = parseFloat(value)
          if (isNaN(priceNum) || !/^\d+(\.\d{1,2})?$/.test(value.toString())) {
            fieldErrors.push('Preço deve ser um número válido')
          } else if (priceNum <= 0) {
            fieldErrors.push('Preço deve ser maior que zero')
          }
        }
        break

      case 'description':
        if (!value || typeof value !== 'string') {
          fieldErrors.push('Descrição é obrigatória')
        } else if (value.trim().length < 10) {
          fieldErrors.push('Descrição deve ter no mínimo 10 caracteres')
        }
        break

      case 'image':
        if (!value || typeof value !== 'string') {
          fieldErrors.push('Imagem é obrigatória')
        }
        break

      default:
        break
    }

    return fieldErrors
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    // Validar em tempo real
    const fieldErrors = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: fieldErrors }))
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validar tipo de arquivo
    if (!file.type.match('image.*')) {
      alert('Por favor, selecione uma imagem')
      return
    }

    // Validar tamanho (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 5MB')
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await fetch(UPLOAD_URL, {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        const imageUrl = `http://localhost:3000${data.imageUrl}`
        setFormData(prev => ({ ...prev, image: imageUrl }))
        setImagePreview(imageUrl)
        setErrors(prev => ({ ...prev, image: [] }))
      } else {
        let errorMessage = 'Erro desconhecido'
        try {
          const error = await response.json()
          errorMessage = error.error || error.message || errorMessage
        } catch (e) {
          const text = await response.text()
          console.error('Resposta do servidor (não JSON):', text)
          errorMessage = 'Erro ao processar resposta do servidor'
        }
        alert('Erro ao fazer upload: ' + errorMessage)
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      alert('Erro ao fazer upload da imagem. Verifique se o servidor está rodando e tente novamente.')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Validar todos os campos
    const allErrors = {}
    Object.keys(formData).forEach(key => {
      const fieldErrors = validateField(key, formData[key])
      if (fieldErrors.length > 0) {
        allErrors[key] = fieldErrors
      }
    })

    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      setLoading(false)
      return
    }

    try {
      const url = product ? `${API_URL}/${product.id}` : API_URL
      const method = product ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          price: parseFloat(formData.price),
          description: formData.description.trim(),
          image: formData.image.trim(),
          category: formData.category
        })
      })

      if (response.ok) {
        onSubmit()
      } else {
        let errorMessage = 'Erro desconhecido'
        try {
          const error = await response.json()
          console.error('Erro do servidor:', error)
          if (error.errors && Array.isArray(error.errors)) {
            errorMessage = error.errors.join(', ')
          } else if (error.error) {
            errorMessage = error.error
            if (error.message) {
              errorMessage += ': ' + error.message
            }
            if (error.details) {
              errorMessage += ' - ' + error.details.join(', ')
            }
          } else {
            errorMessage = JSON.stringify(error)
          }
        } catch (e) {
          const text = await response.text()
          console.error('Resposta não JSON:', text)
          errorMessage = 'Erro ao processar resposta do servidor'
        }
        alert('Erro ao salvar produto: ' + errorMessage)
      }
    } catch (error) {
      console.error('Erro ao salvar produto:', error)
      alert('Erro ao salvar produto: ' + (error.message || 'Erro de conexão'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Editar Produto' : 'Criar Produto'}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-group">
            <label htmlFor="name">Nome *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ex: X-Bacon"
            />
            {errors.name && (
              <div className="error-message">{errors.name[0]}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category">Categoria *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              {CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="price">Preço *</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              placeholder="Ex: 15.90"
            />
            {errors.price && (
              <div className="error-message">{errors.price[0]}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">Descrição *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Mínimo 10 caracteres"
            />
            {errors.description && (
              <div className="error-message">{errors.description[0]}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="image">Imagem *</label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
            />
            {uploading && <div className="upload-status">Fazendo upload...</div>}
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
              </div>
            )}
            {errors.image && (
              <div className="error-message">{errors.image[0]}</div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancelar
            </button>
            <button type="submit" className="submit-button" disabled={loading || uploading}>
              {loading ? 'Salvando...' : (product ? 'Atualizar' : 'Criar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm
