import { useState } from 'react'
import './Login.css'
import logo from '/cardapio/Logotipo_para_hamburgueria_amarelo_e_vermelho_simples-removebg-preview.png'

const API_URL = 'http://localhost:3000/api/auth'

function Login({ onLogin, onNavigateToRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!email || !password) {
      setError('Preencha todos os campos')
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password
        })
      })

      // Verificar se a resposta é JSON
      const contentType = response.headers.get('content-type')
      let data

      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        // Se não for JSON, tentar ler como texto para debug
        const text = await response.text()
        console.error('Resposta não JSON do servidor:', text)
        setError(`Erro do servidor (${response.status}): ${response.statusText}`)
        setLoading(false)
        return
      }

      if (response.ok) {
        // Login bem-sucedido
        onLogin(data.user)
      } else {
        setError(data.error || 'Erro ao fazer login')
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error)
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setError('Erro de conexão. Verifique se o servidor está rodando.')
      } else {
        setError('Erro de conexão. Tente novamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <img src={logo} alt="AUTO TRUCK" className="logo-img" />
        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <a href="#" className="forgot-password">Esqueceu sua senha?</a>
          <button type="submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Login'}
          </button>
          <div className="divider">Ou</div>
          <button 
            type="button" 
            className="register-btn" 
            onClick={() => {
              if (onNavigateToRegister) {
                onNavigateToRegister()
              }
            }}
          >
            Cadastre-se
          </button>
        </form>
        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  )
}

export default Login

