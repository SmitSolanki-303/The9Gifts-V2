import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'
import type { Product } from '../../../payload-types'

export const revalidateProduct: CollectionAfterChangeHook<Product> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context?.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/products/${doc.slug}`
      payload.logger.info(`Revalidating product at path: ${path}`)
      revalidatePath(path)
      revalidatePath('/shop')
      revalidateTag(`product_${doc.slug}`, 'max')
      revalidateTag('products', 'max')
    }

    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      const oldPath = `/products/${previousDoc.slug}`
      payload.logger.info(`Revalidating old product at path: ${oldPath}`)
      revalidatePath(oldPath)
      revalidatePath('/shop')
      revalidateTag(`product_${previousDoc.slug}`, 'max')
      revalidateTag('products', 'max')
    }
  }

  return doc
}

export const revalidateProductDelete: CollectionAfterDeleteHook<Product> = ({
  doc,
  req: { context },
}) => {
  if (!context?.disableRevalidate && doc?.slug) {
    revalidatePath(`/products/${doc.slug}`)
    revalidatePath('/shop')
    revalidateTag(`product_${doc.slug}`, 'max')
    revalidateTag('products', 'max')
  }

  return doc
}
