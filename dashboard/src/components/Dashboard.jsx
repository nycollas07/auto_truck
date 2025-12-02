import { useState, useEffect } from 'react'
import ProductList from './ProductList'
import ProductForm from './ProductForm'
import OrderList from './OrderList'
import './Dashboard.css'

const API_URL = 'http://localhost:3000/api/products'
const ORDERS_API_URL = 'http://localhost:3000/api/orders'
const ONE_DAY_MS = 24 * 60 * 60 * 1000

const formatCurrency = (value) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  })

const processAnalytics = (orders = []) => {
  const now = new Date()
  let daily = 0
  let weekly = 0
  let monthly = 0
  const productCounter = new Map()

  // Filtrar apenas pedidos que não estão cancelados
  const validOrders = orders.filter(order => order.status !== 'cancelado')

  validOrders.forEach((order) => {
    const createdAt = order.createdAt ? new Date(order.createdAt) : null
    const total = parseFloat(order.total) || 0

    if (createdAt) {
      const diff = now - createdAt
      const sameDay = createdAt.getDate() === now.getDate() &&
        createdAt.getMonth() === now.getMonth() &&
        createdAt.getFullYear() === now.getFullYear()
      const sameMonth = createdAt.getMonth() === now.getMonth() &&
        createdAt.getFullYear() === now.getFullYear()

      if (sameDay) daily += total
      if (diff <= ONE_DAY_MS * 7) weekly += total
      if (sameMonth) monthly += total
    }

    if (Array.isArray(order.items)) {
      order.items.forEach((item) => {
        const productName = item.product?.name || item.productName || `Produto #${item.productId}`
        const qty = Number(item.quantity) || 0
        productCounter.set(productName, (productCounter.get(productName) || 0) + qty)
      })
    }
  })

  const topProducts = Array.from(productCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, qty]) => ({ name, qty }))

  return {
    daily,
    weekly,
    monthly,
    topProducts,
  }
}

function Dashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [analytics, setAnalytics] = useState({ daily: 0, weekly: 0, monthly: 0, topProducts: [] })
  const [loading, setLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    fetchProducts()
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true)
      const response = await fetch(ORDERS_API_URL)
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
        setAnalytics(processAnalytics(data))
      }
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error)
    } finally {
      setOrdersLoading(false)
    }
  }

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      // Limpar o status (remover espaços e garantir que está correto)
      const cleanStatus = String(newStatus).trim()
      console.log('Atualizando pedido:', orderId, 'para status:', cleanStatus, '(original:', newStatus, ')')
      
      const response = await fetch(`${ORDERS_API_URL}/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: cleanStatus })
      })

      if (response.ok) {
        // Buscar o pedido atualizado do servidor
        const updatedOrderResponse = await fetch(`${ORDERS_API_URL}/${orderId}`)
        if (updatedOrderResponse.ok) {
          const updatedOrder = await updatedOrderResponse.json()
          // Atualizar o pedido na lista
          const updatedList = orders.map(order => 
            order.id === orderId ? updatedOrder : order
          )
          setOrders(updatedList)
          setAnalytics(processAnalytics(updatedList))
        } else {
          // Se não conseguir buscar o pedido atualizado, recarregar todos os pedidos
          fetchOrders()
        }
      } else {
        let errorMessage = 'Erro desconhecido'
        try {
          const error = await response.json()
          console.error('Erro do servidor:', error)
          errorMessage = error.error || error.message || errorMessage
        } catch (e) {
          const text = await response.text()
          console.error('Resposta não JSON:', text)
          errorMessage = 'Erro ao processar resposta do servidor'
        }
        alert('Erro ao atualizar status: ' + errorMessage)
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
      alert('Erro ao atualizar status do pedido: ' + (error.message || 'Erro de conexão'))
    }
  }

  const handleDeleteOrder = async (orderId) => {
    try {
      console.log('Deletando pedido:', orderId)
      const response = await fetch(`${ORDERS_API_URL}/${orderId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        // Tentar ler JSON, mas não é obrigatório para DELETE
        try {
          const result = await response.json()
          console.log('Pedido deletado:', result)
        } catch (e) {
          // Se não tiver body, tudo bem
          console.log('Pedido deletado com sucesso')
        }
        fetchOrders()
      } else {
        let errorMessage = 'Erro desconhecido'
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          try {
            const error = await response.json()
            console.error('Erro do servidor:', error)
            errorMessage = error.error || error.message || errorMessage
          } catch (e) {
            errorMessage = 'Erro ao processar resposta do servidor'
          }
        } else {
          errorMessage = `Erro ${response.status}: ${response.statusText}`
        }
        alert('Erro ao deletar pedido: ' + errorMessage)
      }
    } catch (error) {
      console.error('Erro ao deletar pedido:', error)
      alert('Erro ao deletar pedido: ' + (error.message || 'Erro de conexão'))
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch(API_URL)
      if (response.ok) {
        const data = await response.json()
        setProducts(data)
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingProduct(null)
    setShowForm(true)
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        try {
          const result = await response.json()
          console.log('Produto deletado:', result)
        } catch (e) {
          // Se não tiver body, tudo bem
          console.log('Produto deletado com sucesso')
        }
        fetchProducts()
      } else {
        let errorMessage = 'Erro desconhecido'
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          try {
            const error = await response.json()
            errorMessage = error.error || error.message || errorMessage
          } catch (e) {
            errorMessage = 'Erro ao processar resposta do servidor'
          }
        } else {
          errorMessage = `Erro ${response.status}: ${response.statusText}`
        }
        alert('Erro ao deletar produto: ' + errorMessage)
      }
    } catch (error) {
      console.error('Erro ao deletar produto:', error)
      alert('Erro ao deletar produto: ' + (error.message || 'Erro de conexão'))
    }
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingProduct(null)
  }

  const handleFormSubmit = () => {
    fetchProducts()
    handleFormClose()
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard - Auto Truck</h1>
        <button onClick={onLogout} className="logout-button">
          Sair
        </button>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-tabs">
          <button
            className={activeTab === 'products' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('products')}
          >
            Produtos
          </button>
          <button
            className={activeTab === 'orders' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('orders')}
          >
            Pedidos
          </button>
          <button
            className={activeTab === 'analytics' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('analytics')}
          >
            Faturamento
          </button>
        </div>

        {activeTab === 'products' && (
          <>
            <div className="dashboard-actions">
              <button onClick={handleCreate} className="create-button">
                + Criar Produto
              </button>
            </div>

            {loading ? (
              <div className="loading">Carregando produtos...</div>
            ) : (
              <ProductList
                products={products}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )}

            {showForm && (
              <ProductForm
                product={editingProduct}
                onClose={handleFormClose}
                onSubmit={handleFormSubmit}
              />
            )}
          </>
        )}

        {activeTab === 'orders' && (
          <>
            {ordersLoading ? (
              <div className="loading">Carregando pedidos...</div>
            ) : (
              <OrderList
                orders={orders}
                onUpdateStatus={handleUpdateOrderStatus}
                onDelete={handleDeleteOrder}
              />
            )}
          </>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <div className="analytics-grid">
              <div className="metric-card">
                <p>Faturamento diário</p>
                <h3>{formatCurrency(analytics.daily)}</h3>
              </div>
              <div className="metric-card">
                <p>Faturamento semanal</p>
                <h3>{formatCurrency(analytics.weekly)}</h3>
              </div>
              <div className="metric-card">
                <p>Faturamento mensal</p>
                <h3>{formatCurrency(analytics.monthly)}</h3>
              </div>
            </div>

            <div className="chart-card">
              <div className="chart-header">
                <h4>Evolução do faturamento</h4>
                <span>Hoje • Semana • Mês</span>
              </div>
              <div className="revenue-chart">
                {['Diário', 'Semanal', 'Mensal'].map((label, index) => {
                  const values = [analytics.daily, analytics.weekly, analytics.monthly]
                  const maxValue = Math.max(...values, 1)
                  const value = values[index]
                  const height = (value / maxValue) * 100
                  return (
                    <div className="bar-column" key={label}>
                      <div className="bar" style={{ height: `${height}%` }}>
                        <span>{formatCurrency(value)}</span>
                      </div>
                      <p>{label}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="metric-card full">
              <p>Produtos mais vendidos</p>
              {analytics.topProducts.length === 0 && <span className="empty">Ainda sem vendas suficientes.</span>}
              <ul>
                {analytics.topProducts.map((product, idx) => {
                  const maxQty = analytics.topProducts[0]?.qty || 1
                  const percentage = (product.qty / maxQty) * 100
                  return (
                    <li key={product.name}>
                      <div className="product-info">
                        <span>{idx + 1}. {product.name}</span>
                        <strong>{product.qty} un.</strong>
                      </div>
                      <div className="progress">
                        <span style={{ width: `${percentage}%` }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard

