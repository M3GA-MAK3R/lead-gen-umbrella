import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Button } from './ui/Button'
import { ShoppingCart, Star, Users, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { motion } from 'framer-motion'

interface Package {
  id: string
  name: string
  industry: string
  niche: string
  price: number
  lead_count: number
  intent_threshold: number
  description: string
  rating?: number
}

interface LeadPackagesBrowserProps {
  filters?: {
    industry?: string
    budget?: { min: number; max: number }
    intent?: { min: number; max: number }
  }
  onPackageSelect?: (pkg: Package) => void
}

const SAMPLE_PACKAGES: Package[] = [
  {
    id: '1',
    name: 'HVAC Starter Pack',
    industry: 'HVAC',
    niche: 'Residential',
    price: 2500,
    lead_count: 50,
    intent_threshold: 60,
    description: 'High-intent HVAC leads from homeowners actively seeking services',
    rating: 4.8,
  },
  {
    id: '2',
    name: 'Plumbing Pro Bundle',
    industry: 'Plumbing',
    niche: 'Commercial',
    price: 5000,
    lead_count: 100,
    intent_threshold: 75,
    description: 'Commercial plumbing leads with verified budgets',
    rating: 4.9,
  },
  {
    id: '3',
    name: 'Electrical Enterprise',
    industry: 'Electrical',
    niche: 'Industrial',
    price: 10000,
    lead_count: 200,
    intent_threshold: 80,
    description: 'Industrial electrical projects with large budgets',
    rating: 4.7,
  },
  {
    id: '4',
    name: 'Roofing Rapid Response',
    industry: 'Roofing',
    niche: 'Residential',
    price: 3000,
    lead_count: 75,
    intent_threshold: 65,
    description: 'Emergency roofing leads from homeowners with urgent needs',
    rating: 4.6,
  },
  {
    id: '5',
    name: 'IT Services Growth',
    industry: 'IT Services',
    niche: 'SMB',
    price: 4500,
    lead_count: 60,
    intent_threshold: 70,
    description: 'Small business IT service leads with growth potential',
    rating: 4.8,
  },
  {
    id: '6',
    name: 'Marketing Mastery',
    industry: 'Marketing',
    niche: 'Enterprise',
    price: 7500,
    lead_count: 40,
    intent_threshold: 85,
    description: 'Enterprise marketing service leads with high budgets',
    rating: 4.9,
  },
]

export const LeadPackagesBrowser: React.FC<LeadPackagesBrowserProps> = ({
  filters,
  onPackageSelect,
}) => {
  const [selectedPackages, setSelectedPackages] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'price' | 'leads' | 'rating'>('rating')

  const filteredPackages = SAMPLE_PACKAGES.filter((pkg) => {
    if (filters?.industry && pkg.industry !== filters.industry) return false
    if (filters?.budget) {
      if (pkg.price < filters.budget.min || pkg.price > filters.budget.max) return false
    }
    if (filters?.intent) {
      if (pkg.intent_threshold < filters.intent.min || pkg.intent_threshold > filters.intent.max)
        return false
    }
    return true
  })

  const sortedPackages = [...filteredPackages].sort((a, b) => {
    if (sortBy === 'price') return a.price - b.price
    if (sortBy === 'leads') return b.lead_count - a.lead_count
    return (b.rating || 0) - (a.rating || 0)
  })

  const handleSelectPackage = (pkg: Package) => {
    setSelectedPackages((prev) =>
      prev.includes(pkg.id) ? prev.filter((id) => id !== pkg.id) : [...prev, pkg.id]
    )
    onPackageSelect?.(pkg)
  }

  const totalPrice = sortedPackages
    .filter((pkg) => selectedPackages.includes(pkg.id))
    .reduce((sum, pkg) => sum + pkg.price, 0)

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-center">
        <div>
          <label className="text-sm font-medium">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="mt-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="rating">Rating</option>
            <option value="price">Price (Low to High)</option>
            <option value="leads">Lead Count</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedPackages.map((pkg, idx) => (
          <motion.div
            key={pkg.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card
              className={`cursor-pointer transition-all ${
                selectedPackages.includes(pkg.id)
                  ? 'ring-2 ring-primary border-primary'
                  : 'hover:border-primary/50'
              }`}
              onClick={() => handleSelectPackage(pkg)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base">{pkg.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      {pkg.industry} • {pkg.niche}
                    </p>
                  </div>
                  {pkg.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs font-medium">{pkg.rating}</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{pkg.description}</p>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Leads</p>
                      <p className="font-semibold">{pkg.lead_count}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Intent</p>
                      <p className="font-semibold">{pkg.intent_threshold}%</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(pkg.price)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(pkg.price / pkg.lead_count)} per lead
                  </p>
                </div>

                <Button
                  variant={selectedPackages.includes(pkg.id) ? 'default' : 'outline'}
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleSelectPackage(pkg)
                  }}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {selectedPackages.includes(pkg.id) ? 'Selected' : 'Select'}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {selectedPackages.length > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {selectedPackages.length} package(s) selected
                </p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {formatCurrency(totalPrice)}
                </p>
              </div>
              <Button size="lg">Proceed to Checkout</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
