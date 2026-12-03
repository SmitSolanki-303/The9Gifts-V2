import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { CATALOGUE_CATEGORIES, CATALOGUE_PRODUCTS } from './catalogue-data'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function makeRichText(text: string) {
  return {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            {
              detail: 0,
              format: 0,
              mode: 'normal',
              style: '',
              text,
              type: 'text',
              version: 1,
            },
          ],
          direction: 'ltr' as const,
          format: '' as const,
          indent: 0,
          textFormat: 0,
          version: 1,
        },
      ],
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  }
}

async function fetchCategoryImageBuffer(url: string): Promise<{ buffer: Buffer; mime: string; ext: string }> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timer)
    if (res.ok) {
      const arrayBuf = await res.arrayBuffer()
      const mime = res.headers.get('content-type') || 'image/jpeg'
      const ext = mime.includes('png') ? 'png' : 'jpg'
      return { buffer: Buffer.from(arrayBuf), mime, ext }
    }
  } catch {
    // Fallback to local seed asset
  }

  const fallbackPath = path.resolve(dirname, 'tshirt-white.png')
  return {
    buffer: fs.readFileSync(fallbackPath),
    mime: 'image/png',
    ext: 'png',
  }
}

async function run() {
  console.log('Starting The9Gifts catalogue seed...')
  const payload = await getPayload({ config: configPromise })

  // 1. Clear dependent sample records (reviews, quotes, cart items) and replace products, categories, occasions
  console.log('Clearing existing reviews, quotes, products, categories, and occasions...')
  const existingReviews = await payload.find({ collection: 'reviews', limit: 500, depth: 0 })
  for (const rev of existingReviews.docs) {
    await payload.delete({ collection: 'reviews', id: rev.id })
  }

  const existingQuotes = await payload.find({ collection: 'quotes', limit: 500, depth: 0 })
  for (const qt of existingQuotes.docs) {
    await payload.delete({ collection: 'quotes', id: qt.id })
  }

  const existingCarts = await payload.find({ collection: 'carts' as any, limit: 500, depth: 0 })
  for (const cart of existingCarts.docs) {
    await payload.update({ collection: 'carts' as any, id: cart.id, data: { items: [] } as any })
  }

  const existingProducts = await payload.find({ collection: 'products', limit: 500, depth: 0 })
  for (const prod of existingProducts.docs) {
    await payload.delete({ collection: 'products', id: prod.id })
  }

  const existingCategories = await payload.find({ collection: 'categories', limit: 500, depth: 0 })
  // Delete subcategories first, then main categories
  for (const cat of existingCategories.docs.filter((c: any) => Boolean(c.parent))) {
    await payload.delete({ collection: 'categories', id: cat.id })
  }
  for (const cat of existingCategories.docs.filter((c: any) => !c.parent)) {
    await payload.delete({ collection: 'categories', id: cat.id })
  }

  const existingOccasions = await payload.find({ collection: 'occasions', limit: 500, depth: 0 })
  for (const occ of existingOccasions.docs) {
    await payload.delete({ collection: 'occasions', id: occ.id })
  }

  // 2. Upload category images and create Main Categories + Subcategories
  const mainCatMap = new Map<string, number | string>()
  const subCatMap = new Map<string, number | string>()
  const catMediaMap = new Map<string, number | string>()

  for (let i = 0; i < CATALOGUE_CATEGORIES.length; i++) {
    const mainCat = CATALOGUE_CATEGORIES[i]
    console.log(`Creating main category [${i + 1}/${CATALOGUE_CATEGORIES.length}]: ${mainCat.title}`)

    const img = await fetchCategoryImageBuffer(mainCat.imageUrl)
    const mediaDoc = await payload.create({
      collection: 'media',
      data: { alt: `${mainCat.title} — The9Gifts` },
      file: {
        data: img.buffer,
        mimetype: img.mime,
        name: `cat-${mainCat.slug}.${img.ext}`,
        size: img.buffer.length,
      },
    })
    catMediaMap.set(mainCat.title, mediaDoc.id)

    const createdMain = await payload.create({
      collection: 'categories',
      data: {
        title: mainCat.title,
        slug: mainCat.slug,
        description: mainCat.description,
        displayOrder: i + 1,
        heroImage: mediaDoc.id,
      } as any,
    })
    mainCatMap.set(mainCat.title, createdMain.id)

    for (let j = 0; j < mainCat.subcategories.length; j++) {
      const sub = mainCat.subcategories[j]
      const createdSub = await payload.create({
        collection: 'categories',
        data: {
          title: sub.title,
          slug: sub.slug,
          description: sub.description,
          parent: createdMain.id,
          displayOrder: j + 1,
        } as any,
      })
      subCatMap.set(`${mainCat.title}::${sub.title}`, createdSub.id)
    }
  }

  // 3. Create Occasions
  const occasionMap = new Map<string, number | string>()
  const uniqueOccasions = Array.from(new Set(CATALOGUE_PRODUCTS.map((p) => p.occasion)))
  for (const occTitle of uniqueOccasions) {
    const createdOcc = await payload.create({
      collection: 'occasions',
      data: {
        title: occTitle,
        slug: slugify(occTitle),
      } as any,
    })
    occasionMap.set(occTitle, createdOcc.id)
  }

  // 4. Create Products
  console.log(`Seeding ${CATALOGUE_PRODUCTS.length} products...`)
  for (let i = 0; i < CATALOGUE_PRODUCTS.length; i++) {
    const p = CATALOGUE_PRODUCTS[i]
    const mainCatId = mainCatMap.get(p.mainCategory)
    const subCatId = subCatMap.get(`${p.mainCategory}::${p.subcategory}`)
    const occId = occasionMap.get(p.occasion)
    const mediaId = catMediaMap.get(p.mainCategory)

    const customLower = p.customisationOptions.toLowerCase()
    const wantsName =
      customLower.includes('name') ||
      customLower.includes('message') ||
      customLower.includes('engraving') ||
      customLower.includes('lettering')
    const wantsLogo =
      customLower.includes('logo') ||
      customLower.includes('photo') ||
      customLower.includes('artwork') ||
      customLower.includes('branding') ||
      customLower.includes('printing')

    await payload.create({
      collection: 'products',
      data: {
        title: p.title,
        slug: p.slug,
        _status: 'published',
        shortDescription: p.shortDescription,
        description: makeRichText(p.shortDescription),
        categories: [mainCatId, subCatId].filter(Boolean),
        occasions: occId ? [occId] : [],
        gallery: mediaId ? [{ image: mediaId }] : [],
        primaryCta: 'both',
        listingStatus: p.listingStatus,
        priceInINR: 99900,
        inventory: 100,
        moqNote: p.moqNote,
        customisationSummary: p.customisationOptions,
        searchTags: p.searchTags,
        enableCustomization: wantsName || wantsLogo,
        enableNameInput: wantsName,
        nameInputLabel: 'Enter Name / Message',
        enableLogoUpload: wantsLogo,
        logoUploadLabel: 'Upload Logo / Artwork',
        meta: {
          title: p.seoTitle,
          description: p.seoDescription,
          ...(mediaId ? { image: mediaId } : {}),
        },
      } as any,
    })
  }

  console.log(
    `Done! Seeded ${CATALOGUE_CATEGORIES.length} main categories, ${subCatMap.size} subcategories, ${occasionMap.size} occasions, and ${CATALOGUE_PRODUCTS.length} products.`,
  )
  process.exit(0)
}

run().catch((err) => {
  console.error('Catalogue seed failed:', err)
  process.exit(1)
})
