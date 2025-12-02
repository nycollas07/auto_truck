import { useState } from 'react'
import './Register.css'
import logo from '/cardapio/Logotipo_para_hamburgueria_amarelo_e_vermelho_simples-removebg-preview.png'

const API_URL = 'http://localhost:3000/api/auth'

function Register({ onRegister, onNavigateToLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem')
      setLoading(false)
      return
    }

    if (formData.password.length < 4) {
      setError('A senha deve ter no mínimo 4 caracteres')
      setLoading(false)
      return
    }

    if (!formData.name || !formData.email || !formData.phone) {
      setError('Preencha todos os campos')
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password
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
        // Cadastro bem-sucedido
        alert('Cadastro realizado com sucesso! Faça login para continuar.')
        onRegister()
      } else {
        setError(data.error || 'Erro ao realizar cadastro')
      }
    } catch (error) {
      console.error('Erro ao registrar:', error)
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
    <div className="register-page">
      <div className="login-container">
        <img src={logo} alt="AUTO TRUCK" className="logo-img" />
        <form className="login-form" id="register-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Nome completo"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Endereço de email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Telefone"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Senha"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirme sua senha"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Cadastrando...' : 'Inscrever-se'}
          </button>
          <div className="divider">Ou</div>
          <button 
            type="button" 
            className="register-btn" 
            onClick={() => {
              if (onNavigateToLogin) {
                onNavigateToLogin()
              }
            }}
          >
            Já tem conta? Login
          </button>
        </form>
        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  )
}

export default Register

