import { useState } from 'react'
import CatalogPage from './components/CatalogPage'
import NominationPage from './components/NominationPage'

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
    <div className="min-h-screen" style={{ backgroundColor: 'var(--cream)' }}>
      {page === 'catalog' && (
        <CatalogPage onNominate={handleNominate} />
      )}
      {page === 'nominate' && (
        <NominationPage book={selectedBook} onBack={handleBack} />
      )}
    </div>
  )
}
