import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from '../utils/axiosInstance'
import GuideRenderer from './components/GuideRendererV1'
import ProductForm from './ProductForm'
import VehicleForm from './VehicleForm'
import Header from './HeaderMetier'
import Footer from './Footer'
import Sidebar from './Sidebar'
import { simulatorMenuItems } from '../data/simulatorMenus'
import styles from '../styles/AVDSimulator.module.css'

// ---------- Classes de gestion ----------
const ProductManager = {
  create() {
    return {
      nom: '',
      description: '',
      longueurCm: '',
      largeurCm: '',
      hauteurCm: '',
      poidsKg: '',
      quantity: '',
      numberOfBox: '',
      prix: '',
      prixTotal: 0,
      photo: null,
      devise: 'EUR',
    }
  },

  computeTotal(item) {
    item.prixTotal =
      (parseFloat(item.prix) || 0) * (parseFloat(item.quantity) || 0)

    return item.prixTotal
  },
}

const VehicleManager = {
  create() {
    return {
      type: '',
      marque: '',
      kilometrage: '',
      puissanceFiscal: '',
      moisPremiereImmatriculation: '',
      anneePremiereImmatriculation: '',
      motorisation: '',
      description: '',
      longueurCm: '',
      largeurCm: '',
      hauteurCm: '',
      poidsKg: '',
      quantity: '',
      prix: '',
      prixTotal: 0,
      photo: null,
      devise: 'EUR',
    }
  },
  computeTotal(item) {
    item.prixTotal =
      (parseFloat(item.prix) || 0) * (parseFloat(item.quantity) || 0)
  },
  validate(item) {
    const required = [
      'type',
      'marque',
      'description',
      'puissanceFiscal',
      'moisPremiereImmatriculation',
      'anneePremiereImmatriculation',
      'motorisation',
      'kilometrage',
      'longueurCm',
      'largeurCm',
      'hauteurCm',
      'poidsKg',
      'quantity',
      'prixTotal',
      'devise',
      'photo',
    ]
    return required.filter(
      (field) =>
        !item[field] ||
        (typeof item[field] === 'string' && !item[field].trim()),
    )
  },
}

const ShippingManager = {
  create() {
    return {
      oceanFreight: '',
      insurance: '',
      devise: 'EUR',
      incoterm: '',
      otherCharges: 0,
      freeOnBoardFromOriginatePort: 0,
      totalOperatingCost: 0,
      pays: '',
    }
  },
  update(state, field, value) {
    state[field] = value
  },
  reset() {
    return this.create()
  },
  validate(state) {
    const required = ['devise', 'incoterm', 'pays']
    return required.filter(
      (field) =>
        !state[field] ||
        (typeof state[field] === 'string' && !state[field].trim()),
    )
  },
}

/**
 * Ne connaît que items les véhicules et Produits. Il n'a aucune référence vers shipping.
 * @param {*} Manager
 * @returns
 */
function useList(Manager) {
  //const manager = new Manager() -> Quand c'est une classe
  const manager = Manager // Objet
  const [items, setItems] = useState([manager.create()])
  const add = () => setItems([...items, manager.create()])
  const remove = (index) => {
    if (items.length === 1) return
    setItems(items.filter((_, i) => i !== index))
  }

  /*const update = (index, field, value) => {
    const newItems = [...items]
    // Cas spécial : devise du premier produit
    if (field === 'devise' && index === 0) {
      newItems.forEach((item) => {
        item.devise = value
        if (manager.computeTotal) manager.computeTotal(item)
      })
    } else {
      newItems[index][field] = value
      if (manager.computeTotal) manager.computeTotal(newItems[index])
    }
    setItems(newItems)
  } */

  const update = useCallback(
    (index, field, value) => {
      setItems((prev) => {
        const newItems = [...prev]

        if (field === 'devise' && index === 0) {
          newItems.forEach((item) => {
            item.devise = value
            manager.computeTotal?.(item)
          })
        } else {
          newItems[index] = {
            ...newItems[index],
            [field]: value,
          }

          manager.computeTotal?.(newItems[index])
        }

        return newItems
      })
    },
    [manager],
  )

  const reset = () => setItems([manager.create()])
  const validate = (items) => {
    if (!manager.validate) return []
    const errors = []
    items.forEach((item, index) => {
      const fields = manager.validate(item)
      if (fields.length > 0)
        errors.push({
          index,
          message: `Élément ${index + 1} : champs manquants → ${fields.join(', ')}`,
        })
    })
    return errors
  }
  return { items, add, remove, update, reset, validate }
}

// ---------- Composant principal ----------
const AVDSimulator = () => {
  //console.log('🟣 Parent render')
  //console.log('AVDSimulator mounted')
  const navigate = useNavigate()

  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('TAB1')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [tab1Data, setTab1Data] = useState([])
  const [tab2Data, setTab2Data] = useState([])
  const [tab3Data, setTab3Data] = useState([])
  const blobUrlsRef = useRef([]) // Pour fixer le bug connu de Chrome : le visualiseur PDF intégré affiche bien le blob, mais quand

  const {
    items: products,
    add: addProduct,
    remove: removeProduct,
    update: updateProduct,
    reset: resetProducts,
    validate: validateProducts,
  } = useList(ProductManager)

  const {
    items: vehicles,
    add: addVehicle,
    remove: removeVehicle,
    update: updateVehicle,
    reset: resetVehicles,
    validate: validateVehicles,
  } = useList(VehicleManager)

  const shippingManager = ShippingManager
  //const [shipping, setShipping] = useState(shippingManager.create())
  const [shipping, setShipping] = useState(() => shippingManager.create())

  const MAX_FILE_SIZE = 2 * 1024 * 1024 // MAX FILE SIZE

  const closeSidebar = () => setSidebarOpen(false)

  //const fileRefs = useRef([])
  const formRef = useRef(null)

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  // TAB1 - Guide utilisateur
  useEffect(() => {
    if (!user) return
    let isMounted = true
    const fetchTab1 = async () => {
      setLoading(true)
      try {
        const response = await axios.get('/api/v1/business/user-guide')
        let tab1AVDSimulator = null

        // Cas 2 : API → { title, image, sections }
        if (response.data?.sections) {
          tab1AVDSimulator = response.data
        }
        if (isMounted) {
          setTab1Data(tab1AVDSimulator)
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchTab1()
    return () => {
      isMounted = false
    }
  }, [user])

  // TAB2
  useEffect(() => {
    if (!user) return
    let isMounted = true
    const fetchTab2 = async () => {
      setLoading(true)
      try {
        const response = await axios.get('/api/v1/business/simulator-tab2')
        if (process.env.REACT_APP_MODE === 'development') {
          console.log(
            'Récupération des données de TAB2 AVD simulator',
            response.data,
          )
        }
        let tab2AVDSimulator = null

        // Cas 2 : API → { title, image, sections }
        if (response.data?.sections) {
          tab2AVDSimulator = response.data
        }
        if (isMounted) {
          setTab2Data(tab2AVDSimulator)
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchTab2()
    return () => {
      isMounted = false
    }
  }, [user])

  // TAB3
  useEffect(() => {
    if (!user) return
    let isMounted = true
    const fetchTab3 = async () => {
      setLoading(true)
      try {
        const response = await axios.get('/api/v1/business/simulator-tab3')
        if (process.env.REACT_APP_MODE === 'development') {
          console.log(
            'Récupération des données de TAB3 AVD simulator',
            response.data,
          )
        }

        let tab3AVDSimulator = null

        // Cas 2 : API → { title, image, sections }
        if (response.data?.sections) {
          tab3AVDSimulator = response.data
        }

        if (isMounted) {
          setTab3Data(tab3AVDSimulator)
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchTab3()
    return () => {
      isMounted = false
    }
  }, [user])

  /**
   * Gère la sauvegarde du pdf durablement
   *  ne révoquer qu'au moment où la page se ferme
   */
  useEffect(() => {
    const revokeAll = () => {
      blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
      blobUrlsRef.current = []
    }
    window.addEventListener('beforeunload', revokeAll)
    return () => {
      window.removeEventListener('beforeunload', revokeAll)
      revokeAll()
    }
  }, [])

  const calculateTotals = (items, shipping) => {
    const totalItems = items.reduce(
      (sum, item) => sum + Number(item.prixTotal || 0),
      0,
    )
    const oceanFreight = Number(shipping.oceanFreight) || 0
    const insurance = Number(shipping.insurance) || 0
    const otherCharges = Number(shipping.otherCharges) || 0
    return {
      totalItems,
      oceanFreight,
      insurance,
      otherCharges: otherCharges,
      fob: totalItems,
      total: totalItems + oceanFreight + insurance,
    }
  }

  // TOTAUX DES PRODUITS ET VEHICULES
  const productTotals = calculateTotals(products, shipping)
  const vehicleTotals = calculateTotals(vehicles, shipping)

  /**
   * Impression au format PDF des droits de douane des produits
   */
  const handleGenerateProductPDF = async () => {
    const errors = validateProducts(products)
    if (errors.length > 0) {
      toast.error(
        `Champs manquants :\n${errors.map((e) => e.message).join('\n')}`,
      )
      return
    }
    const shippingErrors = shippingManager.validate(shipping)
    if (shippingErrors.length > 0) {
      toast.error(`Champs manquants : ${shippingErrors.join(', ')}`)
      return
    }
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append(
        'products',
        JSON.stringify(products.map((p) => ({ ...p, photo: undefined }))),
      )

      formData.append(
        'shipping',
        JSON.stringify({
          ...shipping,
          freeOnBoardFromOriginatePort: productTotals.fob,
          totalOperatingCost: productTotals.total,
        }),
      )
      products.forEach((p, i) => {
        if (p.photo && p.photo.size <= MAX_FILE_SIZE)
          formData.append(`photo_${i}`, p.photo)
      })
      // Send request to server
      const response = await axios.post(
        '/api/v1/business/product/generatepdf',
        formData,
        { withCredentials: true, responseType: 'blob' },
      )

      // Affichage du PDF dans un nouvel onglet (PC) / visualiseur natif (mobile)
      const pdfBlob = response.data
      const pdfUrl = URL.createObjectURL(pdfBlob)

      // Affichage du PDF dans un nouvel onglet (PC) / visualiseur natif (mobile)
      const link = document.createElement('a')
      link.href = pdfUrl
      link.download = 'Liste-de-produits.pdf' // ← sauvegarde auto partout
      document.body.appendChild(link)
      link.click()
      link.remove()

      toast.success('✅ PDF généré !')

      resetProducts()
      setShipping(shippingManager.reset())

      // Réinitialiser les champs file - querySelectorAll renvoie une NodeList, qui a un forEach.
      formRef.current
        .querySelectorAll('input[type="file"]')
        .forEach((input) => {
          input.value = null
        })
    } catch (err) {
      console.error('Erreur handleGenerateProductPDF :', err)
      if (err.response?.status === 403) {
        toast.info(
          'Votre simulation gratuite a déjà été utilisée. Créez un compte pour continuer.',
        )
        navigate('/register') // proposer un COMPTE
      } else if (err.response?.status === 500) {
        toast.info('Tous les produits doivent avoir la même devise')
      } else {
        toast.error(err.response?.data?.msg || 'Erreur')
      }
    } finally {
      setLoading(false)
    }
  }

  /**
   * Impression au format PDF des droits de douane des véhicules
   */
  const handleGenerateVehiclePDF = async () => {
    const errors = validateVehicles(vehicles)
    if (errors.length > 0) {
      toast.error(
        `Champs manquants :\n${errors.map((e) => e.message).join('\n')}`,
      )
      return
    }

    const shippingErrors = shippingManager.validate(shipping)
    if (shippingErrors.length > 0) {
      toast.error(`Champs manquants : ${shippingErrors.join(', ')}`)
      return
    }

    // ⭐ Correction : enrichir shipping AVANT l'appel PDF
    shipping.freeOnBoardFromOriginatePort = vehicleTotals.fob
    shipping.totalOperatingCost = vehicleTotals.total
    shipping.otherCharges = vehicleTotals.otherCharges

    setLoading(true)

    try {
      // Ouvrir l'onglet immédiatement pendant l'action utilisateur
      const formData = new FormData()

      formData.append(
        'vehicles',
        JSON.stringify(vehicles.map((v) => ({ ...v, photo: undefined }))),
      )

      formData.append('shipping', JSON.stringify(shipping))

      vehicles.forEach((v, i) => {
        if (v.photo && v.photo.size <= MAX_FILE_SIZE)
          formData.append(`photo_${i}`, v.photo)
      })

      const response = await axios.post(
        '/api/v1/business/vehicle/generatepdf',
        formData,
        { withCredentials: true, responseType: 'blob' },
      )

      const pdfBlob = response.data
      const pdfUrl = URL.createObjectURL(pdfBlob)

      // Affichage du PDF dans un nouvel onglet (PC) / visualiseur natif (mobile)
      const link = document.createElement('a')
      link.href = pdfUrl
      link.download = 'Liste-de-vehicules.pdf' // ← sauvegarde auto partout
      document.body.appendChild(link)
      link.click()
      link.remove()

      toast.success('✅ PDF généré avec succès !')
      // Réinitialiser les véhicules
      resetVehicles()

      // Réinitialiser le shipping
      setShipping(shippingManager.reset())

      // Réinitialiser les champs file
      formRef.current
        .querySelectorAll('input[type="file"]')
        .forEach((input) => {
          input.value = null
        })

      // Ne pas révoquer pdfUrl immédiatement :
      // le navigateur peut encore être en train de charger le PDF.
    } catch (err) {
      let errorData = err.response?.data

      // Axios retourne un Blob même lorsque le serveur envoie du JSON
      if (errorData instanceof Blob) {
        try {
          const text = await errorData.text()
          errorData = JSON.parse(text)
        } catch (parseError) {
          console.error('Erreur lecture du message serveur :', parseError)
          errorData = null
        }
      }
      // Autres erreurs
      toast.error(
        errorData?.msg ||
          'Une erreur est survenue pendant la génération du PDF.',
      )

      // Simulation gratuite déjà utilisée
      if (err.response?.status === 403) {
        toast.info(
          'Votre simulation gratuite a déjà été utilisée. Créez un compte pour continuer.',
        )
        navigate('/register') // proposer un COMPTE
        return
      }
      // Gestion des messages d'erreurs des véhicule non éligible à l'importation...
      const message =
        err.response?.data?.msg ||
        'Une erreur est survenue lors de la génération du PDF.'

      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB1':
        return <GuideRenderer data={tab1Data} error={error} />
      case 'TAB2':
        return (
          <>
            <GuideRenderer data={tab2Data} error={error} />
            <ProductForm
              ref={formRef}
              products={products}
              onUpdate={updateProduct}
              onAdd={addProduct}
              onRemove={removeProduct}
              shipping={shipping}
              onShippingUpdate={(field, value) => {
                shippingManager.update(shipping, field, value)
                setShipping({ ...shipping })
              }}
              totals={productTotals}
              onSubmit={handleGenerateProductPDF}
              loading={loading}
            />
          </>
        )
      case 'TAB3':
        return (
          <>
            <GuideRenderer data={tab3Data} error={error} />
            <VehicleForm
              ref={formRef}
              vehicles={vehicles}
              onUpdate={updateVehicle}
              onAdd={addVehicle}
              onRemove={removeVehicle}
              shipping={shipping}
              onShippingUpdate={(field, value) => {
                shippingManager.update(shipping, field, value)
                setShipping({ ...shipping })
              }}
              totals={vehicleTotals}
              onSubmit={handleGenerateVehiclePDF}
              loading={loading}
            />
          </>
        )
      default:
        return <div>Onglet non trouvé</div>
    }
  }

  return (
    <div className={styles.avdSimulatorLayout}>
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div
        className={`${styles.overlay} ${sidebarOpen ? styles.overlayActive : ''}`}
        onClick={closeSidebar}
      />
      <div className={styles.layoutWrapper}>
        <Sidebar
          items={simulatorMenuItems}
          activeNav={activeTab}
          setActiveNav={setActiveTab}
          sidebarOpen={sidebarOpen}
          onClose={closeSidebar}
          className={styles.sidebar}
        />

        {/* Colonne droite */}
        <main className={styles.mainContent}>{renderTabContent()}</main>
      </div>
      <Footer />
    </div>
  )
}

export default AVDSimulator
