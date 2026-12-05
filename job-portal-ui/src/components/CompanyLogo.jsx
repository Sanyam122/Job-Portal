import { useEffect, useRef, useState } from 'react'

// Container and image sizes. The corner radius is 22% of the box, the same
// ratio as Apple's app icons.
const BOX = { sm: 'size-10', md: 'size-12', lg: 'size-16' }
const IMG = { sm: 'size-6', md: 'size-8', lg: 'size-10' }

// Never shows a broken image: falls back to the company's first letter.
const CompanyLogo = ({ name, src, size = 'lg', className = '' }) => {
  const imgRef = useRef(null)
  const [status, setStatus] = useState(src ? 'loading' : 'failed')

  useEffect(() => {
    if (!src) {
      setStatus('failed')
      return
    }
    const img = imgRef.current
    if (img?.complete) {
      setStatus(img.naturalWidth > 0 ? 'loaded' : 'failed')
    } else {
      setStatus('loading')
    }
  }, [src])

  const initial = String(name ?? '?').charAt(0).toUpperCase()

  return (
    <div
      className={`continuous-corners relative flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] bg-secondary-system-fill ${BOX[size] ?? BOX.lg} ${className}`}
    >
      {status !== 'failed' && (
        <img
          ref={imgRef}
          src={src}
          alt={name ? `${name} logo` : ''}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={`${IMG[size] ?? IMG.lg} object-contain transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {status === 'failed' && (
        <span className="text-title-3 text-link" aria-hidden="true">
          {initial}
        </span>
      )}
    </div>
  )
}

export default CompanyLogo
