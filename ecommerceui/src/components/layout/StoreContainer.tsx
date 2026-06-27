import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface StoreContainerProps {
  children: ReactNode
  className?: string
  size?: 'default' | 'wide' | 'full'
}

export function StoreContainer({ children, className, size = 'default' }: StoreContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 md:px-6',
        size === 'default' && 'max-w-7xl',
        size === 'wide' && 'max-w-[1400px]',
        size === 'full' && 'max-w-none',
        className,
      )}
    >
      {children}
    </div>
  )
}
