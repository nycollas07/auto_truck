import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Products from './pages/Products'
import Checkout from './pages/Checkout'
import OrderTracking from './pages/OrderTracking'
import Profile from './pages/Profile'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userProfile, setUserProfile] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Verificar se já está autenticado
    const auth = localStorage.getItem('auth')
    const storedProfile = localStorage.getItem('userProfile')
    if (storedProfile) {
      try {
        setUserProfile(JSON.parse(storedProfile))
      } catch (error) {
        console.error('Erro ao ler perfil salvo', error)
        setUserProfile(null)
      }
    }
    if (auth === 'true') {
      setIsAuthenticated(true)
    } else {
      // Sempre mostrar login primeiro se não estiver autenticado
      setIsAuthenticated(false)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated && (location.pathname === '/login' || location.pathname === '/register')) {
      navigate('/', { replace: true })
    }
    if (!isAuthenticated && location.pathname !== '/login' && location.pathname !== '/register') {
      navigate('/login', { replace: true })
    }
  }, [isAuthenticated, location.pathname, navigate])

  const handleLogin = (profileData) => {
    setIsAuthenticated(true)
    localStorage.setItem('auth', 'true')
    if (profileData) {
      setUserProfile(profileData)
      localStorage.setItem('userProfile', JSON.stringify(profileData))
    }
    navigate('/', { replace: true })
  }

  const handleRegister = () => {
    // Em produção, isso seria uma chamada ao backend
    // Após cadastro, redireciona para login
    navigate('/login')
    alert('Cadastro realizado com sucesso! Faça login para continuar.')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('auth')
    localStorage.removeItem('userProfile')
    setUserProfile(null)
    navigate('/login', { replace: true })
  }

  const handleNavigate = (page, id = null) => {
    const categoryPages = ['hamburguer', 'hot-dog', 'bebidas', 'acompanhamentos', 'combos']
    if (page === 'home') {
      navigate('/')
      return
    }
    if (page === 'checkout') {
      navigate('/checkout')
      return
    }
    if (page === 'order-tracking') {
      navigate(id ? `/order-tracking/${id}` : '/order-tracking')
      return
    }
    if (page === 'profile') {
      navigate('/profile')
      return
    }
    if (categoryPages.includes(page)) {
      navigate(`/products/${page}`)
      return
    }
    navigate('/')
  }

  const handleOrderComplete = (order) => {
    // Pedido finalizado com sucesso
    console.log('Pedido finalizado:', order)
  }

  const handleProfileUpdate = (updatedProfile) => {
    setUserProfile(updatedProfile)
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile))
  }

  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />
    }
    return children
  }

  const AuthRoute = ({ children }) => {
    if (isAuthenticated) {
      return <Navigate to="/" replace />
    }
    return children
  }

  const ProductsRoute = () => {
    const { category } = useParams()
    return (
      <Products 
        category={category}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        userProfile={userProfile}
      />
    )
  }

  const OrderTrackingRoute = () => {
    const { id } = useParams()
    return (
      <OrderTracking 
        orderId={id || undefined}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        userProfile={userProfile}
      />
    )
  }

  return (
    <CartProvider>
      <Routes>
        <Route 
          path="/login" 
          element={
            <AuthRoute>
              <Login onLogin={handleLogin} onNavigateToRegister={() => navigate('/register')} />
            </AuthRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <AuthRoute>
              <Register onRegister={handleRegister} onNavigateToLogin={() => navigate('/login')} />
            </AuthRoute>
          } 
        />
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Home onNavigate={handleNavigate} onLogout={handleLogout} userProfile={userProfile} />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/products/:category" 
          element={
            <ProtectedRoute>
              <ProductsRoute />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/checkout" 
          element={
            <ProtectedRoute>
              <Checkout 
                onNavigate={handleNavigate}
                onOrderComplete={(order) => {
                  handleOrderComplete(order)
                  handleNavigate('order-tracking', order.id)
                }}
                onLogout={handleLogout}
                userProfile={userProfile}
              />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/order-tracking/:id?" 
          element={
            <ProtectedRoute>
              <OrderTrackingRoute />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile 
                user={userProfile} 
                onLogout={handleLogout} 
                onNavigate={handleNavigate} 
                onUpdateProfile={handleProfileUpdate}
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />} />
      </Routes>
    </CartProvider>
  )
}

export default App
