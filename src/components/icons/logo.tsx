import clsx from 'clsx'
import Image from 'next/image'
import React from 'react'

export interface LogoIconProps {
  className?: string
  width?: number
  height?: number
  alt?: string
  priority?: boolean
  style?: React.CSSProperties
}

/** The9Gifts luxury gold emblem logo */
export function LogoIcon({
  className = 'h-9 w-9',
  width = 80,
  height = 80,
  alt = 'The9Gifts Logo',
  priority = true,
  style,
}: LogoIconProps) {
  return (
    <Image
      src="/images/the9gifts-logo.png"
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      style={style}
      className={clsx('object-contain shrink-0 rounded-sm', className)}
    />
  )
}
