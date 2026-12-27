'use client'

import React, { useCallback, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
// Named `...Utils` rather than `catalogPagination` so it cannot collide with
// this file on case-insensitive filesystems. The two names differed only in
// their leading capital, which made macOS resolve this import to the wrong
// module and fail the build.
import {
  CATALOG_PAGE_SIZE,
  CatalogPageNumber,
  getCatalogPage,
} from './catalogPaginationUtils'

const paginationWrapperClassName = 'flex items-center justify-center gap-2'
const paginationNavButtonClassName =
  'flex min-h-11 min-w-11 items-center justify-center gap-1 px-3 text-sm font-medium text-muted-foreground bg-background nice-shadow rounded-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:ring-2 focus-visible:ring-ring'
const paginationPagesClassName = 'flex items-center gap-1'
const paginationEllipsisClassName = 'hidden sm:inline px-2 py-1 text-muted-foreground'
const paginationPageButtonBaseClassName =
  'min-w-11 min-h-11 px-2 text-sm font-medium tabular-nums rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-ring'
const paginationActivePageButtonClassName = 'bg-primary text-primary-foreground'
const paginationInactivePageButtonClassName =
  'bg-background text-foreground nice-shadow hover:bg-muted'

type CatalogPaginationProps = {
  currentPage: number
  totalPages: number
  pageNumbers: CatalogPageNumber[]
  onPageChange: (_page: number) => void
  previousLabel: string
  nextLabel: string
  ariaLabel?: string
  className?: string
}

export function useCatalogPagination<T>(
  items: T[],
  pageSize = CATALOG_PAGE_SIZE
) {
  const [currentPage, setCurrentPage] = useState(1)
  const pageData = useMemo(
    () => getCatalogPage(items, currentPage, pageSize),
    [items, currentPage, pageSize]
  )
  const { totalPages } = pageData

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }, [totalPages])

  const resetPage = useCallback(() => {
    setCurrentPage(1)
  }, [])

  return {
    ...pageData,
    goToPage,
    resetPage,
  }
}

export default function CatalogPagination({
  currentPage,
  totalPages,
  pageNumbers,
  onPageChange,
  previousLabel,
  nextLabel,
  ariaLabel,
  className,
}: CatalogPaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  const wrapperClassName = [className, paginationWrapperClassName]
    .filter(Boolean)
    .join(' ')

  // Keep three numbered touch targets between the arrows on narrow screens.
  const mobileStart = Math.max(1, Math.min(currentPage - 1, totalPages - 2))

  return (
    <nav aria-label={ariaLabel} className={wrapperClassName}>
      <button
        type="button"
        aria-label={previousLabel}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={paginationNavButtonClassName}
      >
        <ChevronLeft aria-hidden className="w-4 h-4 rtl:rotate-180" />
        <span className="hidden sm:inline">{previousLabel}</span>
      </button>

      <div className={paginationPagesClassName}>
        {pageNumbers.map((page, index) => (
          <React.Fragment key={`${page}-${index}`}>
            {page === '...' ? (
              <span aria-hidden className={paginationEllipsisClassName}>…</span>
            ) : (
              <button
                type="button"
                aria-current={currentPage === page ? 'page' : undefined}
                onClick={() => onPageChange(page)}
                className={`${paginationPageButtonBaseClassName} ${
                  page < mobileStart || page > mobileStart + 2 ? 'hidden sm:block' : ''
                } ${
                  currentPage === page
                    ? paginationActivePageButtonClassName
                    : paginationInactivePageButtonClassName
                }`}
              >
                {page}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>

      <button
        type="button"
        aria-label={nextLabel}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={paginationNavButtonClassName}
      >
        <span className="hidden sm:inline">{nextLabel}</span>
        <ChevronRight aria-hidden className="w-4 h-4 rtl:rotate-180" />
      </button>
    </nav>
  )
}
