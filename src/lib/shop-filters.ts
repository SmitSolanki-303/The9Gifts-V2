export interface PriceBracket {
  id: string
  label: string
  minInr: number
  maxInr?: number
}

export const PRICE_BRACKETS: PriceBracket[] = [
  { id: '0-500', label: 'Under ₹500', minInr: 0, maxInr: 500 },
  { id: '501-1500', label: '₹501 – ₹1,500', minInr: 501, maxInr: 1500 },
  { id: '1501-2500', label: '₹1,501 – ₹2,500', minInr: 1501, maxInr: 2500 },
  { id: '2501-5000', label: '₹2,501 – ₹5,000', minInr: 2501, maxInr: 5000 },
  { id: '5001-plus', label: 'Above ₹5,000', minInr: 5001 },
]

export const PRICE_BRACKET_MAP = new Map(PRICE_BRACKETS.map((b) => [b.id, b]))
