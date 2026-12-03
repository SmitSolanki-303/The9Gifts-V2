import { Media } from '@/components/Media'
import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Order, Product } from '@/payload-types'
import { formatDateTime } from '@/utilities/formatDateTime'
import { Package } from 'lucide-react'
import Link from 'next/link'

type Props = {
  order: Order
}

export const OrderItem: React.FC<Props> = ({ order }) => {
  const items = order.items || []
  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 1), 0)
  const itemsLabel = totalQuantity === 1 ? 'Item' : 'Items'

  const firstProduct =
    items[0]?.product && typeof items[0].product === 'object'
      ? (items[0].product as Product)
      : null

  const firstGalleryImage =
    firstProduct?.gallery?.[0]?.image && typeof firstProduct.gallery[0].image === 'object'
      ? firstProduct.gallery[0].image
      : null

  const metaImage =
    firstProduct?.meta?.image && typeof firstProduct.meta.image === 'object'
      ? firstProduct.meta.image
      : null

  const thumbnail = firstGalleryImage || metaImage

  const orderTitle = firstProduct?.title
    ? items.length > 1
      ? `${firstProduct.title} + ${items.length - 1} more`
      : firstProduct.title
    : `Order #${order.id}`

  return (
    <div className="bg-background border border-border rounded-sm p-5 md:p-6 flex flex-col sm:flex-row gap-5 sm:items-center sm:justify-between hover:border-foreground/30 transition-colors">
      <div className="flex items-center gap-5 min-w-0">
        <Link
          href={`/orders/${order.id}`}
          className="relative w-20 h-20 shrink-0 bg-muted border border-border/60 overflow-hidden flex items-center justify-center"
        >
          {thumbnail ? (
            <Media
              resource={thumbnail}
              fill
              imgClassName="object-cover"
              size="80px"
            />
          ) : (
            <Package className="w-6 h-6 text-muted-foreground/50" />
          )}
        </Link>

        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-widest text-muted-foreground">
            <span className="font-mono font-semibold text-foreground/70">{`#${order.id}`}</span>
            <span>•</span>
            <time dateTime={order.createdAt}>
              {formatDateTime({ date: order.createdAt, format: 'MMM dd, yyyy' })}
            </time>
            {order.status && <OrderStatus status={order.status} />}
          </div>

          <Link
            href={`/orders/${order.id}`}
            className="font-serif italic text-xl text-foreground hover:text-primary transition-colors truncate"
          >
            {orderTitle}
          </Link>

          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              {totalQuantity} {itemsLabel}
            </span>
            {typeof order.amount === 'number' && (
              <>
                <span>•</span>
                <Price
                  as="span"
                  className="font-medium text-foreground"
                  amount={order.amount}
                  currencyCode={order.currency ?? undefined}
                />
              </>
            )}
          </p>
        </div>
      </div>

      <Button
        variant="outline"
        asChild
        className="self-start sm:self-auto rounded-none uppercase tracking-widest text-xs font-semibold shrink-0"
      >
        <Link href={`/orders/${order.id}`}>View Order</Link>
      </Button>
    </div>
  )
}
