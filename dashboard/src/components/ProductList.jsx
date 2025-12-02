import './ProductList.css'

function ProductList({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>Nenhum produto cadastrado. Clique em "Criar Produto" para começar.</p>
      </div>
    )
  }

  return (
    <div className="product-list">
      <table className="products-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Categoria</th>
            <th>Preço</th>
            <th>Descrição</th>
            <th>Imagem</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.category || 'outros'}</td>
              <td>R$ {parseFloat(product.price).toFixed(2)}</td>
              <td className="description-cell">{product.description}</td>
              <td>
                <a href={product.image} target="_blank" rel="noopener noreferrer" className="image-link">
                  Ver imagem
                </a>
              </td>
              <td>
                <div className="action-buttons">
                  <button onClick={() => onEdit(product)} className="edit-button">
                    Editar
                  </button>
                  <button onClick={() => onDelete(product.id)} className="delete-button">
                    Excluir
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductList

