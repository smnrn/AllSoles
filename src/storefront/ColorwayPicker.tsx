import { Icon } from './components'
import type { Colorway } from './data'
import './ColorwayPicker.css'
import ResponsiveImage from './ResponsiveImage'

type Props = {
  colorways: Colorway[]
  selectedId: string
  onChange: (colorway: Colorway) => void
  compact?: boolean
}

export default function ColorwayPicker({
  colorways,
  selectedId,
  onChange,
  compact = false,
}: Props) {
  const selected = colorways.find((colorway) => colorway.id === selectedId) || colorways[0]
  if (!selected) return null

  return (
    <div className={`colorway-picker ${compact ? 'colorway-picker-compact' : ''}`}>
      <div className="colorway-picker-heading">
        <strong>{colorways.length > 1 ? 'Choose your colorway' : 'Colorway'}</strong>
        <span>
          {String(colorways.length).padStart(2, '0')}{' '}
          {colorways.length === 1 ? 'OPTION' : 'OPTIONS'}
        </span>
      </div>
      <div className="colorway-options" role="group" aria-label="Choose a shoe colorway">
        {colorways.map((colorway) => (
          <button
            key={colorway.id}
            className={`colorway-option ${selected.id === colorway.id ? 'selected' : ''}`}
            onClick={() => onChange(colorway)}
            aria-label={colorway.name}
            aria-pressed={selected.id === colorway.id}
            title={colorway.name}
            type="button"
          >
            <ResponsiveImage
              src={colorway.image}
              alt=""
              loading="lazy"
              width={100}
              height={100}
              sizes={
                compact
                  ? '(max-width: 760px) 40px, (max-width: 1024px) 44px, 52px'
                  : '(max-width: 760px) 59px, 62px'
              }
            />
            {selected.id === colorway.id && (
              <span className="colorway-check">
                <Icon name="check" size={10} />
              </span>
            )}
          </button>
        ))}
      </div>
      <span className="colorway-selected-name" aria-live="polite" aria-atomic="true">
        {selected.name}
      </span>
      {!compact && colorways.length > 1 && (
        <small className="colorway-demo-note">
          {colorways.every((colorway) => colorway.sourceUrl)
            ? 'Reference colorways · Same reference price across this style'
            : 'Illustrative colorways · Same sample price across this style'}
        </small>
      )}
    </div>
  )
}
