import ProductCard from './ProductCard'
import './ProductList.css'

function ProductList({ products, category }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>Nenhum produto encontrado nesta categoria.</p>
      </div>
    )
  }

  return (
    <div className="products-container">
      <div className="products-list">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}

export default ProductList

