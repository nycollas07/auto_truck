import { useState, useEffect } from 'react'
import Header from '../components/Header'
import './Profile.css'

const API_URL = 'http://localhost:3000/api/auth'

function Profile({ user, onLogout, onNavigate, onUpdateProfile }) {
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: ''
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Carregar dados do perfil quando o componente montar ou o user mudar
  useEffect(() => {
    if (user?.id) {
      loadProfile()
    } else if (user) {
      // Se já temos dados do user, usar eles
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.name, user?.email, user?.phone])

  const loadProfile = async () => {
    if (!user?.id) return

    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/profile/${user.id}`)
      const data = await response.json()

      if (response.ok) {
        setProfileData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || ''
        })
      } else {
        setError(data.error || 'Erro ao carregar perfil')
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error)
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setProfileData((prev) => ({ ...prev, [name]: value }))
    setError('')
    setSuccess('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!user?.id) {
      setError('Usuário não identificado')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}/profile/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: profileData.name.trim(),
          email: profileData.email.trim(),
          phone: profileData.phone.trim()
        })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Perfil atualizado com sucesso!')
        // Atualizar o user no App
        if (onUpdateProfile && data.user) {
          onUpdateProfile(data.user)
        }
        // Recarregar dados do servidor
        await loadProfile()
        onNavigate('home')
      } else {
        setError(data.error || 'Erro ao atualizar perfil')
      }
    } catch (error) {
      console.error('Erro ao salvar perfil:', error)
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="app">
        <Header onNavigate={onNavigate} onLogout={onLogout} userProfile={user} />
        <div className="profile-page">
          <div className="profile-card">
            <h1>Meu Perfil</h1>
            <p>Carregando...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <Header onNavigate={onNavigate} onLogout={onLogout} userProfile={user} />
      <div className="profile-page">
        <div className="profile-card">
          <h1>Meu Perfil</h1>
          {error && <div style={{ color: '#f44336', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
          {success && <div style={{ color: '#4CAF50', marginBottom: '1rem', fontSize: '0.9rem' }}>{success}</div>}
          <form className="profile-form" onSubmit={handleSave}>
            <label>
              Nome completo
              <input 
                type="text" 
                name="name" 
                value={profileData.name} 
                onChange={handleChange}
                required
                disabled={saving}
              />
            </label>
            <label>
              Email
              <input 
                type="email" 
                name="email" 
                value={profileData.email} 
                onChange={handleChange}
                required
                disabled={saving}
              />
            </label>
            <label>
              Telefone
              <input 
                type="tel" 
                name="phone" 
                value={profileData.phone} 
                onChange={handleChange}
                required
                disabled={saving}
              />
            </label>
            <div className="profile-actions">
              <button 
                type="button" 
                onClick={() => onNavigate('home')} 
                className="ghost"
                disabled={saving}
              >
                Voltar
              </button>
              <button type="submit" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Profile
