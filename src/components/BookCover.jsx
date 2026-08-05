import { useState } from 'react'
import { BookOpen } from 'lucide-react'

const GENRE_COLORS = {
  'Literary Fiction': 'bg-violet-100 text-violet-800',
  'Sci-Fi / Thriller': 'bg-cyan-100 text-cyan-800',
  'Sci-Fi': 'bg-cyan-100 text-cyan-800',
  'Thriller': 'bg-red-100 text-red-800',
  'Thriller / Satire': 'bg-orange-100 text-orange-800',
  'Historical Fiction': 'bg-amber-100 text-amber-800',
  'Historical Fiction / Mystery': 'bg-amber-100 text-amber-800',
  'Historical Fiction / Thriller': 'bg-amber-100 text-amber-800',
  'Romance': 'bg-pink-100 text-pink-800',
  'Romance / Comedy': 'bg-pink-100 text-pink-800',
  'Romance / Contemporary': 'bg-pink-100 text-pink-800',
  'Nonfiction / History': 'bg-green-100 text-green-800',
  'Nonfiction / Science': 'bg-green-100 text-green-800',
  'Nonfiction': 'bg-green-100 text-green-800',
  'Memoir': 'bg-teal-100 text-teal-800',
  'Contemporary Fiction': 'bg-blue-100 text-blue-800',
  'Mystery / Comedy': 'bg-yellow-100 text-yellow-800',
  'Fantasy / Gothic': 'bg-purple-100 text-purple-800',
  'Literary Fiction / Dystopia': 'bg-slate-100 text-slate-800',
}

export function genreColor(genre) {
  return GENRE_COLORS[genre] || 'bg-gray-100 text-gray-700'
}

export default function BookCover({ isbn, title, size = 'md' }) {
  const [error, setError] = useState(false)

  const sizeClasses = {
    sm: 'w-20 h-28',
    md: 'w-28 h-40',
    lg: 'w-40 h-56',
  }

  const coverUrl = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`

  if (error) {
    return (
      <div className={`${sizeClasses[size]} rounded shadow-md bg-gradient-to-br from-amber-200 to-amber-400 flex flex-col items-center justify-center p-2`}>
        <BookOpen className="text-amber-700 mb-1" size={size === 'lg' ? 32 : 20} />
        <p className="text-amber-800 text-xs text-center font-medium leading-tight">{title}</p>
      </div>
    )
  }

  return (
    <img
      src={coverUrl}
      alt={`Cover of ${title}`}
      className={`${sizeClasses[size]} rounded shadow-md object-cover`}
      onError={() => setError(true)}
    />
  )
}
