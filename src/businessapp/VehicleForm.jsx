import { forwardRef, useEffect, useRef, useState } from 'react'
import styles from '../styles/VehicleForm.module.css'

const VehicleForm = forwardRef(
  (
    {
      vehicles,
      onUpdate,
      onAdd,
      onRemove,
      shipping,
      onShippingUpdate,
      totals,
      onSubmit,
      loading,
    },
    ref,
  ) => {
    // =========================================================
    // REFS
    // =========================================================

    // Réservé aux input[type="file"]
    const fileRefs = useRef([])

    // Refs des champs pour focus automatique sur la première erreur
    const fieldRefs = useRef({})

    // =========================================================
    // STATES
    // =========================================================
    const [submitted, setSubmitted] = useState(false)

    /*
     * touched[index][field] = true
     *
     * Permet de ne pas afficher les erreurs immédiatement.
     */
    const [touched, setTouched] = useState({})
    /*
     * Erreurs de validation :
     *
     * {
     *   0: {
     *     marque: 'La marque est obligatoire',
     *     prix: 'Le prix est obligatoire'
     *   }
     * }
     */
    const [fieldErrors, setFieldErrors] = useState({})

    const [shippingErrors, setShippingErrors] = useState({})

    const [shippingTouched, setShippingTouched] = useState({})

    // =========================================================
    // CONSTANTES
    // =========================================================

    const CURRENT_YEAR = new Date().getFullYear()
    const VALID_TYPES = ['Neuf', 'Occasion']
    const VALID_MOTORIZATIONS = ['Essence', 'Diesel', 'Hybride', 'Electrique']
    const VALID_CURRENCIES = ['EUR', 'USD', 'CAD', 'CHF', 'GBP', 'XOF', 'XAF']
    const VALID_INCOTERMS = ['EXW', 'FOB', 'CIF', 'CFR']
    const VALID_COUNTRIES = ['BJ', 'CI', 'TG', 'GH', 'SN']
    const VALID_VEHICLE_FAMILIES = ['Tourisme', 'Utilitaire', 'Poids lourd']

    const years = Array.from({ length: 30 }, (_, i) => CURRENT_YEAR - i)
    const months = [
      { value: 1, label: 'Janvier' },
      { value: 2, label: 'Février' },
      { value: 3, label: 'Mars' },
      { value: 4, label: 'Avril' },
      { value: 5, label: 'Mai' },
      { value: 6, label: 'Juin' },
      { value: 7, label: 'Juillet' },
      { value: 8, label: 'Août' },
      { value: 9, label: 'Septembre' },
      { value: 10, label: 'Octobre' },
      { value: 11, label: 'Novembre' },
      { value: 12, label: 'Décembre' },
    ]

    const jours = Array.from({ length: 31 }, (_, i) => i + 1)

    // =========================================================
    // HELPERS
    // =========================================================

    const setFieldRef = (key, element) => {
      if (element) {
        fieldRefs.current[key] = element
      }
    }

    const getFieldValue = (vehicle, field) => {
      return String(vehicle?.[field] ?? '').trim()
    }

    const isValidCurrency = (value) => {
      return VALID_CURRENCIES.includes(value)
    }

    const isValidIncoterm = (value) => {
      return !value || VALID_INCOTERMS.includes(value)
    }

    const isValidCountry = (value) => {
      return !value || VALID_COUNTRIES.includes(value)
    }

    // =========================================================
    // VALIDATION D'UN CHAMP
    // =========================================================

    const validateField = (vehicle, field) => {
      if (!vehicle) {
        return ''
      }
      console.log('vehicle.type :', vehicle.type)
      console.log('VALID_TYPES :', VALID_TYPES)
      console.log('vehicle.vehicleType :', vehicle.vehicleType)
      console.log('VALID_VEHICLE_FAMILIES :', VALID_VEHICLE_FAMILIES)

      switch (field) {
        case 'type': {
          if (!VALID_TYPES.includes(vehicle.type)) {
            return 'Veuillez sélectionner le type du véhicule.'
          }

          return ''
        }
        case 'marque': {
          const value = getFieldValue(vehicle, 'marque')

          if (!value) {
            return 'La marque est obligatoire.'
          }

          if (value.length < 2) {
            return 'La marque doit contenir au moins 2 caractères.'
          }

          if (value.length > 100) {
            return 'La marque ne peut pas dépasser 100 caractères.'
          }

          return ''
        }
        case 'kilometrage': {
          const value = getFieldValue(vehicle, 'kilometrage')

          if (!value) {
            return 'Le kilométrage est obligatoire.'
          }

          const km = Number(value)

          if (!Number.isInteger(km)) {
            return 'Le kilométrage doit être un nombre entier.'
          }

          if (km < 0 || km > 1000000) {
            return 'Le kilométrage doit être compris entre 0 et 1 000 000 km.'
          }

          return ''
        }
        case 'puissanceFiscal': {
          const value = getFieldValue(vehicle, 'puissanceFiscal')

          if (!value) {
            return 'La puissance fiscale est obligatoire.'
          }

          const cv = Number(value)

          if (Number.isNaN(cv)) {
            return 'La puissance fiscale doit être un nombre.'
          }

          if (cv < 1 || cv > 50) {
            return 'La puissance fiscale doit être comprise entre 1 et 50 CV.'
          }

          return ''
        }
        case 'joursPremiereImmatriculation': {
          const value = getFieldValue(vehicle, 'moisPremiereImmatriculation')
          if (!value) {
            return 'Le jour de première mise en circulation est obligatoire..'
          }

          // "select" stocke Number(e.target.value), donc la valeur est un nombre (1 à 12)
          const jours = Number(value)

          if (!Number.isInteger(jours)) {
            return 'Le jour doit être un nombre entier.'
          }

          if (jours < 1 || jours > 31) {
            return 'Le jour doit être compris entre 1 et 31.'
          }
          return ''
        }
        case 'moisPremiereImmatriculation': {
          const value = getFieldValue(vehicle, 'moisPremiereImmatriculation')
          if (!value) {
            return 'Le mois de première mise en circulation est obligatoire..'
          }

          // "select" stocke Number(e.target.value), donc la valeur est un nombre (1 à 12)
          const mois = Number(value)

          if (!Number.isInteger(mois)) {
            return 'Le mois doit être un nombre entier.'
          }

          if (mois < 1 || mois > 12) {
            return 'Le mois doit être compris entre 1 et 12.'
          }
          return ''
        }

        case 'anneePremiereImmatriculation': {
          const value = getFieldValue(vehicle, 'anneePremiereImmatriculation')

          if (!value) {
            return "L'année de première mise en circulation est obligatoire."
          }

          const year = Number(value)
          if (!Number.isInteger(year)) {
            return "L'année doit être un nombre entier."
          }

          if (year < 1900 || year > CURRENT_YEAR) {
            return `L'année doit être comprise entre 1900 et ${CURRENT_YEAR}.`
          }

          // Validation métier : mois futur sur l'année en cours
          const mois = Number(
            getFieldValue(vehicle, 'moisPremiereImmatriculation'),
          )
          if (
            year === CURRENT_YEAR &&
            mois &&
            mois > new Date().getMonth() + 1
          ) {
            return 'La date de première mise en circulation ne peut pas être dans le futur.'
          }
          return ''
        }

        case 'motorisation': {
          if (!VALID_MOTORIZATIONS.includes(vehicle.motorisation)) {
            return 'Veuillez sélectionner une motorisation.'
          }
          return ''
        }

        case 'vehicleType': {
          if (!VALID_VEHICLE_FAMILIES.includes(vehicle.vehicleType)) {
            return 'Veuillez sélectionner une famille de véhicule.'
          }
          return ''
        }

        case 'longueurCm': {
          const value = getFieldValue(vehicle, 'longueurCm')

          if (!value) {
            return 'La longueur est obligatoire.'
          }

          const length = Number(value)

          if (!Number.isInteger(length)) {
            return 'La longueur doit être un nombre entier.'
          }

          if (length < 50 || length > 2000) {
            return 'La longueur doit être comprise entre 50 et 2000 cm.'
          }

          return ''
        }
        case 'largeurCm': {
          const value = getFieldValue(vehicle, 'largeurCm')

          if (!value) {
            return 'La largeur est obligatoire.'
          }

          const width = Number(value)

          if (!Number.isInteger(width)) {
            return 'La largeur doit être un nombre entier.'
          }

          if (width < 50 || width > 2000) {
            return 'La largeur doit être comprise entre 50 et 2000 cm.'
          }

          return ''
        }
        case 'hauteurCm': {
          const value = getFieldValue(vehicle, 'hauteurCm')

          if (!value) {
            return 'La hauteur est obligatoire.'
          }

          const height = Number(value)

          if (!Number.isInteger(height)) {
            return 'La hauteur doit être un nombre entier.'
          }

          if (height < 50 || height > 2000) {
            return 'La hauteur doit être comprise entre 50 et 2000 cm.'
          }

          return ''
        }
        case 'poidsKg': {
          const value = getFieldValue(vehicle, 'poidsKg')

          if (!value) {
            return 'Le poids est obligatoire.'
          }

          const weight = Number(value)

          if (!Number.isInteger(weight)) {
            return 'Le poids doit être un nombre entier.'
          }

          if (weight < 100 || weight > 30000) {
            return 'Le poids doit être compris entre 100 et 30 000 kg.'
          }

          return ''
        }
        case 'quantity': {
          const value = getFieldValue(vehicle, 'quantity')

          if (!value) {
            return 'La quantité est obligatoire.'
          }

          const quantity = Number(value)

          if (!Number.isInteger(quantity)) {
            return 'La quantité doit être un nombre entier.'
          }

          if (quantity < 1 || quantity > 100) {
            return 'La quantité doit être comprise entre 1 et 100.'
          }

          return ''
        }
        case 'prix': {
          const value = getFieldValue(vehicle, 'prix')

          if (!value) {
            return "Le prix d'achat est obligatoire."
          }

          const price = Number(value)

          if (Number.isNaN(price)) {
            return 'Le prix doit être un nombre valide.'
          }

          if (price < 0) {
            return 'Le prix ne peut pas être négatif.'
          }

          return ''
        }
        case 'devise': {
          if (!isValidCurrency(vehicle.devise)) {
            return 'Veuillez sélectionner une devise.'
          }

          return ''
        }
        case 'photo': {
          if (!vehicle.photo) {
            return 'La photo du véhicule est obligatoire.'
          }

          const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg']

          if (
            vehicle.photo.type &&
            !allowedTypes.includes(vehicle.photo.type)
          ) {
            return 'Format invalide. Utilisez uniquement PNG ou JPG.'
          }

          const maxSize = 2 * 1024 * 1024

          if (vehicle.photo.size && vehicle.photo.size > maxSize) {
            return 'La photo ne doit pas dépasser 2 MB.'
          }

          return ''
        }
        default:
          return ''
      }
    }

    // =========================================================
    // VALIDATION COMPLETE D'UN VÉHICULE
    // =========================================================

    const validateVehicle = (vehicle) => {
      const fields = [
        'type',
        'marque',
        'kilometrage',
        'puissanceFiscal',
        'anneeFabrication', // <uniquement pour Vehicue neuf du Togo
        'joursPremiereImmatriculation',
        'moisPremiereImmatriculation',
        'anneePremiereImmatriculation',
        'motorisation',
        'vehicleType',
        'longueurCm',
        'largeurCm',
        'hauteurCm',
        'poidsKg',
        'quantity',
        'prix',
        'devise',
        'photo',
      ]

      const errors = {}

      fields.forEach((field) => {
        const error = validateField(vehicle, field)

        if (error) {
          errors[field] = error
        }
      })

      return errors
    }

    // =========================================================
    // SHIPPING VALIDATION
    // =========================================================
    const validateShippingField = (shipping, field) => {
      if (!shipping) {
        return ''
      }
      switch (field) {
        case 'oceanFreight': {
          const value = getFieldValue(shipping, 'oceanFreight')

          if (value === '' || value === null || value === undefined) {
            return 'Le prix du fret maritime est obligatoire.'
          }

          const oceanFreight = Number(value)

          if (Number.isNaN(oceanFreight)) {
            return 'Le prix du fret maritime doit être un nombre valide.'
          }

          if (oceanFreight <= 0) {
            return 'Le prix du fret maritime doit être supérieur à 0.'
          }

          return ''
        }

        case 'insurance': {
          const value = getFieldValue(shipping, 'insurance')

          if (value === '' || value === null || value === undefined) {
            return "Le prix de l'assurance est obligatoire."
          }

          const insurance = Number(value)

          if (Number.isNaN(insurance)) {
            return "L'assurance doit être un nombre valide."
          }

          if (insurance <= 0) {
            return "L'assurance doit être supérieure à 0."
          }
          return ''
        }

        default:
          return ''
      }
    }

    const validateShipping = () => {
      const errors = {}

      if (!isValidCurrency(shipping?.devise)) {
        errors.devise = 'Veuillez sélectionner une devise pour le transport.'
      }

      if (!isValidIncoterm(shipping?.incoterm)) {
        errors.incoterm = 'Incoterm invalide.'
      }

      if (!isValidCountry(shipping.pays)) {
        errors.pays = 'Pays invalide.'
      }

      const fields = ['insurance', 'oceanFreight']

      fields.forEach((field) => {
        const error = validateShippingField(shipping, field)
        if (error) {
          errors[field] = error
        }
      })

      return errors
    }

    // =========================================================
    // TOUCHED
    // =========================================================

    const markTouched = (index, field) => {
      setTouched((previous) => ({
        ...previous,
        [index]: {
          ...(previous[index] || {}),
          [field]: true,
        },
      }))

      // Valider le champ du véhicule
      const error = validateField(vehicles[index], field)
      setFieldErrors((previous) => {
        const vehicleErrors = {
          ...(previous[index] || {}),
        }

        if (error) {
          vehicleErrors[field] = error
        } else {
          delete vehicleErrors[field]
        }

        return {
          ...previous,
          [index]: vehicleErrors,
        }
      })
    }

    const markShippingTouched = (field) => {
      console.log('TOUCHED FIELD', field)
      setShippingTouched((previous) => ({
        ...previous,
        [field]: true,
      }))

      const errors = validateShipping()

      setShippingErrors((previous) => ({
        ...previous,
        [field]: errors[field] || undefined,
      }))
    }

    // =========================================================
    // VALIDATION APRÈS MODIFICATION
    // =========================================================
    useEffect(() => {
      if (!submitted) {
        return
      }

      const newErrors = {}

      vehicles.forEach((vehicle, index) => {
        const errors = validateVehicle(vehicle)

        if (Object.keys(errors).length > 0) {
          newErrors[index] = errors
        }
      })

      setFieldErrors(newErrors)
    }, [vehicles, submitted])

    // =========================================================
    // HANDLE CHANGE
    // =========================================================
    /**
     * handleFieldChange(0, 'devise', 'EUR')
     * index = 0 → vehicule 1
     * field = 'devise'
     * value = 'EUR'
     * 
     * AVDSimulator
            ↓
          VehicleForm
            ↓
          handleFieldChange()
            ↓
          onUpdate()
            ↓
          updateVehicle()
            ↓
          useList(VehicleManager)

      * 1) updateVehicle est une fonction retournée par ton hook useList.
      * 2) Tu la passes à VehicleForm -> onUpdate === updateVehicle
      * 3) Quand l'utilisateur modifie un champ : handleFieldChange(0, 'devise', 'EUR') devient en réalité : updateVehicle(0, 'devise', 'EUR');
      * 4) Le vrai travail est fait dans updateVehicle
     */
    const handleFieldChange = (index, field, value) => {
      onUpdate(index, field, value)

      // Si la devise du produit 1 change
      if (index === 0 && field === 'devise') {
        // Mise à jour des autres véhicules
        vehicles.forEach((_, i) => {
          if (i !== 0) {
            onUpdate(i, 'devise', value)
          }
        })

        // Mise à jour du shipping
        onShippingUpdate('devise', value)
      }

      /*
       * Si le champ avait déjà été touché,
       * on le revalide immédiatement.
       */
      if (touched[index]?.[field]) {
        const vehicle = {
          ...vehicles[index],
          [field]: value,
        }

        const error = validateField(vehicle, field)

        setFieldErrors((previous) => ({
          ...previous,
          [index]: {
            ...(previous[index] || {}),
            ...(error ? { [field]: error } : { [field]: undefined }),
          },
        }))
      }

      // Véhicule avec la nouvelle valeur
      const updatedVehicle = {
        ...vehicles[index],
        [field]: value,
      }

      // Vérification de la date de première immatriculation
      if (
        field === 'moisPremiereImmatriculation' ||
        field === 'anneePremiereImmatriculation'
      ) {
        const mois = Number(
          field === 'moisPremiereImmatriculation'
            ? value
            : vehicles.moisPremiereImmatriculation,
        )

        const annee = Number(
          field === 'anneePremiereImmatriculation'
            ? value
            : vehicles.anneePremiereImmatriculation,
        )

        if (
          Number.isInteger(mois) &&
          mois >= 1 &&
          mois <= 12 &&
          Number.isInteger(annee) &&
          annee > 0
        ) {
          const nombreJours = new Date(annee, mois, 0).getDate()

          if (Number(vehicles.joursPremiereImmatriculation) > nombreJours) {
            // Réinitialiser le jour dans la même mise à jour d'état
            // que celle du mois ou de l'année.
            // Réinitialiser le jour devenu invalide
            updatedVehicle.joursPremiereImmatriculation = ''

            onUpdate(index, 'joursPremiereImmatriculation', '')

            // Effacer également une éventuelle ancienne erreur
            setFieldErrors((previous) => ({
              ...previous,
              [index]: {
                ...(previous[index] || {}),
                joursPremiereImmatriculation: undefined,
              },
            }))
          }
        }
      }
    }

    // =========================================================
    // SUBMIT
    // =========================================================

    const handleSubmit = (event) => {
      event.preventDefault()

      setSubmitted(true)

      const newErrors = {}

      vehicles.forEach((vehicle, index) => {
        const errors = validateVehicle(vehicle)

        if (Object.keys(errors).length > 0) {
          newErrors[index] = errors
        }
      })

      const shippingErrors = validateShipping()

      setFieldErrors(newErrors)

      const hasVehicleErrors = Object.keys(newErrors).length > 0

      const hasShippingErrors = Object.keys(shippingErrors).length > 0

      if (hasVehicleErrors || hasShippingErrors) {
        /*
         * Marquer tous les champs véhicule comme touchés
         * pour afficher les erreurs.
         */
        const allTouched = {}

        vehicles.forEach((index) => {
          allTouched[index] = {
            type: true,
            marque: true,
            kilometrage: true,
            puissanceFiscal: true,
            anneeFabrication: true, // uniquement pour vehicule neuf du TOGO
            joursPremiereImmatriculation: true,
            moisPremiereImmatriculation: true,
            anneePremiereImmatriculation: true,
            motorisation: true,
            vehicleType: true,
            longueurCm: true,
            largeurCm: true,
            hauteurCm: true,
            poidsKg: true,
            quantity: true,
            prix: true,
            devise: true,
            photo: true,
          }
        })

        setTouched(allTouched)

        /*
         * Focus automatique sur le premier champ invalide.
         */
        const firstVehicleIndex = Object.keys(newErrors)[0]

        if (firstVehicleIndex !== undefined) {
          const firstField = Object.keys(newErrors[firstVehicleIndex])[0]

          const firstRef =
            fieldRefs.current[`${firstVehicleIndex}-${firstField}`]

          if (firstRef) {
            setTimeout(() => {
              firstRef.focus?.()
            }, 50)
          }
        }

        return
      }

      onSubmit()
    }

    // =========================================================
    // ERROR HELPERS
    // =========================================================

    const getError = (index, field) => {
      return fieldErrors[index]?.[field]
    }

    const shouldShowError = (index, field) => {
      return (
        Boolean(getError(index, field)) &&
        Boolean(submitted || touched[index]?.[field])
      )
    }

    const getFieldClass = (index, field) => {
      if (shouldShowError(index, field)) {
        return 'error'
      }

      if (touched[index]?.[field] && !getError(index, field)) {
        return 'valid'
      }

      return ''
    }

    // =========================================================
    // FIELD COMPONENT
    // =========================================================

    const FieldError = ({ index, field }) => {
      if (!shouldShowError(index, field)) {
        return null
      }

      return (
        <span className={styles.fieldErrorMessage} role='alert'>
          {getError(index, field)}
        </span>
      )
    }

    // =========================================================
    // RENDER
    // =========================================================
    const vehicleErrorCount = Object.values(fieldErrors).reduce(
      (total, errors) =>
        total + Object.values(errors || {}).filter(Boolean).length,
      0,
    )

    const shippingErrorCount =
      Object.values(shippingErrors).filter(Boolean).length

    const totalErrorCount = vehicleErrorCount + shippingErrorCount

    return (
      <fieldset className={styles.vehicleForm}>
        {/* =====================================================
                                HEADER
            ====================================================== */}
        <div className={styles.formHeader}>
          <div className={styles.formHeaderIcon}>🚗</div>
          <div>
            <h2>SIMULATEURS DE DROITS DE DOUANE DE VÉHICULES</h2>
            <p>
              Renseignez les caractéristiques de vos véhicules pour calculer les
              droits de douane.
            </p>
          </div>
        </div>
        {/* =====================================================
                              GLOBAL ERROR SUMMARY
            ====================================================== */}
        {submitted && totalErrorCount > 0 && (
          <div className='formErrorSummary' role='alert'>
            <div className='formErrorSummaryTitle'>
              <span>⚠️</span>
              <strong>Vérifiez les informations saisies</strong>
            </div>

            <p>
              {totalErrorCount === 1
                ? 'Un champ nécessite votre attention.'
                : `${totalErrorCount} champs nécessitent votre attention.`}
            </p>

            {/* Erreurs des véhicules */}
            {Object.entries(fieldErrors).map(([index, errors]) => {
              const messages = Object.values(errors || {}).filter(Boolean)

              if (messages.length === 0) return null

              return (
                <div key={index} className='vehicleErrorSummary'>
                  <strong>Véhicule {Number(index) + 1}</strong>

                  <ul>
                    {messages.map((error, errorIndex) => (
                      <li key={errorIndex}>{error}</li>
                    ))}
                  </ul>
                </div>
              )
            })}

            {/* Erreurs d'expédition */}
            {Object.keys(shippingErrors).length > 0 && (
              <div className='vehicleErrorSummary'>
                <strong>Informations d'expédition</strong>

                <ul>
                  {Object.entries(shippingErrors)
                    .filter(([, error]) => Boolean(error))
                    .map(([field, error]) => (
                      <li key={field}>{error}</li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* =====================================================
                              FORM
            ====================================================== */}
        <form
          ref={ref}
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
        >
          {/* ===================================================
                              VEHICLES
              ==================================================== */}

          {vehicles.map((vehicle, index) => {
            const errors = fieldErrors[index] || {}

            const vehicleHasError = submitted && Object.keys(errors).length > 0

            return (
              <div
                key={index}
                className={`${styles.vehicleCard} ${
                  vehicleHasError ? styles.vehicleCardError : ''
                }`}
              >
                {/* =============================================
                                    VEHICLE HEADER
                    ============================================== */}
                <div className={styles.vehicleCardHeader}>
                  <div className={styles.vehicleTitle}>
                    <div className={styles.vehicleNumber}>{index + 1}</div>
                    <div>
                      <h3>VÉHICULE {index + 1}</h3>
                      <p>
                        Informations générales et caractéristiques techniques
                      </p>
                    </div>
                  </div>
                  {vehicleHasError && (
                    <span className={styles.errorBadge}>
                      ⚠️ {Object.keys(errors).length} erreur
                      {Object.keys(errors).length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* =============================================
                                INFORMATIONS GÉNÉRALES
                    ============================================== */}
                <section className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>🚘</div>
                    <div>
                      <h4>INFORMATIONS GÉNÉRALES</h4>
                      <p>Identifiez le véhicule</p>
                    </div>
                  </div>

                  <div className={styles.grid2}>
                    {/* TYPE */}
                    <div className={styles.field}>
                      <label htmlFor={`type-${index}`}>
                        TYPE <span className={styles.required}>*</span>
                      </label>

                      <select
                        id={`type-${index}`}
                        ref={(element) => setFieldRef(`${index}-type`, element)}
                        value={vehicle.type || ''}
                        onChange={(e) =>
                          handleFieldChange(index, 'type', e.target.value)
                        }
                        onBlur={() => markTouched(index, 'type')}
                        className={`${styles.input} ${getFieldClass(index, 'type')}`}
                      >
                        <option value='' disabled>
                          Sélectionner le type
                        </option>
                        <option value='Neuf'>Neuf</option>
                        <option value='Occasion'>Occasion</option>
                      </select>

                      <FieldError index={index} field='type' />
                    </div>

                    {/* MARQUE */}
                    <div className={styles.field}>
                      <label htmlFor={`marque-${index}`}>
                        MARQUE <span className={styles.required}>*</span>
                      </label>
                      <input
                        id={`marque-${index}`}
                        ref={(element) =>
                          setFieldRef(`${index}-marque`, element)
                        }
                        type='text'
                        value={vehicle.marque || ''}
                        onChange={(e) =>
                          handleFieldChange(index, 'marque', e.target.value)
                        }
                        onBlur={() => markTouched(index, 'marque')}
                        placeholder='Ex. Mercedes-Benz'
                        maxLength={100}
                        className={`${styles.input} ${getFieldClass(index, 'marque')}`}
                      />

                      <span className={styles.fieldHint}>
                        2 à 100 caractères
                      </span>

                      <FieldError index={index} field='marque' />
                    </div>

                    {/* ANNÉE + MOIS + JOURS*/}
                    <div className={styles.field}>
                      <label htmlFor={`jours-${index}`}>
                        DATE DE PREMIERE MISE EN CIRCULATION{' '}
                        <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.dateRow}>
                        {' '}
                        {/* ligne flex : jours + mois + année */}
                        <select
                          id={`jours-${index}`}
                          ref={(element) =>
                            setFieldRef(
                              `${index}-joursPremiereImmatriculation`,
                              element,
                            )
                          }
                          value={vehicle.joursPremiereImmatriculation || ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'joursPremiereImmatriculation',
                              Number(e.target.value),
                            )
                          }
                          onBlur={() =>
                            markTouched(index, 'joursPremiereImmatriculation')
                          }
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'joursPremiereImmatriculation',
                          )}`}
                          aria-label='Jour de première mise en circulation'
                        >
                          <option value='' disabled>
                            Jour
                          </option>

                          {jours.map((jour) => (
                            <option key={jour} value={jour}>
                              {jour}
                            </option>
                          ))}
                        </select>
                        <select
                          id={`mois-${index}`}
                          ref={(element) =>
                            setFieldRef(
                              `${index}-moisPremiereImmatriculation`,
                              element,
                            )
                          }
                          value={vehicle.moisPremiereImmatriculation || ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'moisPremiereImmatriculation',
                              Number(e.target.value),
                            )
                          }
                          onBlur={() =>
                            markTouched(index, 'moisPremiereImmatriculation')
                          }
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'moisPremiereImmatriculation',
                          )}`}
                          aria-label='Mois de première mise en circulation'
                        >
                          <option value='' disabled>
                            Mois
                          </option>

                          {months.map((mois) => (
                            <option key={mois.value} value={mois.value}>
                              {mois.label}
                            </option>
                          ))}
                        </select>
                        <select
                          id={`annee-${index}`}
                          ref={(element) =>
                            setFieldRef(
                              `${index}-anneePremiereImmatriculation`,
                              element,
                            )
                          }
                          value={vehicle.anneePremiereImmatriculation || ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'anneePremiereImmatriculation',
                              Number(e.target.value),
                            )
                          }
                          onBlur={() =>
                            markTouched(index, 'anneePremiereImmatriculation')
                          }
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'anneePremiereImmatriculation',
                          )}`}
                          aria-label='Année de première mise en circulation'
                        >
                          <option value='' disabled>
                            Année
                          </option>

                          {years.map((year) => (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          ))}
                        </select>
                      </div>
                      <FieldError
                        index={index}
                        field='joursPremiereImmatriculation'
                      />
                      <FieldError
                        index={index}
                        field='moisPremiereImmatriculation'
                      />
                      <FieldError
                        index={index}
                        field='anneePremiereImmatriculation'
                      />
                    </div>

                    {/* ANNEE DE FABRICATION */}
                    <div className={styles.field}>
                      <label htmlFor={`anneeFabrication-${index}`}>
                        ANNÉE DE FABRICATION (UNIQUEMENT POUR TOGO){' '}
                      </label>
                      <select
                        id={`anneeFabrication-${index}`}
                        ref={(element) =>
                          setFieldRef(`${index}-anneeFabrication`, element)
                        }
                        value={vehicle.anneeFabrication || ''}
                        onChange={(e) =>
                          handleFieldChange(
                            index,
                            'anneeFabrication',
                            Number(e.target.value),
                          )
                        }
                        onBlur={() => markTouched(index, 'anneeFabrication')}
                        className={`${styles.input} ${getFieldClass(
                          index,
                          'anneeFabrication',
                        )}`}
                        aria-label='Année de fabrication'
                      >
                        <option value='' disabled>
                          Année
                        </option>

                        {years.map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                      <FieldError index={index} field='anneeFabrication' />
                    </div>

                    {/* MOTORISATION */}
                    <div className={styles.field}>
                      <label htmlFor={`motorisation-${index}`}>
                        MOTORISATION <span className={styles.required}>*</span>
                      </label>
                      <select
                        id={`motorisation-${index}`}
                        ref={(element) =>
                          setFieldRef(`${index}-motorisation`, element)
                        }
                        value={vehicle.motorisation || ''}
                        onChange={(e) =>
                          handleFieldChange(
                            index,
                            'motorisation',
                            e.target.value,
                          )
                        }
                        onBlur={() => markTouched(index, 'motorisation')}
                        className={`${styles.input} ${getFieldClass(
                          index,
                          'motorisation',
                        )}`}
                      >
                        <option value='' disabled>
                          Sélectionner
                        </option>
                        <option value='Essence'>Essence</option>
                        <option value='Diesel'>Diesel</option>
                        <option value='Hybride'>Hybride</option>
                        <option value='Electrique'>Électrique</option>
                      </select>
                      <FieldError index={index} field='motorisation' />
                    </div>

                    {/* TYPE DE VEHICULE */}
                    <div className={styles.field}>
                      <label htmlFor={`vehicleType-${index}`}>
                        CATÉGORIE DE VÉHICULE{' '}
                        <span className={styles.required}>*</span>
                      </label>
                      <select
                        id={`vehicleType-${index}`}
                        ref={(element) =>
                          setFieldRef(`${index}-vehicleType`, element)
                        }
                        value={vehicle.vehicleType || ''}
                        onChange={(e) =>
                          handleFieldChange(
                            index,
                            'vehicleType',
                            e.target.value,
                          )
                        }
                        onBlur={() => markTouched(index, 'vehicleType')}
                        className={`${styles.input} ${getFieldClass(
                          index,
                          'vehicleType',
                        )}`}
                      >
                        <option value='' disabled>
                          Sélectionner la famille
                        </option>
                        <option value='Tourisme'>
                          Véhicule de tourisme (VP)
                        </option>
                        <option value='Utilitaire'>Véhicule utilitaire</option>
                        <option value='Poids lourd'>Poids lourd</option>
                        <option value='Vehicule special'>
                          Véhicule spécial
                        </option>
                      </select>
                      <FieldError index={index} field='vehicleType' />
                    </div>
                  </div>
                </section>

                {/* =============================================
                                  CARACTÉRISTIQUES
                    ============================================== */}
                <section className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>⚙️</div>
                    <div>
                      <h4>CARACTÉRISTIQUES TECHNIQUES</h4>
                      <p>Dimensions, poids et performances</p>
                    </div>
                  </div>

                  <div className={styles.grid3}>
                    {/* KILOMÉTRAGE */}
                    <div className={styles.field}>
                      <label htmlFor={`kilometrage-${index}`}>
                        KILOMETRAGE <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.inputWithUnit}>
                        <input
                          id={`kilometrage-${index}`}
                          ref={(element) =>
                            setFieldRef(`${index}-kilometrage`, element)
                          }
                          type='number'
                          min='0'
                          max='1000000'
                          step='1'
                          value={vehicle.kilometrage ?? ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'kilometrage',
                              e.target.value,
                            )
                          }
                          onBlur={() => markTouched(index, 'kilometrage')}
                          placeholder='45 000'
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'kilometrage',
                          )}`}
                        />
                        <span className={styles.unit}>km</span>
                      </div>

                      <FieldError index={index} field='kilometrage' />
                    </div>

                    {/* PUISSANCE */}
                    <div className={styles.field}>
                      <label htmlFor={`puissance-${index}`}>
                        PUISSANCE FISCALE{' '}
                        <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.inputWithUnit}>
                        <input
                          id={`puissance-${index}`}
                          ref={(element) =>
                            setFieldRef(`${index}-puissanceFiscal`, element)
                          }
                          type='number'
                          min='1'
                          max='50'
                          step='0.1'
                          value={vehicle.puissanceFiscal ?? ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'puissanceFiscal',
                              e.target.value,
                            )
                          }
                          onBlur={() => markTouched(index, 'puissanceFiscal')}
                          placeholder='7'
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'puissanceFiscal',
                          )}`}
                        />
                        <span className={styles.unit}>CV</span>
                      </div>
                      <FieldError index={index} field='puissanceFiscal' />
                    </div>

                    {/* DESCRIPTION */}
                    <div className={styles.field}>
                      <label htmlFor={`description-${index}`}>
                        DESCRIPTION
                      </label>
                      <input
                        id={`description-${index}`}
                        type='text'
                        value={vehicle.description || ''}
                        onChange={(e) =>
                          handleFieldChange(
                            index,
                            'description',
                            e.target.value,
                          )
                        }
                        placeholder='Description optionnelle'
                        maxLength={500}
                        className={styles.input}
                      />
                      <span className={styles.fieldHint}>
                        Optionnel · 500 caractères maximum
                      </span>
                    </div>
                  </div>

                  {/* DIMENSIONS */}
                  <div className={styles.subSectionTitle}>
                    DIMENSIONS DU VÉHICULE
                  </div>
                  <div className={styles.grid3}>
                    {/* LONGUEUR */}
                    <div className={styles.field}>
                      <label htmlFor={`longueur-${index}`}>
                        LONGUEUR <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.inputWithUnit}>
                        <input
                          id={`longueur-${index}`}
                          ref={(element) =>
                            setFieldRef(`${index}-longueurCm`, element)
                          }
                          type='number'
                          min='50'
                          max='2000'
                          step='1'
                          value={vehicle.longueurCm ?? ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'longueurCm',
                              e.target.value,
                            )
                          }
                          onBlur={() => markTouched(index, 'longueurCm')}
                          placeholder='450'
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'longueurCm',
                          )}`}
                        />
                        <span className={styles.unit}>cm</span>
                      </div>

                      <FieldError index={index} field='longueurCm' />
                    </div>

                    {/* LARGEUR */}
                    <div className={styles.field}>
                      <label htmlFor={`largeur-${index}`}>
                        LARGEUR <span className={styles.required}>*</span>
                      </label>

                      <div className={styles.inputWithUnit}>
                        <input
                          id={`largeur-${index}`}
                          ref={(element) =>
                            setFieldRef(`${index}-largeurCm`, element)
                          }
                          type='number'
                          min='50'
                          max='2000'
                          step='1'
                          value={vehicle.largeurCm ?? ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'largeurCm',
                              e.target.value,
                            )
                          }
                          onBlur={() => markTouched(index, 'largeurCm')}
                          placeholder='185'
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'largeurCm',
                          )}`}
                        />

                        <span className={styles.unit}>cm</span>
                      </div>

                      <FieldError index={index} field='largeurCm' />
                    </div>

                    {/* HAUTEUR */}
                    <div className={styles.field}>
                      <label htmlFor={`hauteur-${index}`}>
                        HAUTEUR <span className={styles.required}>*</span>
                      </label>

                      <div className={styles.inputWithUnit}>
                        <input
                          id={`hauteur-${index}`}
                          ref={(element) =>
                            setFieldRef(`${index}-hauteurCm`, element)
                          }
                          type='number'
                          min='50'
                          max='2000'
                          step='1'
                          value={vehicle.hauteurCm ?? ''}
                          onChange={(e) =>
                            handleFieldChange(
                              index,
                              'hauteurCm',
                              e.target.value,
                            )
                          }
                          onBlur={() => markTouched(index, 'hauteurCm')}
                          placeholder='150'
                          className={`${styles.input} ${getFieldClass(
                            index,
                            'hauteurCm',
                          )}`}
                        />

                        <span className={styles.unit}>cm</span>
                      </div>

                      <FieldError index={index} field='hauteurCm' />
                    </div>
                  </div>

                  <div className={styles.grid3}>
                    {/* POIDS */}
                    <div className={styles.field}>
                      <label htmlFor={`poids-${index}`}>
                        POIDS <span className={styles.required}>*</span>
                      </label>

                      <div className={styles.inputWithUnit}>
                        <input
                          id={`poids-${index}`}
                          ref={(element) =>
                            setFieldRef(`${index}-poidsKg`, element)
                          }
                          type='number'
                          min='100'
                          max='30000'
                          step='1'
                          value={vehicle.poidsKg ?? ''}
                          onChange={(e) =>
                            handleFieldChange(index, 'poidsKg', e.target.value)
                          }
                          onBlur={() => markTouched(index, 'poidsKg')}
                          placeholder='1 850'
                          className={`${styles.input} ${getFieldClass(index, 'poidsKg')}`}
                        />

                        <span className={styles.unit}>kg</span>
                      </div>

                      <FieldError index={index} field='poidsKg' />
                    </div>

                    {/* QUANTITÉ */}
                    <div className={styles.field}>
                      <label htmlFor={`quantity-${index}`}>
                        QUANTITÉ <span className={styles.required}>*</span>
                      </label>
                      <input
                        id={`quantity-${index}`}
                        ref={(element) =>
                          setFieldRef(`${index}-quantity`, element)
                        }
                        type='number'
                        min='1'
                        max='100'
                        step='1'
                        value={vehicle.quantity ?? ''}
                        onChange={(e) =>
                          handleFieldChange(index, 'quantity', e.target.value)
                        }
                        onBlur={() => markTouched(index, 'quantity')}
                        placeholder='1'
                        className={`${styles.input} ${getFieldClass(index, 'quantity')}`}
                      />
                      <FieldError index={index} field='quantity' />
                    </div>
                  </div>
                </section>

                {/* =============================================
                                        PRIX
                    ============================================== */}

                <section className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>💰</div>

                    <div>
                      <h4>PRIX ET DEVISE</h4>
                      <p>Informations financières du véhicule</p>
                    </div>
                  </div>

                  <div className={styles.grid3}>
                    {/* PRIX */}
                    <div className={styles.field}>
                      <label htmlFor={`prix-${index}`}>
                        PRIX D'ACHAT <span className={styles.required}>*</span>
                      </label>

                      <input
                        id={`prix-${index}`}
                        ref={(element) => setFieldRef(`${index}-prix`, element)}
                        type='number'
                        min='0'
                        step='0.01'
                        value={vehicle.prix ?? ''}
                        onChange={(e) =>
                          handleFieldChange(index, 'prix', e.target.value)
                        }
                        onBlur={() => markTouched(index, 'prix')}
                        placeholder='25 000'
                        className={`${styles.input} ${getFieldClass(index, 'prix')}`}
                      />

                      <FieldError index={index} field='prix' />
                    </div>

                    {/* DEVISE */}
                    <div className={styles.field}>
                      <label htmlFor={`devise-${index}`}>
                        DEVISE <span className={styles.required}>*</span>
                      </label>
                      <select
                        id={`devise-${index}`}
                        ref={(element) =>
                          setFieldRef(`${index}-devise`, element)
                        }
                        value={vehicle.devise || ''}
                        onChange={(e) =>
                          handleFieldChange(index, 'devise', e.target.value)
                        }
                        onBlur={() => markTouched(index, 'devise')}
                        className={`${styles.input} ${getFieldClass(index, 'devise')}`}
                      >
                        <option value='' disabled>
                          Sélectionner une devise
                        </option>
                        <option value='EUR'>EUR (€)</option>
                        <option value='USD'>USD ($)</option>
                        <option value='CAD'>CAD ($)</option>
                        <option value='CHF'>CHF (Fr)</option>
                        <option value='GBP'>GBP (£)</option>
                        <option value='XOF'>XOF (FCFA)</option>
                        <option value='XAF'>XAF (FCFA)</option>
                      </select>
                      <FieldError index={index} field='devise' />
                    </div>

                    {/* PRIX TOTAL */}
                    <div className={styles.field}>
                      <label>PRIX TOTAL</label>

                      <input
                        type='number'
                        value={vehicle.prixTotal || 0}
                        readOnly
                        className={`${styles.input} ${styles.readonly}`}
                      />
                      <span className={styles.fieldHint}>
                        Calculé automatiquement
                      </span>
                    </div>
                  </div>
                </section>

                {/* =============================================
                                        PHOTO
                    ============================================== */}

                <section className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>📷</div>
                    <div>
                      <h4>PHOTO DU VÉHICULE</h4>
                      <p>Ajoutez une photo représentative du véhicule</p>
                    </div>
                  </div>
                  <div className={styles.photoUpload}>
                    <input
                      id={`photo-${index}`}
                      ref={(element) => {
                        fileRefs.current[index] = element
                        setFieldRef(`${index}-photo`, element)
                      }}
                      type='file'
                      accept='image/png,image/jpeg,image/jpg'
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null
                        handleFieldChange(index, 'photo', file)
                      }}
                      onBlur={() => markTouched(index, 'photo')}
                      className={styles.fileInput}
                    />
                    <label
                      htmlFor={`photo-${index}`}
                      className={`${styles.photoDropzone} ${
                        shouldShowError(index, 'photo')
                          ? 'photoDropzoneError'
                          : ''
                      }`}
                    >
                      <div className={styles.uploadIcon}>
                        {vehicle.photo ? '✓' : '📷'}
                      </div>
                      <strong>
                        {vehicle.photo
                          ? vehicle.photo.name
                          : 'Ajouter une photo'}
                      </strong>
                      <span>
                        {vehicle.photo
                          ? `${(vehicle.photo.size / 1024 / 1024).toFixed(
                              2,
                            )} MB`
                          : 'Cliquez pour sélectionner une image'}
                      </span>
                      <small>PNG ou JPG · 2 MB maximum</small>
                    </label>
                    <FieldError index={index} field='photo' />
                  </div>
                </section>

                {/* =============================================
                    REMOVE VEHICLE
                ============================================== */}

                <div className={styles.vehicleCardFooter}>
                  <button
                    type='button'
                    className='deleteBtn'
                    onClick={() => onRemove(index)}
                    disabled={vehicles.length === 1 || loading}
                  >
                    🗑️ Supprimer ce véhicule
                  </button>
                </div>
              </div>
            )
          })}

          {/* ===================================================
                                ADD VEHICLE
              ==================================================== */}

          <button
            type='button'
            className={styles.addVehicleBtn}
            onClick={onAdd}
            disabled={loading}
          >
            <span>＋</span>
            Ajouter un véhicule
          </button>

          {/* ===================================================
                                SHIPPING
              ==================================================== */}

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>🚢</div>
              <div>
                <h3>FRET MARITIME</h3>
                <p>Paramètres liés au transport international</p>
              </div>
            </div>

            <div className={styles.grid2}>
              {/* FREIGHT */}
              <div className={styles.field}>
                <label htmlFor='oceanFreight'>
                  PRIX DU TRANSPORT <span className={styles.required}>*</span>
                </label>

                <div className={styles.inputWithUnit}>
                  <input
                    id='oceanFreight'
                    type='number'
                    min='0'
                    step='0.01'
                    value={shipping?.oceanFreight || 0}
                    onChange={(e) =>
                      onShippingUpdate(
                        'oceanFreight',
                        Math.max(0, parseFloat(e.target.value) || 0),
                      )
                    }
                    placeholder='0.00'
                    className={styles.input}
                    onBlur={() => markShippingTouched('oceanFreight')}
                  />
                </div>
              </div>
              {/* ASSURANCE */}
              <div className={styles.field}>
                <label htmlFor='insurance'>
                  ASSURANCE <span className={styles.required}>*</span>
                </label>

                <input
                  id='insurance'
                  type='number'
                  min='0'
                  step='0.01'
                  value={shipping?.insurance || 0}
                  onChange={(e) =>
                    onShippingUpdate(
                      'insurance',
                      Math.max(0, parseFloat(e.target.value) || 0), // Empêche d'enregistrer une valeur négative via cette saisie.
                    )
                  }
                  placeholder='0.00'
                  className={styles.input}
                  onBlur={() => markShippingTouched('insurance')}
                />
              </div>
              {/* FRAIS PORTUAIRES */}
              <div className={styles.field}>
                <label htmlFor='otherCharges'>
                  FRAIS PORTUAIRES (optionnel)
                </label>

                <input
                  id='otherCharges'
                  type='number'
                  min='0'
                  step='0.01'
                  value={shipping?.otherCharges ?? 0}
                  onChange={(e) =>
                    onShippingUpdate(
                      'otherCharges',
                      Math.max(0, parseFloat(e.target.value) || 0),
                    )
                  }
                  placeholder='Voir avec un commissionnaire agréé'
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.totalsGrid}>
              <div className={styles.totalBox}>
                <span>Total FOB</span>
                <strong>{totals?.fob || 0}</strong>
              </div>

              <div className={`${styles.totalBox} ${styles.totalBoxPrimary}`}>
                <span>Total CIF</span>

                <strong>{totals?.total || 0}</strong>
              </div>
            </div>

            <div className={styles.grid2}>
              {/* SHIPPING CURRENCY */}
              <div className={styles.field}>
                <label>
                  DEVISE <span className={styles.required}>*</span>
                </label>
                <select
                  value={shipping?.devise || ''}
                  onChange={(e) => onShippingUpdate('devise', e.target.value)}
                  className={`${styles.input} ${
                    submitted && !isValidCurrency(shipping?.devise)
                      ? 'error'
                      : ''
                  }`}
                >
                  <option value='' disabled>
                    Sélectionner une devise
                  </option>
                  <option value='EUR'>EUR (€)</option>
                  <option value='USD'>USD ($)</option>
                  <option value='CAD'>CAD ($)</option>
                  <option value='CHF'>CHF (Fr)</option>
                  <option value='GBP'>GBP (£)</option>
                  <option value='XOF'>XOF (FCFA)</option>
                  <option value='XAF'>XAF (FCFA)</option>
                </select>

                {submitted && !isValidCurrency(shipping?.devise) && (
                  <span className={styles.fieldErrorMessage}>
                    Veuillez sélectionner une devise.
                  </span>
                )}
              </div>

              {/* INCOTERM */}
              <div className={styles.field}>
                <label>
                  INCOTERM <span className={styles.required}>*</span>
                </label>
                <select
                  value={shipping?.incoterm || ''}
                  onChange={(e) => onShippingUpdate('incoterm', e.target.value)}
                  className={`${styles.input} ${
                    submitted && !isValidIncoterm(shipping?.incoterm)
                      ? 'error'
                      : ''
                  }`}
                >
                  <option value='' disabled>
                    Sélectionner un incoterm
                  </option>
                  <option value='EXW'>EXW</option>
                  <option value='FOB'>FOB</option>
                  <option value='CIF'>CIF</option>
                  <option value='CFR'>CFR</option>
                </select>

                {submitted && !isValidIncoterm(shipping?.incoterm) && (
                  <span className={styles.fieldErrorMessage}>
                    Incoterm invalide.
                  </span>
                )}
              </div>

              {/* PAYS */}
              <div className={styles.field}>
                <label>
                  PAYS D'IMPORTATION <span className={styles.required}>*</span>
                </label>
                <select
                  value={shipping?.pays || ''}
                  onChange={(e) => onShippingUpdate('pays', e.target.value)}
                  className={`${styles.input} ${submitted && !isValidCountry(shipping?.pays) ? 'error' : ''}`}
                >
                  <option value='' disabled>
                    Sélectionner un pays
                  </option>
                  <option value='BJ'>BENIN</option>
                  <option value='CI'>COTE D'IVOIRE</option>
                  <option value='TG'>TOGO</option>
                  <option value='GH'>GHANA</option>
                  <option value='SN'>SENEGAL</option>
                </select>

                {submitted && !isValidCountry(shipping?.pays) && (
                  <span className={styles.fieldErrorMessage}>
                    Pays invalide.
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* ===================================================
              FOOTER ACTIONS
          ==================================================== */}
          <div className={styles.actions}>
            <div className={styles.actionsInfo}>
              <span className={styles.required}>*</span>
              <span>
                <strong>Champs obligatoires</strong>
              </span>
            </div>
            <button
              type='submit'
              className={styles.primaryBtn}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner} />
                  Génération en cours...
                </>
              ) : (
                <>🧾Générer & simuler les droits de douane</>
              )}
            </button>
          </div>
        </form>
      </fieldset>
    )
  },
)

VehicleForm.displayName = 'VehicleForm'

export default VehicleForm
