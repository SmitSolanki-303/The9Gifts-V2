/**
 * Truncates a string (such as a filename) in the middle rather than at the end,
 * preserving both the leading prefix and the trailing version/extension.
 */
export function truncateMiddle(value: string, maxLength = 28): string {
  if (!value || value.length <= maxLength) {
    return value
  }

  const ellipsis = '…'
  const charsToShow = maxLength - ellipsis.length
  const frontChars = Math.ceil(charsToShow * 0.55)
  const backChars = Math.floor(charsToShow * 0.45)

  return `${value.slice(0, frontChars)}${ellipsis}${value.slice(value.length - backChars)}`
}
