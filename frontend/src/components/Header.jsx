import { useState, useEffect } from 'react'
import './Header.css'
const logo = '/cardapio/Logotipo_para_hamburgueria_amarelo_e_vermelho_simples-removebg-preview.png'

const NAV_LINKS = [
  { key: 'home', label: 'Início' },
  { key: 'order-tracking', label: 'Acompanhar Pedido' }
]

function Header({ onNavigate, userProfile, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  const handleNavigate = (page) => {
    if (typeof onNavigate === 'function') {
      onNavigate(page)
    }
    closeMenu()
  }

  const handleAccountSwitch = () => {
    closeMenu()
    if (typeof onLogout === 'function') {
      onLogout()
    }
  }

  return (
    <header className="topbar">
      <div className="topbar__brand" onClick={() => handleNavigate('home')}>
        <img src={logo} alt="Auto Truck" />
        <div className="brand-text">
          <span>Auto Truck</span>
          <small>Food Experience</small>
        </div>
      </div>

      <nav className="topbar__nav">
        {NAV_LINKS.map((link) => (
          <button key={link.key} onClick={() => handleNavigate(link.key)}>
            {link.label}
          </button>
        ))}
      </nav>

      <button className="menu-icon" onClick={() => setMenuOpen((prev) => !prev)}>
        <i className="fas fa-bars" aria-hidden="true"></i>
      </button>

      {menuOpen && <div className="menu-overlay" onClick={closeMenu} />} 

      {menuOpen && (
        <div className="sidebar">
          <div className="sidebar__links">
            {NAV_LINKS.map((link) => (
              <button key={link.key} onClick={() => handleNavigate(link.key)}>
                {link.label}
              </button>
            ))}
          </div>

          <div className="sidebar__account">
            <div className="avatar avatar--sidebar">
              {(userProfile?.name || 'AT').substring(0, 2).toUpperCase()}
            </div>
            <div className="account-info">
              <strong>{userProfile?.name || 'Cliente Auto Truck'}</strong>
              <span>Conta</span>
            </div>
            <div className="account-actions">
              <button onClick={() => handleNavigate('profile')}>Editar perfil</button>
              <button className="logout" onClick={handleAccountSwitch}>
                Trocar de conta
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Header
