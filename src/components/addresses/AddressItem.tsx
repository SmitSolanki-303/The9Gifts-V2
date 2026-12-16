'use client'

import React, { useState } from 'react'
import type { Address } from '@/payload-types'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Props = {
  address: Partial<Omit<Address, 'country'>> & { country?: string } // Allow address to be partial and entirely optional as this is entirely for display purposes
  /**
   * Completely override the default actions
   */
  actions?: React.ReactNode
  /**
   * Insert elements before the actions
   */
  beforeActions?: React.ReactNode
  /**
   * Insert elements after the actions
   */
  afterActions?: React.ReactNode
  /**
   * Hide all actions
   */
  hideActions?: boolean
  onDeleted?: (addressId: Address['id']) => void
}

export const AddressItem: React.FC<Props> = ({
  address,
  actions,
  hideActions = false,
  beforeActions,
  afterActions,
  onDeleted,
}) => {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDeleted, setIsDeleted] = useState(false)

  if (!address || isDeleted) {
    return null
  }

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if (!address.id || isDeleting) return

    setIsDeleting(true)
    try {
      const res = await fetch(`/api/addresses/${address.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) {
        throw new Error('Failed to delete address')
      }
      setIsDeleted(true)
      toast.success('Address removed.')
      onDeleted?.(address.id)
      router.refresh()
    } catch {
      toast.error('Could not remove address. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div className="grow min-w-0 text-sm space-y-0.5">
        <p className="font-medium">
          {address.title && <span>{address.title} </span>}
          {address.firstName} {address.lastName}
        </p>
        <p>{address.company && <span>{address.company} </span>}</p>
        <p>{address.phone && <span>{address.phone}</span>}</p>
        <p>
          {address.addressLine1}
          {address.addressLine2 && <>, {address.addressLine2}</>}
        </p>
        <p>
          {address.city}, {address.state} {address.postalCode}
        </p>
        <p>{address.country}</p>
      </div>

      {!hideActions && (actions || address.id) && (
        <div className="shrink-0 flex flex-col gap-2">
          {actions ? (
            actions
          ) : (
            <>
              {beforeActions}
              {address.id && (
                <div className="flex items-center gap-2">
                  <CreateAddressModal
                    addressID={address.id}
                    initialData={address}
                    buttonText={'Edit'}
                    modalTitle={'Edit address'}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Delete address"
                    title="Delete address"
                    disabled={isDeleting}
                    onClick={handleDelete}
                    className="text-muted-foreground hover:text-destructive hover:border-destructive/50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
              {afterActions}
            </>
          )}
        </div>
      )}
    </div>
  )
}
