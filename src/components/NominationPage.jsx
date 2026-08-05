import { useState } from 'react'
import { ArrowLeft, Copy, Check, BookOpen } from 'lucide-react'
import BookCover, { genreColor } from './BookCover'

function getMonthLabel() {
  const now = new Date()
  return now.toLocaleString('default', { month: 'long', year: 'numeric' })
}

function buildSlackMessage(book, note) {
  const month = getMonthLabel()
  const coverUrl = `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`
  const lines = [
    `📚 *My Nomination — ${month} Book Club Pick*`,
    ``,
    `*${book.title}* by ${book.author}`,
    `${book.genre} · ${book.pages} pages · ${book.vibe === 'light' ? '☀️ Light read' : '🌑 Dark & intense'}`,
    ``,
    book.description,
  ]
  if (book.isbn) {
    lines.push(``)
    lines.push(`🖼️ Cover: ${coverUrl}`)
  }
  if (note && note.trim()) {
    lines.push(``)
    lines.push(`💬 *Why I'm nominating it:* ${note.trim()}`)
  }
  lines.push(``)
  lines.push(`React ✅ if you'd also read this!`)
  return lines.join('\n')
}

export default function NominationPage({ book, onBack }) {
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)

  const slackMessage = buildSlackMessage(book, note)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(slackMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = slackMessage
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pb-16">
      {/* Header */}
      <header className="py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition"
        >
          <ArrowLeft size={16} />
          Back to catalog
        </button>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="text-amber-600" size={22} />
          <h1 className="text-2xl font-bold text-gray-900">Nominate a Book</h1>
        </div>
        <p className="text-gray-500 text-sm">
          Add a note, then copy your Slack message and paste it into your book club channel.
        </p>
      </header>

      {/* Book preview card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex gap-5 mb-6">
        <div className="flex-shrink-0">
          <BookCover isbn={book.isbn} title={book.title} size="lg" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-gray-900 leading-tight mb-1">{book.title}</h2>
          <p className="text-gray-500 text-sm mb-3">{book.author}</p>
          <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium mb-3 ${genreColor(book.genre)}`}>
            {book.genre}
          </span>
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
            <span>{book.pages} pages</span>
            <span>·</span>
            <span>{book.vibe === 'light' ? '☀️ Light read' : '🌑 Dark & intense'}</span>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-4">{book.description}</p>
          {book.source && (
            <p className="text-xs text-gray-300 mt-2 italic">{book.source}</p>
          )}
        </div>
      </div>

      {/* Note field */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Why are you nominating it? <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="e.g. It's short, everyone's heard of it, and the movie is great for context…"
          rows={3}
          className="w-full text-sm rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
        />
      </div>

      {/* Slack preview */}
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Your Slack message
        </label>
        <div className="bg-gray-950 rounded-2xl p-5 font-mono text-xs text-green-300 whitespace-pre-wrap leading-relaxed border border-gray-800 max-h-80 overflow-y-auto">
          {slackMessage}
        </div>
      </div>

      {/* Copy button */}
      <button
        onClick={handleCopy}
        className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold transition ${
          copied
            ? 'bg-green-500 text-white'
            : 'bg-amber-500 hover:bg-amber-600 text-white'
        }`}
      >
        {copied ? (
          <>
            <Check size={16} />
            Copied to clipboard!
          </>
        ) : (
          <>
            <Copy size={16} />
            Copy Slack message
          </>
        )}
      </button>

      {copied && (
        <p className="text-center text-xs text-gray-400 mt-3">
          Paste it into your book club Slack channel and let the voting begin 🎉
        </p>
      )}

      <button
        onClick={onBack}
        className="w-full mt-3 py-3 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition"
      >
        Browse more books
      </button>
    </div>
  )
}
