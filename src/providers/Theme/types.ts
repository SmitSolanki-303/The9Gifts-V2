export type Theme = 'dark' | 'light'
export type ThemeMode = 'light' | 'dark' | 'both'

export interface ThemeContextType {
  setTheme: (theme: Theme | null) => void // eslint-disable-line no-unused-vars
  theme?: Theme | null
  themeMode?: ThemeMode
}

export function themeIsValid(string: null | string): string is Theme {
  return string ? ['dark', 'light'].includes(string) : false
}
