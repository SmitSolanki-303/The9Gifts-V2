import React, { Fragment } from 'react'

import { cn } from '@/utilities/cn'
import type { Props } from './types'

import { Image } from './Image'
import { Video } from './Video'

export const Media: React.FC<Props> = (props) => {
  const { className, fill, htmlElement = 'div', resource } = props

  const isVideo = typeof resource === 'object' && resource?.mimeType?.includes('video')
  const Tag = (htmlElement as any) || Fragment
  const needsRelativeParent =
    Boolean(fill) &&
    !className?.includes('relative') &&
    !className?.includes('absolute') &&
    !className?.includes('fixed')

  return (
    <Tag
      {...(htmlElement !== null
        ? {
            className: cn(needsRelativeParent && 'relative w-full h-full', className),
          }
        : {})}
    >
      {isVideo ? <Video {...props} /> : <Image {...props} />}
    </Tag>
  )
}
