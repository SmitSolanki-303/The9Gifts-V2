import React from 'react'
import Image from 'next/image'
import clsx from 'clsx'

export interface LogoProps {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: boolean
  showText?: boolean
}

export const Logo: React.FC<LogoProps> = ({
  className,
  loading = 'lazy',
  priority = false,
  showText = true,
}) => {
  return (
    <div className={clsx('flex items-center gap-2.5', className)}>
      <Image
        alt="The9Gifts Logo"
        width={36}
        height={36}
        priority={priority}
        loading={loading}
        className="h-8 w-8 object-contain rounded-sm"
        src="/images/the9gifts-logo.png"
      />
      {showText && (
        <span className="font-serif italic text-lg font-semibold tracking-wide text-foreground">
          The9Gifts
        </span>
      )}
    </div>
  )
}
