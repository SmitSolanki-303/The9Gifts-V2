'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

import type { Theme, ThemeContextType, ThemeMode } from './types'

import { canUseDOM } from '@/utilities/canUseDOM'
import { defaultTheme, getImplicitPreference, themeLocalStorageKey } from './shared'
import { themeIsValid } from './types'

const initialContext: ThemeContextType = {
  setTheme: () => null,
  theme: undefined,
  themeMode: 'light',
}

const ThemeContext = createContext(initialContext)

export const ThemeProvider = ({
  children,
  themeMode = 'light',
}: {
  children: React.ReactNode
  themeMode?: ThemeMode
}) => {
  const [theme, setThemeState] = useState<Theme | undefined>(
    themeMode === 'both'
      ? canUseDOM
        ? (document.documentElement.getAttribute('data-theme') as Theme)
        : undefined
      : themeMode,
  )

  const setTheme = useCallback(
    (themeToSet: Theme | null) => {
      if (themeMode !== 'both') {
        document.documentElement.setAttribute('data-theme', themeMode)
        setThemeState(themeMode)
        return
      }

      if (themeToSet === null) {
        window.localStorage.removeItem(themeLocalStorageKey)
        const implicitPreference = getImplicitPreference()
        document.documentElement.setAttribute('data-theme', implicitPreference || '')
        if (implicitPreference) setThemeState(implicitPreference)
      } else {
        setThemeState(themeToSet)
        window.localStorage.setItem(themeLocalStorageKey, themeToSet)
        document.documentElement.setAttribute('data-theme', themeToSet)
      }
    },
    [themeMode],
  )

  useEffect(() => {
    if (themeMode !== 'both') {
      document.documentElement.setAttribute('data-theme', themeMode)
      setThemeState(themeMode)
      return
    }

    let themeToSet: Theme = defaultTheme
    const preference = window.localStorage.getItem(themeLocalStorageKey)

    if (themeIsValid(preference)) {
      themeToSet = preference
    } else {
      const implicitPreference = getImplicitPreference()

      if (implicitPreference) {
        themeToSet = implicitPreference
      }
    }

    document.documentElement.setAttribute('data-theme', themeToSet)
    setThemeState(themeToSet)
  }, [themeMode])

  return <ThemeContext.Provider value={{ setTheme, theme, themeMode }}>{children}</ThemeContext.Provider>
}

export const useTheme = (): ThemeContextType => useContext(ThemeContext)
