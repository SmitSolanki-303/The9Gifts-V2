import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req: { payload } }) => {
    payload.logger.info(`Revalidating global: ${slug}`)

    revalidateTag(`global_${slug}`, 'max')
    // Revalidate the entire site since globals like Header/Footer appear everywhere
    revalidatePath('/', 'layout')

    return doc
  }
