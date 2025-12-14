import React, { useState, useEffect } from 'react'
import { MapPin, Search, Sliders } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { searchGeoNearbyAPI, type Project, type Provider, type GeoSearchFilters } from '@/lib/typesense'

interface GeoSearchProps {
  onResults?: (results: { projects: Project[], providers: Provider[] }) => void
}

export const GeoSearch: React.FC<GeoSearchProps> = ({ onResults }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null)
  const [radius, setRadius] = useState(25)
  const [filters, setFilters] = useState<GeoSearchFilters>({})
  const [results, setResults] = useState<{ projects: Project[], providers: Provider[] }>({ projects: [], providers: [] })
  const [isSearching, setIsSearching] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
        },
        (error) => {
          console.error('Error getting location:', error)
          // Default to Dallas, TX for demo
          setUserLocation({ lat: 32.7767, lng: -96.7970 })
        }
      )
    } else {
      // Default location
      setUserLocation({ lat: 32.7767, lng: -96.7970 })
    }
  }, [])

  const handleGeoSearch = async () => {
    if (!userLocation) return

    setIsSearching(true)
    try {
      const searchResults = await searchGeoNearbyAPI(
        userLocation.lat,
        userLocation.lng,
        radius,
        'mi',
        filters
      )

      setResults(searchResults)
      onResults?.(searchResults)
    } catch (error) {
      console.error('Geo search failed:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const updateFilter = (key: keyof GeoSearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            AirBnB-Style Geo Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Location and Radius */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Your Location</label>
              <div className="text-sm text-gray-600">
                {userLocation ? 
                  `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : 
                  'Getting location...'
                }
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Radius (miles)</label>
              <Input
                type="number"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                min="1"
                max="500"
                className="w-full"
              />
            </div>
          </div>

          {/* Advanced Filters Toggle */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Sliders className="h-4 w-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>

            <Button
              onClick={handleGeoSearch}
              disabled={!userLocation || isSearching}
              className="flex items-center gap-2"
            >
              <Search className="h-4 w-4" />
              {isSearching ? 'Searching...' : 'Search Nearby'}
            </Button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium mb-1">Search Query</label>
                <Input
                  placeholder="Keywords..."
                  value={filters.q || ''}
                  onChange={(e) => updateFilter('q', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={filters.category || ''}
                  onChange={(e) => updateFilter('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  <option value="HVAC">HVAC</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Home Renovation">Home Renovation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Min Budget</label>
                <Input
                  type="number"
                  placeholder="Min $"
                  value={filters.min_budget || ''}
                  onChange={(e) => updateFilter('min_budget', Number(e.target.value) || undefined)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Max Budget</label>
                <Input
                  type="number"
                  placeholder="Max $"
                  value={filters.max_budget || ''}
                  onChange={(e) => updateFilter('max_budget', Number(e.target.value) || undefined)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Urgency</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={filters.urgency || ''}
                  onChange={(e) => updateFilter('urgency', e.target.value)}
                >
                  <option value="">Any Urgency</option>
                  <option value="24-48h">24-48 hours</option>
                  <option value="1-2 weeks">1-2 weeks</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Min Rating</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={filters.min_rating || ''}
                  onChange={(e) => updateFilter('min_rating', Number(e.target.value) || undefined)}
                >
                  <option value="">Any Rating</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.8">4.8+ Stars</option>
                </select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {(results.projects.length > 0 || results.providers.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Projects Results */}
          {results.projects.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Nearby Projects ({results.projects.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.projects.map((project) => (
                    <div key={project.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium">{project.title}</h3>
                        {project.distance !== undefined && (
                          <span className="text-sm text-gray-600">
                            {project.distance.toFixed(1)} mi
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{project.category} • {project.b2b_b2c}</span>
                        <span>${project.budget_min.toLocaleString()} - ${project.budget_max.toLocaleString()}</span>
                      </div>
                      <div className="mt-2 flex justify-between items-center text-xs">
                        <span className="text-blue-600">Intent Score: {project.intent_score}</span>
                        <span className="text-orange-600">Urgency: {project.urgency}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Providers Results */}
          {results.providers.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Nearby Providers ({results.providers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.providers.map((provider) => (
                    <div key={provider.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium">{provider.name}</h3>
                        {provider.distance !== undefined && (
                          <span className="text-sm text-gray-600">
                            {provider.distance.toFixed(1)} mi
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        {provider.services.join(', ')}
                      </div>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{provider.niches.join(', ')} • {provider.b2b_b2c}</span>
                        <span>⭐ {provider.rating}</span>
                      </div>
                      <div className="mt-2 text-xs text-green-600">
                        Budget: ${provider.min_budget.toLocaleString()} - ${provider.max_budget.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
