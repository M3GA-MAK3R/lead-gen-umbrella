import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { searchLeads, searchLeadsAPI, searchProjectsAndProvidersAPI } from '@/lib/typesense'

interface TypesenseSearchProps {
  onResults?: (results: any[]) => void
}

export const TypesenseSearch: React.FC<TypesenseSearchProps> = ({ onResults }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [showResults, setShowResults] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) {
      setResults([])
      setShowResults(false)
      return
    }

    try {
      // Use combined API search for projects, providers, and existing leads
      const [combinedResults, apiResults] = await Promise.all([
        searchProjectsAndProvidersAPI(query),
        searchLeadsAPI(query)
      ])

      // Format B2B leads from API
      const b2bResults = apiResults.map((r: any) => ({
        id: r.id,
        title: r.company_name,
        type: 'B2B Lead',
        description: `${r.industry} - ${r.location}`,
        metadata: r,
      }))

      // Format projects from new API
      const projectResults = combinedResults.projects.map((r: any) => ({
        id: `project-${r.id}`,
        title: r.title,
        type: 'Project',
        description: `${r.category} - ${r.location} - $${r.budget_min}-${r.budget_max}`,
        metadata: r,
      }))

      // Format providers from new API  
      const providerResults = combinedResults.providers.map((r: any) => ({
        id: `provider-${r.id}`,
        title: r.name,
        type: 'Provider',
        description: `${r.services.join(', ')} - ${r.location} - Rating: ${r.rating}`,
        metadata: r,
      }))

      // Include B2C leads and packages from localStorage
      const b2cResults = searchLeads(query, 'b2c_leads').map((r: any) => ({
        id: r.id,
        title: r.name,
        type: 'B2C Lead',
        description: `${r.service_category} - ${r.location}`,
        metadata: r,
      }))

      const packageResults = searchLeads(query, 'packages').map((r: any) => ({
        id: r.id,
        title: r.name,
        type: 'Package',
        description: `${r.niche} - ${r.industry}`,
        metadata: r,
      }))

      const combined = [...projectResults, ...providerResults, ...b2bResults, ...b2cResults, ...packageResults]
      setResults(combined)
      onResults?.(combined)
      setShowResults(true)
    } catch (error) {
      console.error('Search failed:', error)
      setResults([])
      setShowResults(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Search leads, packages, niches..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        </div>
        <Button type="submit">
          <Search className="w-4 h-4" />
        </Button>
      </form>

      {showResults && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Search Results ({results.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No results found. Try a different search.
              </p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {results.map((result) => (
                  <div
                    key={result.id}
                    className="p-3 border border-border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{result.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {result.description}
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/20 text-primary ml-2">
                        {result.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
