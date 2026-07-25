import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { BannerBlock } from '@/blocks/Banner/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { CarouselBlock } from '@/blocks/Carousel/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { EcomHeroBlock } from '@/blocks/EcomHero/Component'
import { FaqBlock } from '@/blocks/Faq/Component'
import { FeatureBlock } from '@/blocks/Feature/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { OccasionsBlock } from '@/blocks/Occasions/Component'
import { PromoSliderBlock } from '@/blocks/PromoSlider/Component'
import { TestimonialsBlock } from '@/blocks/Testimonials/Component'
import { ThreeItemGridBlock } from '@/blocks/ThreeItemGrid/Component'
import { MarqueeBlock } from '@/blocks/MarqueeBlock/Component'
import { ProcessStepsBlock } from '@/blocks/ProcessStepsBlock/Component'
import { TabbedProductGridBlock } from '@/blocks/TabbedProductGridBlock/Component'
import { SplitPromoBlock } from '@/blocks/SplitPromoBlock/Component'
import { ClientLogosBlock } from '@/blocks/ClientLogosBlock/Component'
import { ContactBlock } from '@/blocks/ContactBlock/Component'
import { FounderBlock } from '@/blocks/FounderBlock/Component'
import { TimelineBlock } from '@/blocks/TimelineBlock/Component'
import { StatsBlock } from '@/blocks/StatsBlock/Component'
import { CategoriesBlock } from '@/blocks/CategoriesBlock/Component'
import { toKebabCase } from '@/utilities/toKebabCase'
import React, { Fragment } from 'react'

import type { Page } from '../payload-types'

const blockComponents = {
  archive: ArchiveBlock,
  banner: BannerBlock,
  carousel: CarouselBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  threeItemGrid: ThreeItemGridBlock,
  faq: FaqBlock,
  feature: FeatureBlock,
  ecomHero: EcomHeroBlock,
  occasions: OccasionsBlock,
  promoSlider: PromoSliderBlock,
  testimonials: TestimonialsBlock,
  marqueeBlock: MarqueeBlock,
  processStepsBlock: ProcessStepsBlock,
  tabbedProductGridBlock: TabbedProductGridBlock,
  splitPromoBlock: SplitPromoBlock,
  clientLogosBlock: ClientLogosBlock,
  contactBlock: ContactBlock,
  founderBlock: FounderBlock,
  timelineBlock: TimelineBlock,
  statsBlock: StatsBlock,
  categoriesBlock: CategoriesBlock,
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockName, blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              return (
                <Fragment key={index}>
                  {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
                  {/* @ts-ignore - weird type mismatch here */}
                  <Block id={toKebabCase(blockName!)} {...block} />
                </Fragment>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
