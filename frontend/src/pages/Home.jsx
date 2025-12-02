import { useState } from 'react'
import { useCart } from '../context/CartContext'
import Header from '../components/Header'
import Carousel from '../components/Carousel'
import './Home.css'

function Home({ onNavigate, onLogout, userProfile }) {
  const [searchTerm, setSearchTerm] = useState('')
  const { getTotalItems } = useCart()

  const handleSearch = () => {
    // Implementar busca
    console.log('Buscar:', searchTerm)
  }

  const handleCheckout = () => {
    if (getTotalItems() > 0) {
      onNavigate('checkout')
    } else {
      alert('Seu carrinho está vazio!')
    }
  }

  return (
    <div className="app">
      <Header onNavigate={onNavigate} onLogout={onLogout} userProfile={userProfile} />
      <div className="cart-button-container">
        <button className="cart-button" onClick={handleCheckout}>
          <i className="fas fa-shopping-cart"></i> Carrinho ({getTotalItems()})
        </button>
      </div>
      <main className="main-container">
        <section className="search-section">
          <h1>INÍCIO</h1>
          <div className="search-box">
            <input
              type="text"
              placeholder="Pesquisar"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch}>
              <i className="fas fa-search"></i>
            </button>
          </div>
        </section>

        <section className="menu-buttons">
          <button onClick={() => onNavigate('hot-dog')}>
            <i className="fas fa-hotdog"></i> HOT DOG
          </button>
          <button onClick={() => onNavigate('bebidas')}>
            <i className="fas fa-glass-martini-alt"></i> BEBIDAS
          </button>
          <button onClick={() => onNavigate('hamburguer')}>
            <i className="fas fa-hamburger"></i> HAMBURGUERS
          </button>
          <button onClick={() => onNavigate('acompanhamentos')}>
            <i className="fas fa-utensils"></i> ACOMPANHAMENTOS
          </button>
          <button onClick={() => onNavigate('combos')}>
            <i className="fas fa-fire"></i> COMBOS
          </button>
          <button onClick={() => onNavigate('order-tracking')}>
            <i className="fas fa-clipboard-list"></i> ACOMPANHAR PEDIDO
          </button>
        </section>

        <Carousel />
      </main>
    </div>
  )
}

export default Home

