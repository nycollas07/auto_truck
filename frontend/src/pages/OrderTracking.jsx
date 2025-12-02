import { useState, useEffect } from 'react'
import Header from '../components/Header'
import './OrderTracking.css'

const API_URL = 'http://localhost:3000/api/orders'

const STATUS_LABELS = {
  'em_andamento': 'Em Preparação',
  'pronto': 'Em Preparação',
  'saiu_para_entrega': 'A Caminho',
  'entregue': 'Entregue',
  'cancelado': 'Cancelado'
}

const STATUS_COLORS = {
  'em_andamento': '#EEDF7A',
  'pronto': '#4CAF50',
  'saiu_para_entrega': '#2196F3',
  'entregue': '#4CAF50',
  'cancelado': '#f44336'
}

const STATUS_STEPS = [
  { key: 'em_andamento', label: 'Pedido Realizado' },
  { key: 'pronto', label: 'Em Preparação' },
  { key: 'saiu_para_entrega', label: 'A Caminho' },
  { key: 'entregue', label: 'Entregue' }
]

// Mapear status para steps
const getStepForStatus = (status) => {
  if (status === 'em_andamento' || status === 'pronto') {
    return 1 // Em Preparação
  }
  if (status === 'saiu_para_entrega') {
    return 2 // A Caminho
  }
  if (status === 'entregue') {
    return 3 // Entregue
  }
  return 0
}

function OrderTracking({ orderId, onNavigate }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')
  const [searchMode, setSearchMode] = useState(!!orderId)

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId)
      // Atualizar status a cada 10 segundos
      const interval = setInterval(() => {
        fetchOrder(orderId)
      }, 10000)
      return () => clearInterval(interval)
    }
  }, [orderId])

  const fetchOrder = async (id) => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch(`${API_URL}/${id}`)
      if (response.ok) {
        const data = await response.json()
        setOrder(data)
      } else {
        setError('Pedido não encontrado')
      }
    } catch (error) {
      console.error('Erro ao buscar pedido:', error)
      setError('Erro ao buscar pedido')
    } finally {
      setLoading(false)
    }
  }

  const searchByPhone = async () => {
    if (!phone.trim()) {
      setError('Digite um telefone para buscar')
      return
    }

    try {
      setLoading(true)
      setError('')
      const response = await fetch(`${API_URL}/phone/${phone}`)
      if (response.ok) {
        const data = await response.json()
        if (data.length > 0) {
          // Mostrar o pedido mais recente
          setOrder(data[0])
        } else {
          setError('Nenhum pedido encontrado para este telefone')
        }
      } else {
        setError('Erro ao buscar pedidos')
      }
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error)
      setError('Erro ao buscar pedidos')
    } finally {
      setLoading(false)
    }
  }

  const getCurrentStepIndex = () => {
    if (!order) return 0
    return getStepForStatus(order.status)
  }

  if (loading && !order) {
    return (
      <div className="app">
        <Header onNavigate={onNavigate} />
        <div className="order-tracking-page">
          <div className="loading">Carregando pedido...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <Header onNavigate={onNavigate} />
      <div className="order-tracking-page">
        <div className="tracking-container">
          <h1>Acompanhar Pedido</h1>

          {!order && !searchMode && (
            <div className="search-section">
              <div className="search-box">
                <input
                  type="tel"
                  placeholder="Digite seu telefone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchByPhone()}
                />
                <button onClick={searchByPhone}>Buscar</button>
              </div>
              {error && <div className="error-message">{error}</div>}
            </div>
          )}

          {order && (
            <div className="order-details">
              <div className="order-header">
                <h2>Pedido #{order.id}</h2>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: STATUS_COLORS[order.status] || '#666' }}
                >
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </div>

              <div className="order-info">
                <div className="info-row">
                  <span className="label">Cliente:</span>
                  <span className="value">{order.customerName}</span>
                </div>
                <div className="info-row">
                  <span className="label">Telefone:</span>
                  <span className="value">{order.customerPhone}</span>
                </div>
                <div className="info-row">
                  <span className="label">Endereço:</span>
                  <span className="value">{order.address}</span>
                </div>
                <div className="info-row">
                  <span className="label">Pagamento:</span>
                  <span className="value">{order.paymentMethod}</span>
                </div>
                <div className="info-row">
                  <span className="label">Total:</span>
                  <span className="value total">R$ {parseFloat(order.total).toFixed(2)}</span>
                </div>
              </div>

              <div className="status-timeline">
                <h3>Status do Pedido</h3>
                <div className="timeline">
                  {STATUS_STEPS.map((step, index) => {
                    const currentStep = getCurrentStepIndex()
                    const isActive = index <= currentStep
                    const isCurrent = index === currentStep
                    return (
                      <div key={step.key} className={`timeline-step ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}>
                        <div className="step-circle">
                          {isActive && <div className="step-check">✓</div>}
                        </div>
                        <div className="step-label">{step.label}</div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="order-items">
                <h3>Itens do Pedido</h3>
                <div className="items-list">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="order-item">
                      <div className="item-info">
                        <span className="item-quantity">{item.quantity}x</span>
                        <span className="item-name">{item.product?.name || 'Produto'}</span>
                      </div>
                      <span className="item-price">
                        R$ {(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                className="back-button"
                onClick={() => onNavigate('home')}
              >
                Voltar ao Início
              </button>
            </div>
          )}

          {error && order === null && (
            <div className="error-container">
              <p>{error}</p>
              <button onClick={() => setSearchMode(false)}>Nova Busca</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderTracking

