'use client'

import React, { useEffect } from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'

export const BulkTotalAutoCalculator: React.FC = () => {
  const { dispatchFields } = useForm()
  const finalQuantity = useFormFields(([fields]) => fields.finalQuantity?.value)
  const quantity = useFormFields(([fields]) => fields.quantity?.value)
  const finalUnitPrice = useFormFields(([fields]) => fields.finalUnitPrice?.value)

  useEffect(() => {
    const unitPrice = Number(finalUnitPrice)
    const qty = Number(finalQuantity || quantity)

    if (Number.isFinite(unitPrice) && unitPrice > 0 && Number.isFinite(qty) && qty > 0) {
      const computedTotal = Math.round(unitPrice * qty * 100) / 100
      dispatchFields({
        type: 'UPDATE',
        path: 'finalTotalAmount',
        value: computedTotal,
      })
    }
  }, [finalQuantity, quantity, finalUnitPrice, dispatchFields])

  return null
}
