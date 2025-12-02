import { useState, useEffect } from 'react'
import { useCart } from '../context/CartContext'
import Header from '../components/Header'
import ProductList from '../components/ProductList'
import './Products.css'

const API_URL = 'http://localhost:3000/api/products'

const categoryMap = {
  'hamburguer': 'Hambúrguer',
  'hot-dog': 'Hot Dog',
  'bebidas': 'Bebida',
  'acompanhamentos': 'Acompanhamento',
  'combos': 'Combo'
}

function Products({ category, onNavigate, onLogout, userProfile }) {
  const { getTotalItems } = useCart()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchProducts()
  }, [category])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch(API_URL)
      if (response.ok) {
        const data = await response.json()
        // Filtrar por categoria baseado no nome (simplificado)
        // Em produção, você adicionaria um campo 'category' no modelo
        const filtered = data.filter(product => {
          // Filtrar por categoria do produto
          if (product.category === category) {
            return true
          }
          // Fallback: filtrar por nome/descrição
          const nameLower = product.name.toLowerCase()
          const categoryLower = categoryMap[category]?.toLowerCase() || ''
          return nameLower.includes(categoryLower) || 
                 product.description.toLowerCase().includes(categoryLower)
        })
        setProducts(filtered)
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    // Implementar busca
    console.log('Buscar:', searchTerm)
  }

  return (
    <div className="app">
      <Header onNavigate={onNavigate} onLogout={onLogout} userProfile={userProfile} />
      <div className="products-page">
        <div className="topbar-products">
          <div className="logo">
            <img 
              src="/cardapio/Logotipo_para_hamburgueria_amarelo_e_vermelho_simples-removebg-preview.png" 
              alt="Logo"
              onError={(e) => {
                e.target.src = '/cardapio/Logotipo_para_hamburgueria_amarelo_e_vermelho_simples-removebg-preview.png'
              }}
            />
          </div>
          <div className="search-area">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Pesquisar"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch}>
                <i className="bi bi-search"></i>
              </button>
            </div>
          </div>
          <button className="back-button" onClick={() => onNavigate('home')}>
            Voltar
          </button>
        </div>

        <div className="container">
          <div className="buttons">
            <button 
              className="btn gray" 
              onClick={() => {
                if (getTotalItems() > 0) {
                  onNavigate('checkout')
                } else {
                  alert('Adicione itens ao carrinho primeiro!')
                }
              }}
            >
              FINALIZAR COMPRA ({getTotalItems()})
            </button>
          </div>

          {loading ? (
            <div className="loading">Carregando produtos...</div>
          ) : (
            <ProductList products={products} category={category} />
          )}
        </div>
      </div>
    </div>
  )
}

export default Products

