import React, { useState, useEffect } from 'react'
import styles from '../../styles/GuideRenderer.module.css'

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000'

// ============================================================
// HOOK : scroll-spy (surligne la section courante dans le sommaire)
// ============================================================
const useScrollSpy = (sections) => {
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    if (!sections || sections.length === 0) return

    /**
     * const ids = [section.anchor]
        for (const s of section.subsections || []) {
        ids.push(s.anchor)
        }
     */
    const handler = () => {
      let current = null
      for (const section of sections) {
        const ids = [
          section.anchor,
          ...(section.subsections || []).map((s) => s.anchor),
        ]
        for (const id of ids) {
          if (!id) continue
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= 160) current = id
        }
      }
      setActiveId(current)
    }

    window.addEventListener('scroll', handler, { passive: true })
    handler()
    return () => window.removeEventListener('scroll', handler)
  }, [sections])

  return activeId
}

// ===============================
//  UTILITAIRE : RENDU DE CONTENU MIXTE
// ===============================
const renderMixedContent = (content) => {
  if (content === null || content === undefined) return null
  if (typeof content === 'string') {
    return (
      <div dangerouslySetInnerHTML={{ __html: fixRelativeUrls(content) }} />
    )
  }
  if (typeof content === 'number') return content.toString()

  // Si c'est un objet, on gère les cas connus
  if (typeof content === 'object' && !Array.isArray(content)) {
    // Cas { item, subItems } (éventuellement avec _id)
    if (content.item) {
      return (
        <div>
          <span>{content.item}</span>
          {content.subItems &&
            Array.isArray(content.subItems) &&
            content.subItems.length > 0 && (
              <ul className={styles.subItemList}>
                {content.subItems.map((sub, idx) => (
                  <li key={idx}>{renderMixedContent(sub)}</li>
                ))}
              </ul>
            )}
        </div>
      )
    }
    // Si l'objet a un champ 'text' (ex: remark)
    if (content.text) {
      return content.text
    }
    // Autre objet : on le convertit en chaîne JSON pour éviter l'erreur
    console.warn('Objet non reconnu dans le rendu :', content)
    return JSON.stringify(content)
  }

  // Si c'est un tableau, on récure
  if (Array.isArray(content)) {
    return content.map((item, idx) => (
      <React.Fragment key={idx}>{renderMixedContent(item)}</React.Fragment>
    ))
  }

  return String(content)
}

// ===============================
//  SOUS‑COMPOSANT : TABLEAU DE TAXES
// ===============================
const TaxTable = ({ data, title }) => {
  if (!data || !Array.isArray(data) || data.length === 0) return null

  const headers = Object.keys(data[0])

  return (
    <div className={styles.tableWrapper}>
      {title && <h4 className={styles.tableTitle}>{title}</h4>}
      <table className={styles.taxTable}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header.replace(/_/g, ' ').toUpperCase()}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {headers.map((header) => (
                <td key={header}>
                  {typeof row[header] === 'boolean'
                    ? row[header]
                      ? '✔ Oui'
                      : '❌ Non'
                    : renderMixedContent(row[header])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Réécrit les chemins relatifs (/pdf/, /img/, /images/) en URL absolues vers l'API
const fixRelativeUrls = (html) =>
  html.replace(
    /(src|href)="(\/(?:pdf|img|images)\/[^"]*)"/g,
    (match, attr, path) => `${attr}="${API_URL}${path}"`,
  )

// ============================================================
// Titre du guide (seul h1 de la page)
// ============================================================
const GuideHeader = ({ title, image, subtitle, sections, getImageUrl }) => (
  <header className={styles.guideHeader}>
    {image && (
      <img
        src={getImageUrl(image)}
        alt=''
        className={styles.guideImage}
        aria-hidden='true'
      />
    )}
    <div className={styles.guideHeaderContent}>
      {title && <h1 className={styles.guideTitle}>{title}</h1>}
      {subtitle && <p className={styles.guideSubtitle}>{subtitle}</p>}
      {sections && sections.length > 0 && (
        <nav className={styles.headerNav} aria-label='Parties du guide'>
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.anchor}`}
              className={styles.headerNavLink}
            >
              {s.icon ? `${s.icon} ` : ''}
              {s.title}
            </a>
          ))}
        </nav>
      )}
    </div>
  </header>
)

// ============================================================
// Sommaire latéral sticky avec scroll-spy
// ============================================================
const Toc = ({ sections, activeId }) => {
  if (!sections || sections.length === 0) return null

  return (
    <nav className={styles.toc} aria-label='Sommaire du guide'>
      <p className={styles.tocTitle}>Sommaire</p>
      <ul className={styles.tocList}>
        {sections.map((section) => {
          const isActive =
            activeId === section.anchor ||
            (section.subsections || []).some((s) => s.anchor === activeId)

          return (
            <li key={section.id}>
              <a
                href={`#${section.anchor}`}
                className={`${styles.tocSectionLink} ${isActive ? styles.tocSectionActive : ''}`}
              >
                {section.icon ? `${section.icon} ` : ''}
                {section.title}
              </a>
              {isActive &&
                section.subsections &&
                section.subsections.length > 0 && (
                  <ul className={styles.tocSubList}>
                    {section.subsections.map((sub) => (
                      <li key={sub.id || sub.anchor}>
                        <a
                          href={`#${sub.anchor}`}
                          className={`${styles.tocSubLink} ${activeId === sub.anchor ? styles.tocSubActive : ''}`}
                        >
                          {sub.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// ============================================================
// Encadré "Bon à savoir"
// ============================================================
const Remark = ({ remark }) => {
  if (!remark || (Array.isArray(remark) && remark.length === 0)) return null
  const remarks = Array.isArray(remark) ? remark : [remark]

  return (
    <div className={styles.remark}>
      <p className={styles.remarkTitle}>💡 Bon à savoir</p>
      <ul className={styles.remarkList}>
        {remarks.map((r, i) => (
          <li key={i}>{renderMixedContent(r)}</li>
        ))}
      </ul>
    </div>
  )
}

// ============================================================
// Étapes numérotées
// ============================================================
const Steps = ({ steps }) => {
  if (!Array.isArray(steps) || steps.length === 0) return null

  return (
    <ol className={styles.steps}>
      {steps.map((step) => (
        <li key={step.number} className={styles.step}>
          <span className={styles.stepNumber}>{step.number}</span>
          <div className={styles.stepContent}>
            <p className={styles.stepTitle}>{renderMixedContent(step.title)}</p>
            <ul className={styles.stepInstructions}>
              {(step.instructions || []).map((ins, i) => (
                <li key={i}>{renderMixedContent(ins)}</li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  )
}
// ============================================================
// Composant principal
// ============================================================
const GuideRenderer = ({ data, error }) => {
  const [lightboxImage, setLightboxImage] = useState(null)
  const [lightboxCaption, setLightboxCaption] = useState('')
  const [failedImages, setFailedImages] = useState(new Set())

  // data = tableau de sections, ou objet guide complet
  const isArrayData = Array.isArray(data)
  const guideTitle = isArrayData ? null : data?.title
  const guideSubtitle = isArrayData ? null : data?.subtitle
  const guideImage = isArrayData ? null : data?.image

  const sections = isArrayData
    ? data
    : Array.isArray(data?.sections)
      ? data.sections
      : []

  const activeId = useScrollSpy(sections)

  if (error) return <div className={styles.error}>Erreur : {error}</div>
  if (!data) return <div className={styles.loading}>Chargement…</div>

  if (sections.length === 0) {
    return <div className={styles.empty}>Aucune donnée disponible</div>
  }

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000'

  const getImageUrl = (image) => {
    if (!image) return ''
    if (image.startsWith('http://') || image.startsWith('https://'))
      return image
    return `${API_URL}${image}`
  }

  // ✅ Lightbox
  const openLightbox = (imageUrl, caption) => {
    if (!imageUrl || failedImages.has(imageUrl)) return
    setLightboxImage(imageUrl)
    setLightboxCaption(caption || 'Image')
  }

  const closeLightbox = () => {
    setLightboxImage(null)
    setLightboxCaption('')
  }

  const markFailed = (imageUrl) => {
    if (!imageUrl) return
    setFailedImages((prev) => new Set(prev).add(imageUrl))
  }

  const handleImageError = (e, imageUrl) => {
    console.error('Image impossible à charger:', imageUrl)
    markFailed(imageUrl)
    e.currentTarget.src = '/placeholder-image.png'
  }

  const renderImages = (images) => {
    if (!Array.isArray(images) || images.length === 0) return null

    return (
      <div className={styles.imagesGrid}>
        {images.map((image, index) => {
          const imageUrl = getImageUrl(image)
          const isFailed = failedImages.has(imageUrl)

          return (
            <div
              key={index}
              className={`${styles.imageWrapper} ${isFailed ? styles.imageWrapperFailed : ''}`}
              onClick={() =>
                openLightbox(imageUrl, `Illustration ${index + 1}`)
              }
              role={isFailed ? undefined : 'button'}
            >
              <img
                src={imageUrl}
                alt={`Illustration ${index + 1}`}
                loading='lazy'
                onError={(e) => handleImageError(e, imageUrl)}
              />
              {!isFailed && (
                <div className={styles.imageOverlay}>
                  <span className={styles.imageZoom}>🔍</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  const renderTaxTables = (node) => (
    <div className={styles.vehicleTaxTables}>
      {node.neuf && <TaxTable data={node.neuf.taxes} title={node.neuf.title} />}
      {node.occasion && (
        <TaxTable data={node.occasion.taxes} title={node.occasion.title} />
      )}
    </div>
  )

  const renderSubsections = (subsections) => {
    if (!Array.isArray(subsections) || subsections.length === 0) return null

    return (
      <div className={styles.subsections}>
        {subsections.map((sub, subIdx) => (
          <article
            key={subIdx}
            className={styles.subsection}
            id={sub.anchor || `sub-${subIdx}`}
          >
            <h3 className={styles.subsectionTitle}>
              {sub.id && <span className={styles.subNumber}>{sub.id}</span>}
              {renderMixedContent(sub.title)}
            </h3>

            {sub.description && (
              <div className={styles.subsectionDescription}>
                {renderMixedContent(sub.description)}
              </div>
            )}

            {sub.remark && <Remark remark={sub.remark} />}

            {sub.tax_table && (
              <TaxTable data={sub.tax_table} title='Taxes applicables' />
            )}
            {sub.vehicle_tax_tables && renderTaxTables(sub.vehicle_tax_tables)}

            {sub.steps && <Steps steps={sub.steps} />}

            {sub.images &&
              Array.isArray(sub.images) &&
              sub.images.length > 0 &&
              renderImages(sub.images)}

            {sub.items && Array.isArray(sub.items) && sub.items.length > 0 && (
              <ul className={styles.itemsList}>
                {sub.items.map((item, i) => (
                  <li key={i} className={styles.item}>
                    {renderMixedContent(item)}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    )
  }

  return (
    <div className={styles.container}>
      {/* Hero : titre du guide (seul h1) + ancres rapides */}
      {!isArrayData && (guideTitle || guideImage) && (
        <GuideHeader
          title={guideTitle}
          subtitle={guideSubtitle}
          image={guideImage}
          sections={sections}
          getImageUrl={getImageUrl}
        />
      )}

      <div className={styles.contentLayout}>
        {/* Sommaire sticky (desktop) */}
        <aside className={styles.tocAside}>
          <Toc sections={sections} activeId={activeId} />
        </aside>

        {/* Contenu */}
        <main className={styles.main}>
          {sections.map((section, idx) => (
            <section key={idx} className={styles.section} id={section.anchor}>
              {section.image && (
                <div className={styles.mainImageWrapper}>
                  <img
                    src={getImageUrl(section.image)}
                    alt={section.title || 'Illustration'}
                    className={styles.mainImage}
                    onError={(e) =>
                      handleImageError(e, getImageUrl(section.image))
                    }
                  />
                </div>
              )}

              <h2 className={styles.sectionTitle}>
                {section.id != null && (
                  <span className={styles.partLabel}>Partie {section.id}</span>
                )}
                <span className={styles.sectionTitleText}>
                  {section.icon ? `${section.icon} ` : ''}
                  {renderMixedContent(section.title)}
                </span>
              </h2>

              {section.description && (
                <div className={styles.sectionDescription}>
                  {renderMixedContent(section.description)}
                </div>
              )}

              {section.remark && <Remark remark={section.remark} />}
              {section.tax_table && (
                <TaxTable data={section.tax_table} title='Taxes applicables' />
              )}
              {section.vehicle_tax_tables &&
                renderTaxTables(section.vehicle_tax_tables)}
              {section.steps && <Steps steps={section.steps} />}

              {renderSubsections(section.subsections)}
            </section>
          ))}
        </main>
      </div>

      {lightboxImage && (
        <div className={styles.lightbox} onClick={closeLightbox}>
          <span className={styles.lightboxClose}>&times;</span>
          <img
            className={styles.lightboxImage}
            src={lightboxImage}
            alt={lightboxCaption}
          />
          {lightboxCaption && (
            <div className={styles.lightboxCaption}>{lightboxCaption}</div>
          )}
        </div>
      )}
    </div>
  )
}

export default GuideRenderer
