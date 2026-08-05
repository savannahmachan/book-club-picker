import { useState } from 'react'
import CatalogPage from './components/CatalogPage'
import NominationPage from './components/NominationPage'

// ─── Background fabric layer ──────────────────────────────────────────────────
// Classic red & cream gingham weave — pure CSS, no images.
// Two perpendicular repeating-linear-gradients create the check pattern.
// Where they intersect the stripes layer to a slightly deeper tint.
function FabricBackground() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        // ── Ticking stripe: thin vertical red lines on cream ─────────────────
        // Classic pillow-ticking pattern — one narrow stripe every 28px
        backgroundImage:
          'repeating-linear-gradient(' +
            'to right,' +
            'transparent 0px,' +
            'transparent 25px,' +
            'rgba(185,28,28,0.10) 25px,' +
            'rgba(185,28,28,0.10) 27px' +
          ')',
      }}
    />
  )
}

export default function App() {
  const [page, setPage] = useState('catalog') // 'catalog' | 'nominate'
  const [selectedBook, setSelectedBook] = useState(null)

  function handleNominate(book) {
    setSelectedBook(book)
    setPage('nominate')
  }

  function handleBack() {
    setPage('catalog')
    setSelectedBook(null)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--cream)', position: 'relative' }}>
      <FabricBackground />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {page === 'catalog' && (
          <CatalogPage onNominate={handleNominate} />
        )}
        {page === 'nominate' && (
          <NominationPage book={selectedBook} onBack={handleBack} />
        )}
      </div>
    </div>
  )
}
