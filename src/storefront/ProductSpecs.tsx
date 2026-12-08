import { useId, useState } from 'react'
import { Icon } from './components'
import { getProductSpecs } from './product-specs'
import type { Colorway, Product, ShoeSize } from './data'
import './ProductSpecs.css'

export default function ProductSpecs({
  product,
  colorway,
  size,
}: {
  product: Product
  colorway: Colorway
  size: ShoeSize | null
}) {
  const id = useId()
  const [expanded, setExpanded] = useState(true)
  const [openFeature, setOpenFeature] = useState<string | null>(null)
  const specs = getProductSpecs(product, colorway, size)
  const selectedFeature = specs.features.find((feature) => feature.id === openFeature)

  return (
    <section className="product-specs" aria-labelledby={`${id}-heading`}>
      <div className="product-specs-heading">
        <span className="eyebrow muted">THE DETAILS BEHIND THE PAIR</span>
        <h3 id={`${id}-heading`}>{specs.headline}</h3>
        <p>
          {product.sourceUrl
            ? 'Product identity, color, and size labels reference the linked Nike page. Visual style notes remain illustrative; availability is not live.'
            : 'Illustrative style profile. Manufacturer-verified specifications have not been supplied for this demo.'}
        </p>
      </div>

      <div className="spec-feature-grid">
        {specs.features.map((feature) => (
          <div className="spec-feature" key={feature.id}>
            <Icon name={feature.icon} size={37} />
            <div className="spec-feature-label">
              <span>{feature.label}</span>
              <button
                type="button"
                className="spec-info-button"
                aria-label={`About ${feature.label.toLowerCase()}`}
                aria-expanded={openFeature === feature.id}
                aria-controls={`${id}-explanation`}
                onClick={() =>
                  setOpenFeature((current) => (current === feature.id ? null : feature.id))
                }
              >
                <Icon name="info" size={12} />
              </button>
            </div>
            <strong>{feature.value}</strong>
          </div>
        ))}
      </div>
      <div id={`${id}-explanation`} className="spec-feature-explanation" hidden={!selectedFeature}>
        {selectedFeature && (
          <>
            <Icon name="info" size={16} />
            <p>
              <strong>{selectedFeature.label}:</strong> {selectedFeature.explanation}
            </p>
            <button
              type="button"
              className="icon-button"
              aria-label="Close feature explanation"
              onClick={() => setOpenFeature(null)}
            >
              <Icon name="close" size={14} />
            </button>
          </>
        )}
      </div>

      <div className="tech-specs">
        <button
          type="button"
          className="tech-specs-toggle"
          aria-expanded={expanded}
          aria-controls={`${id}-table`}
          onClick={() => setExpanded((current) => !current)}
        >
          <span>
            Tech specs <small>THE FINER DETAILS</small>
          </span>
          <Icon name={expanded ? 'minus' : 'plus'} size={18} />
        </button>
        <div id={`${id}-table`} hidden={!expanded} className="tech-specs-content">
          <dl className="tech-specs-rows">
            {specs.rows.map((row) => (
              <div key={row.label}>
                <dt>
                  {row.label}
                  {row.illustrative && <small>STYLE NOTE</small>}
                </dt>
                <dd className={row.missing ? 'spec-value-missing' : ''}>{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="spec-data-note">
            <Icon name="shield" size={15} />
            <span>
              Weights, drop measurements, fit, and materials vary by model and size. “Not provided”
              means we don’t have verified manufacturer data—not that the measurement is zero.
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
