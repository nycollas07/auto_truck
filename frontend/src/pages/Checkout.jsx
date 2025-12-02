import { useState } from 'react'
import { useCart } from '../context/CartContext'
import Header from '../components/Header'
import './Checkout.css'

const API_URL = 'http://localhost:3000/api/orders'

const PAYMENT_METHODS = [
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'cartao_credito', label: 'Cartão de Crédito' },
  { value: 'cartao_debito', label: 'Cartão de Débito' },
  { value: 'pix', label: 'PIX' }
]

function Checkout({ onNavigate, onOrderComplete, onLogout, userProfile }) {
  const { cart, getTotal, clearCart } = useCart()
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    address: '',
    paymentMethod: 'dinheiro'
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Limpar erro do campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Nome é obrigatório'
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Telefone é obrigatório'
    } else if (!/^[\d\s\(\)\-\+]+$/.test(formData.customerPhone)) {
      newErrors.customerPhone = 'Telefone inválido'
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Endereço é obrigatório'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    if (cart.length === 0) {
      alert('Seu carrinho está vazio!')
      return
    }

    setLoading(true)

    try {
      const items = cart.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }))

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerName: formData.customerName.trim(),
          customerPhone: formData.customerPhone.trim(),
          address: formData.address.trim(),
          paymentMethod: formData.paymentMethod,
          items
        })
      })

      if (response.ok) {
        const order = await response.json()
        clearCart()
        if (onOrderComplete) {
          onOrderComplete(order)
        }
        // Redirecionar para página de acompanhamento
        onNavigate('order-tracking', order.id)
      } else {
        let errorMessage = 'Erro desconhecido'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.message || errorMessage
        } catch (e) {
          const text = await response.text()
          console.error('Resposta do servidor (não JSON):', text)
          errorMessage = 'Erro ao processar resposta do servidor'
        }
        alert('Erro ao finalizar pedido: ' + errorMessage)
      }
    } catch (error) {
      console.error('Erro ao finalizar pedido:', error)
      alert('Erro ao finalizar pedido. Verifique se o servidor está rodando e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const total = getTotal()

  return (
    <div className="app">
      <Header onNavigate={onNavigate} onLogout={onLogout} userProfile={userProfile} />
      <div className="checkout-page">
        <div className="checkout-container">
          <h1>Finalizar Pedido</h1>

          <div className="checkout-content">
            <div className="checkout-form-section">
              <h2>Dados do Cliente</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="customerName">Nome *</label>
                  <input
                    type="text"
                    id="customerName"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="Seu nome completo"
                  />
                  {errors.customerName && (
                    <div className="error-message">{errors.customerName}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="customerPhone">Telefone *</label>
                  <input
                    type="tel"
                    id="customerPhone"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                  />
                  {errors.customerPhone && (
                    <div className="error-message">{errors.customerPhone}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="address">Endereço *</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Rua, número, bairro, cidade"
                  />
                  {errors.address && (
                    <div className="error-message">{errors.address}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="paymentMethod">Forma de Pagamento *</label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                  >
                    {PAYMENT_METHODS.map(method => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="checkout-summary">
                  <div className="summary-row">
                    <span>Total:</span>
                    <span className="total-price">R$ {total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="cancel-button"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="submit-button"
                    disabled={loading || cart.length === 0}
                  >
                    {loading ? 'Finalizando...' : 'Finalizar Pedido'}
                  </button>
                </div>
              </form>
            </div>

            <div className="checkout-cart-section">
              <h2>Resumo do Pedido</h2>
              {cart.length === 0 ? (
                <p className="empty-cart">Carrinho vazio</p>
              ) : (
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <p>R$ {parseFloat(item.price).toFixed(2)} x {item.quantity}</p>
                      </div>
                      <div className="cart-item-total">
                        R$ {(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout

