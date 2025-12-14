import React, { useState } from 'react'
import { TypesenseSearch } from '@/components/TypesenseSearch'
import { GeoSearch } from '@/components/GeoSearch'
import { InteractiveMap } from '@/components/InteractiveMap'
import { LeadCaptureForm } from '@/components/LeadCaptureForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'

export const Search: React.FC = () => {
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [geoResults, setGeoResults] = useState<{ projects: any[], providers: any[] }>({ projects: [], providers: [] })

  const handleGeoResults = (results: { projects: any[], providers: any[] }) => {
    setGeoResults(results)
    // Combine for unified display if needed
    const combined = [
      ...results.projects.map(p => ({ ...p, type: 'Project' })),
      ...results.providers.map(p => ({ ...p, type: 'Provider' }))
    ]
    setSearchResults(combined)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Lead Search & Discovery</h1>
        <p className="text-muted-foreground">
          Find high-intent leads using AirBnB-style geo search, semantic search, and advanced filters
        </p>
      </div>

      <Tabs defaultValue="search" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="search">Search</TabsTrigger>
          <TabsTrigger value="map">Geo-Target</TabsTrigger>
          <TabsTrigger value="capture">Capture</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-6">
          <TypesenseSearch onResults={setSearchResults} />
        </TabsContent>

        <TabsContent value="map" className="space-y-6">
          <GeoSearch onResults={handleGeoResults} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <InteractiveMap />
            </div>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Radius Search Tips</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <h4 className="font-semibold mb-2">How to use:</h4>
                    <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                      <li>Click on the map to set location</li>
                      <li>Adjust radius slider (10-500 km)</li>
                      <li>Use your geolocation</li>
                      <li>View leads in selected area</li>
                    </ol>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Pro Tips:</h4>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Start with 50km radius</li>
                      <li>Combine with intent filters</li>
                      <li>Export results for follow-up</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="capture" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LeadCaptureForm type="b2b" />
            <LeadCaptureForm type="b2c" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
