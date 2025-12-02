import { useState, useEffect } from 'react'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

const FALLBACK_IMAGE = 'https://via.placeholder.com/140x140/1d1d1d/ffffff?text=Auto+Truck'

// Função para validar e normalizar URLs de imagens
const validateImageUrl = (url) => {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return FALLBACK_IMAGE
  }
  
  const trimmedUrl = url.trim()
  
  // Se já é uma URL completa (http/https), usar diretamente
  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    try {
      new URL(trimmedUrl)
      return trimmedUrl
    } catch (e) {
      return FALLBACK_IMAGE
    }
  }
  
  // Se é um caminho relativo, garantir que começa com /
  if (trimmedUrl.startsWith('/')) {
    return trimmedUrl
  }
  
  // Se não começa com /, adicionar
  return '/' + trimmedUrl
}

function ProductCard({ product }) {
  const { cart, addToCart, updateQuantity } = useCart()
  const [quantity, setQuantity] = useState(0)
  const [imageUrl, setImageUrl] = useState(() => validateImageUrl(product?.image))

  useEffect(() => {
    const cartItem = cart.find(item => item.id === product.id)
    setQuantity(cartItem ? cartItem.quantity : 0)
  }, [cart, product.id])

  useEffect(() => {
    setImageUrl(validateImageUrl(product?.image))
  }, [product?.image])

  const increase = () => {
    const newQuantity = quantity + 1
    setQuantity(newQuantity)
    addToCart(product, 1)
  }

  const decrease = () => {
    if (quantity > 0) {
      const newQuantity = quantity - 1
      setQuantity(newQuantity)
      updateQuantity(product.id, newQuantity)
    }
  }

  return (
    <div className="product-card">
      <div className="product-card__image">
        <img
          src={imageUrl || FALLBACK_IMAGE}
          alt={product?.name || 'Produto'}
          onError={() => setImageUrl(FALLBACK_IMAGE)}
          loading="lazy"
        />
      </div>
      <div className="product-card__body">
        <div className="product-card__header">
          <h3>{product.name}</h3>
          <span className="product-card__price">R$ {parseFloat(product.price).toFixed(2)}</span>
        </div>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__actions">
          <div className="quantity-control" aria-label="Quantidade">
            <button onClick={decrease} aria-label="Diminuir quantidade">-</button>
            <span>{quantity}</span>
            <button onClick={increase} aria-label="Aumentar quantidade">+</button>
          </div>
          <button className="add-to-cart" onClick={increase}>
            {quantity === 0 ? 'Adicionar ao carrinho' : 'Adicionar mais'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard

