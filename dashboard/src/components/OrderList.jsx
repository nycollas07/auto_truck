import './OrderList.css'

const STATUS_LABELS = {
  'em_andamento': 'Em Preparação',
  'pronto': 'Em Preparação', // Mantido para compatibilidade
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

function OrderList({ orders, onUpdateStatus, onDelete }) {
  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <p>Nenhum pedido encontrado.</p>
      </div>
    )
  }

  const handleStatusChange = (orderId, newStatus) => {
    console.log('OrderList - handleStatusChange:', { orderId, newStatus, type: typeof newStatus })
    if (window.confirm('Deseja realmente alterar o status deste pedido?')) {
      onUpdateStatus(orderId, newStatus)
    }
  }

  const handleDelete = (orderId) => {
    if (window.confirm('Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.')) {
      onDelete(orderId)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="order-list">
      <table className="orders-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Data</th>
            <th>Cliente</th>
            <th>Telefone</th>
            <th>Pagamento</th>
            <th>Total</th>
            <th>Itens</th>
            <th>Status</th>
            <th>Alterar Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{formatDate(order.createdAt)}</td>
              <td>{order.customerName}</td>
              <td>{order.customerPhone}</td>
              <td>{order.paymentMethod}</td>
              <td>R$ {parseFloat(order.total).toFixed(2)}</td>
              <td>
                <div className="items-list">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="item-tag">
                      {item.quantity}x {item.product?.name || 'Produto'}
                    </div>
                  ))}
                </div>
              </td>
              <td>
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: STATUS_COLORS[order.status] || '#666' }}
                >
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </td>
              <td>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="status-select"
                >
                  <option value="em_andamento">Em Preparação</option>
                  <option value="saiu_para_entrega">A Caminho</option>
                  <option value="entregue">Entregue</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </td>
              <td>
                <button 
                  onClick={() => handleDelete(order.id)} 
                  className="delete-button"
                  title="Excluir pedido"
                >
                  <i className="fas fa-trash"></i> Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OrderList

