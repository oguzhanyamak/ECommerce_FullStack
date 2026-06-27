import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './button'

interface PaginationProps {
  children: ReactNode
}

export function Pagination({ children }: PaginationProps) {
  return <nav aria-label="Pagination">{children}</nav>
}

export function PaginationContent({ children }: { children: ReactNode }) {
  return <ul className="flex items-center gap-1">{children}</ul>
}

export function PaginationItem({ children }: { children: ReactNode }) {
  return <li>{children}</li>
}

export function PaginationLink({
  isActive,
  children,
}: {
  isActive?: boolean
  children: ReactNode
}) {
  return (
    <Button variant={isActive ? 'default' : 'outline'} size="icon" className="h-9 w-9">
      {children}
    </Button>
  )
}

export function PaginationPrevious() {
  return (
    <Button variant="outline" size="sm">
      <ChevronLeft className="h-4 w-4" />
      Previous
    </Button>
  )
}

export function PaginationNext() {
  return (
    <Button variant="outline" size="sm">
      Next
      <ChevronRight className="h-4 w-4" />
    </Button>
  )
}
