'use client'

import { AddressItem } from '@/components/addresses/AddressItem'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Address } from '@/payload-types'
import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
import { useState } from 'react'

type Props = {
  selectedAddress?: Address
  setAddress: React.Dispatch<React.SetStateAction<Partial<Address> | undefined>>
  heading?: string
  description?: string
  setSubmit?: React.Dispatch<React.SetStateAction<() => void | Promise<void>>>
  triggerLabel?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export const CheckoutAddresses: React.FC<Props> = ({
  setAddress,
  heading = 'Addresses',
  description = 'Please select or add your shipping and billing addresses.',
  triggerLabel = 'Select an address',
  open,
  onOpenChange,
}) => {
  const { addresses } = useAddresses()

  if (!addresses || addresses.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">No addresses found. Please add a delivery address.</p>

        <CreateAddressModal
          buttonText="Add Delivery Address"
          modalTitle="Add Delivery Address"
          callback={(address) => setAddress(address)}
        />
      </div>
    )
  }

  return (
    <AddressesModal
      setAddress={setAddress}
      triggerLabel={triggerLabel}
      open={open}
      onOpenChange={onOpenChange}
    />
  )
}

export const AddressesModal: React.FC<Props> = ({
  setAddress,
  triggerLabel = 'Change Address',
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen

  const setOpen = (state: boolean) => {
    if (!isControlled) setInternalOpen(state)
    controlledOnOpenChange?.(state)
  }

  const closeModal = () => {
    setOpen(false)
  }
  const { addresses } = useAddresses()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Select or Add Delivery Address</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6">
          {addresses && addresses.length > 0 && (
            <ul className="flex flex-col gap-4 divide-y divide-border">
              {addresses.map((address) => (
                <li key={address.id} className="pt-4 first:pt-0">
                  <AddressItem
                    address={address}
                    onDeleted={(deletedId) => {
                      setAddress((prev) => (prev?.id === deletedId ? undefined : prev))
                    }}
                    beforeActions={
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault()
                          setAddress(address)
                          closeModal()
                        }}
                      >
                        Deliver Here
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2 border-t border-border">
            <CreateAddressModal
              buttonText="Add New Delivery Address"
              modalTitle="Add New Delivery Address"
              callback={(address) => {
                setAddress(address)
                closeModal()
              }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
