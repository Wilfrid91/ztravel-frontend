import { useState } from 'react'
import axios from '../utils/axiosInstance'
import styles from '../styles/ResetPassword.module.css'
import { toast } from 'react-toastify'
import { useLocation, useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'

const ResetPassword = () => {
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    password: '',
  })

  // À chaque frappe : handleChange met à jour form.password, mais c'est le navigateur qui gère la valeur affichée dans l'input.
  // Si tu ajoutes : value={form.password}, alors le champ devient contrôlé par React.
  // L'avantage est que la source de vérité est toujours : form.password
  // Par exemple, si tu fais : setForm({ password: '' }), le champ se vide automatiquement.
  // Sans value, si tu fais : setForm({ password: '' }), l'input peut continuer d'afficher l'ancienne valeur.

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const params = new URLSearchParams(location.search)

  const token = params.get('token')
  const email = params.get('email')

  //console.log(email, token)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data } = await axios.post('/api/v1/auth/reset-password', {
        password: form.password,
        email,
        token,
      })

      setForm({ password: '' })
      toast.success(data.msg || 'Soumission réussie !')
      navigate('/login')
    } catch (err) {
      const msg = err.response?.data?.msg || 'Une erreur est survenue'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.left}>
        <h2 className={styles.title}>Bienvenue sur simudouane.com</h2>
      </div>
      <div className={styles.right}>
        <div>
          <form
            className={loading ? styles.formLoading : ''}
            onSubmit={handleSubmit}
          >
            <div className={styles.passwordContainer}>
              <input
                className={styles.input}
                type={showPassword ? 'text' : 'password'}
                name='password'
                placeholder='Nouveau mot de passe'
                value={form.password}
                onChange={handleChange}
              />
              <button
                type='button'
                className={styles.eyeButton}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                }
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            <button className={styles.btnBlock} type='submit'>
              Enregistrer
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
export default ResetPassword
