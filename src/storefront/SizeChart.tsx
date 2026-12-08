import { useState } from 'react'
import { Icon, Overlay } from './components'
import { brandName, type Product, type ShoeSize } from './data'
import {
  chartAudienceLabel,
  getChartUSSize,
  getSizeChartAudiences,
  getSizeChartRows,
  getSizeChartSource,
  type KidsSizeGroup,
  type SizeAudience,
} from './size-charts'
import './SizeChart.css'

export default function SizeChart({
  product,
  contextGender,
  selectedSize,
  onClose,
}: {
  product?: Product
  contextGender?: string
  selectedSize?: ShoeSize | null
  onClose: () => void
}) {
  const allowed = getSizeChartAudiences(product, contextGender)
  const [requestedAudience, setRequestedAudience] = useState<SizeAudience>(allowed[0])
  const [kidsGroup, setKidsGroup] = useState<KidsSizeGroup>(product?.ageGroup || 'Older Kids')
  const [unit, setUnit] = useState<'cm' | 'in'>('cm')
  const audience = allowed.includes(requestedAudience) ? requestedAudience : allowed[0]
  const rows = getSizeChartRows(audience, product, kidsGroup)
  const currentSize =
    selectedSize !== null && selectedSize !== undefined
      ? getChartUSSize(selectedSize, audience)
      : null
  const title = `${chartAudienceLabel(audience)} size chart`
  const brand = product ? brandName(product) : null

  return (
    <Overlay title={title} onClose={onClose} wide>
      <div className="size-chart">
        <header className="size-chart-heading">
          <span className="eyebrow muted">ALLSOLES / FIND YOUR FIT</span>
          <h2>{title}</h2>
          <p>
            {product
              ? `${brand} ${product.shoe_name}${product.ageGroup ? ` · ${product.ageGroup}` : ''}`
              : 'A better fit starts with the right measurements.'}
          </p>
        </header>

        {allowed.length > 1 && (
          <div className="size-chart-audiences" role="group" aria-label="Choose a size chart">
            {allowed.map((option) => (
              <button
                key={option}
                type="button"
                className={audience === option ? 'selected' : ''}
                aria-pressed={audience === option}
                onClick={() => setRequestedAudience(option)}
              >
                {chartAudienceLabel(option)}
              </button>
            ))}
          </div>
        )}

        <div className="size-chart-reference-note">
          <Icon name="info" size={17} />
          <p>
            {product && product.brand_id !== 3
              ? `General conversion reference, not an official ${brand} chart. The values below follow Nike’s published guide; ${brand} sizing and model fit may differ.`
              : 'Reference conversions from Nike’s published size guides. Width and fit vary by model; confirm the manufacturer’s guidance before ordering.'}
          </p>
        </div>

        <div className="size-chart-layout">
          <aside className="size-chart-measure">
            <Icon name="ruler" size={34} />
            <h3>Measure your next step.</h3>
            <ol>
              <li>
                <span>01</span>
                <p>Stand on paper in the socks you plan to wear.</p>
              </li>
              <li>
                <span>02</span>
                <p>Mark your heel and longest toe. Measure both feet and use the longer length.</p>
              </li>
              <li>
                <span>03</span>
                <p>
                  Compare your measurement below. Between sizes? Check the brand’s recommendation.
                </p>
              </li>
            </ol>
            {audience === 'Kids' && (
              <p className="size-chart-kids-note">
                <strong>C</strong> = children’s sizing
                <br />
                <strong>Y</strong> = youth sizing
                <br />
                Age group does not replace a foot measurement.
              </p>
            )}
          </aside>

          <div className="size-chart-main">
            <div className="size-chart-table-toolbar">
              <span>
                {audience === 'Kids'
                  ? product?.ageGroup || (product ? 'Junior sizing' : kidsGroup)
                  : `${chartAudienceLabel(audience)} US sizing`}
              </span>
              <div role="group" aria-label="Foot-length measurement units">
                {(['cm', 'in'] as const).map((option) => (
                  <button
                    type="button"
                    key={option}
                    className={unit === option ? 'selected' : ''}
                    aria-pressed={unit === option}
                    onClick={() => setUnit(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            {audience === 'Kids' && !product && (
              <div
                className="size-chart-kids-groups"
                role="group"
                aria-label="Kids age-group chart"
              >
                {(['Younger Kids', 'Older Kids'] as const).map((group) => (
                  <button
                    key={group}
                    type="button"
                    className={kidsGroup === group ? 'selected' : ''}
                    aria-pressed={kidsGroup === group}
                    onClick={() => setKidsGroup(group)}
                  >
                    {group}
                  </button>
                ))}
              </div>
            )}
            {rows.length ? (
              <div
                className="size-chart-table-scroll"
                role="region"
                aria-label={`${title} conversion table`}
                tabIndex={0}
              >
                <table className="size-chart-table">
                  <caption className="sr-only">
                    {title}. US, UK, EU and foot-length reference conversions.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">US {audience}</th>
                      <th scope="col">UK</th>
                      <th scope="col">EU</th>
                      <th scope="col">
                        Foot length <small>({unit === 'cm' ? 'cm' : 'inches'})</small>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={row.us}
                        className={row.us === currentSize ? 'size-chart-current' : ''}
                      >
                        <th scope="row">
                          <span>
                            {row.us}
                            {row.us === currentSize && (
                              <>
                                <Icon name="check" size={12} />
                                <span className="sr-only">Current picker selection</span>
                              </>
                            )}
                          </span>
                        </th>
                        <td>{row.uk}</td>
                        <td>{row.eu}</td>
                        <td>
                          {unit === 'cm'
                            ? row.footCm?.toFixed(1) || 'Not published'
                            : row.footInches || 'Not published'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="size-chart-empty">
                No published conversions match this pair’s size labels. Please check the
                manufacturer’s size guide.
              </p>
            )}
            <p className="size-chart-method">
              Foot length is a body measurement—not the CM/JP number on a shoe label. Centimetres
              are converted from the published inch measurements and rounded.
            </p>
            {product && (
              <p className="size-chart-method">
                Showing reference rows for this pair’s picker options, not live size availability.
                {product.shoe_gender === 'Unisex' && !product.sizeSystem
                  ? ' For numeric-only unisex labels, confirm the brand’s native US sizing system.'
                  : ''}
              </p>
            )}
            <a
              className="size-chart-source"
              href={getSizeChartSource(audience, product)}
              target="_blank"
              rel="noopener noreferrer"
            >
              View the published reference <Icon name="arrowUp" size={12} />
            </a>
          </div>
        </div>
        <div className="size-chart-footer">
          <span>
            <Icon name="shield" size={16} /> A guide to fit, not a fit guarantee.
          </span>
          <button type="button" className="button button-dark" onClick={onClose}>
            {product ? 'Back to your pair' : 'Done'} <Icon name="arrow" size={16} />
          </button>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {title}. {rows.length} reference sizes.
        </span>
      </div>
    </Overlay>
  )
}
