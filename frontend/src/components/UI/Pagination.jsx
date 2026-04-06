import { ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <div className="flex items-center gap-2 justify-end mt-4">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
        className="p-2 rounded-lg border border-zorvyn-border text-zorvyn-muted hover:text-white hover:border-zorvyn-blue/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
        const pageNum = totalPages <= 7 ? i : i
        return (
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={clsx(
              'w-8 h-8 rounded-lg text-sm font-medium transition-all',
              page === i
                ? 'bg-zorvyn-blue text-white border border-zorvyn-blue'
                : 'border border-zorvyn-border text-zorvyn-muted hover:text-white hover:border-zorvyn-blue/40'
            )}
          >
            {i + 1}
          </button>
        )
      })}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        className="p-2 rounded-lg border border-zorvyn-border text-zorvyn-muted hover:text-white hover:border-zorvyn-blue/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
