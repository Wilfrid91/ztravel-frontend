import { useState, useEffect, useCallback } from 'react'
import axios from '../utils/axiosInstance'
import styles from '../styles/ResetPassword.module.css'
import { toast } from 'react-toastify'
import { useAlert } from '../hooks/useAlert'

const ForgotPassword = () => {
  const { loading, setLoading, setSuccess, hideAlert } = useAlert()

  const [form, setForm] = useState({
    email: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    hideAlert()
    setLoading(true)

    try {
      const { data } = await axios.post('/api/v1/auth/forgot-password', form)
      //console.log(data.msg)
      setSuccess(true)
      setForm({ email: '' })
      toast.success(data.msg || 'Soumission réussie !')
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
            <input
              className={styles.input}
              type='email'
              name='email'
              placeholder='Votre adresse e-mail'
              onChange={handleChange}
            />
            <button className={styles.btnBlock} type='submit'>
              Envoyer
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
export default ForgotPassword
