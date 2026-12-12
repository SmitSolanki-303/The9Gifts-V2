'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import React, { useEffect, useRef } from 'react'
import { toast } from 'sonner'

export type Props = {
  className?: string
  message?: string
  onParams?: (paramValues: ((null | string | undefined) | string[])[]) => void
  params?: string[]
}

export const RenderParamsComponent: React.FC<Props> = ({
  onParams,
  params = ['error', 'warning', 'success', 'message'],
}) => {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const shownKeyRef = useRef<string>('')
  const paramValues = params.map((param) => searchParams?.get(param))

  useEffect(() => {
    if (paramValues.length && onParams) {
      onParams(paramValues)
    }

    const activeEntries = params
      .map((key, idx) => ({ key, value: paramValues[idx] }))
      .filter((entry): entry is { key: string; value: string } => Boolean(entry.value))

    if (activeEntries.length === 0) return

    const signature = activeEntries.map((e) => `${e.key}:${e.value}`).join('|')
    if (shownKeyRef.current === signature) return
    shownKeyRef.current = signature

    activeEntries.forEach(({ key, value }) => {
      if (key === 'error') toast.error(value)
      else if (key === 'warning') toast.warning(value)
      else if (key === 'success') toast.success(value)
      else toast.info(value)
    })

    // Strip status query params from URL so refreshing does not re-trigger the toast
    const nextParams = new URLSearchParams(searchParams?.toString() || '')
    params.forEach((p) => nextParams.delete(p))
    const nextQuery = nextParams.toString()
    const cleanUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname
    window.history.replaceState(null, '', cleanUrl)
  }, [paramValues, onParams, params, pathname, searchParams])

  return null
}
