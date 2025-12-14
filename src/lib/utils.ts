import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const INDUSTRIES = [
  'HVAC',
  'Plumbing',
  'Electrical',
  'Roofing',
  'Landscaping',
  'Cleaning',
  'IT Services',
  'Marketing',
  'Consulting',
  'Real Estate',
  'Healthcare',
  'Finance',
  'Retail',
  'Manufacturing',
  'Logistics',
]

export const NICHES = [
  'Residential',
  'Commercial',
  'Industrial',
  'Government',
  'Enterprise',
  'SMB',
  'Startup',
]

export const BUDGET_RANGES = [
  { label: 'Under $1K', min: 0, max: 1000 },
  { label: '$1K - $5K', min: 1000, max: 5000 },
  { label: '$5K - $10K', min: 5000, max: 10000 },
  { label: '$10K - $50K', min: 10000, max: 50000 },
  { label: '$50K+', min: 50000, max: Infinity },
]

export const INTENT_LEVELS = [
  { label: 'Low', min: 0, max: 33 },
  { label: 'Medium', min: 33, max: 66 },
  { label: 'High', min: 66, max: 100 },
]
