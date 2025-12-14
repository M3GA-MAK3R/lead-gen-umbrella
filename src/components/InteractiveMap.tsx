import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Button } from './ui/Button'
import { MapPin, Navigation } from 'lucide-react'

interface MapProps {
  onLocationChange?: (lat: number, lon: number, radius: number) => void
  initialLat?: number
  initialLon?: number
  initialRadius?: number
}

export const InteractiveMap: React.FC<MapProps> = ({
  onLocationChange,
  initialLat = 37.7749,
  initialLon = -122.4194,
  initialRadius = 50,
}) => {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const circle = useRef<L.Circle | null>(null)
  const marker = useRef<L.Marker | null>(null)
  const [radius, setRadius] = useState(initialRadius)
  const [lat, setLat] = useState(initialLat)
  const [lon, setLon] = useState(initialLon)

  useEffect(() => {
    if (!mapContainer.current) return

    // Initialize map
    map.current = L.map(mapContainer.current).setView([lat, lon], 10)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current)

    // Add marker
    marker.current = L.marker([lat, lon], {
      icon: L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
    }).addTo(map.current)

    // Add circle
    circle.current = L.circle([lat, lon], {
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.1,
      radius: radius * 1000,
    }).addTo(map.current)

    // Handle map clicks
    map.current.on('click', (e: L.LeafletMouseEvent) => {
      const newLat = e.latlng.lat
      const newLon = e.latlng.lng
      setLat(newLat)
      setLon(newLon)

      if (marker.current) {
        marker.current.setLatLng([newLat, newLon])
      }
      if (circle.current) {
        circle.current.setLatLng([newLat, newLon])
      }

      onLocationChange?.(newLat, newLon, radius)
    })

    return () => {
      map.current?.remove()
    }
  }, [])

  const handleRadiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRadius = parseFloat(e.target.value)
    setRadius(newRadius)

    if (circle.current) {
      circle.current.setRadius(newRadius * 1000)
    }

    onLocationChange?.(lat, lon, newRadius)
  }

  const handleGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const newLat = position.coords.latitude
        const newLon = position.coords.longitude
        setLat(newLat)
        setLon(newLon)

        if (map.current) {
          map.current.setView([newLat, newLon], 10)
        }
        if (marker.current) {
          marker.current.setLatLng([newLat, newLon])
        }
        if (circle.current) {
          circle.current.setLatLng([newLat, newLon])
        }

        onLocationChange?.(newLat, newLon, radius)
      })
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Location Radius Search
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div ref={mapContainer} className="w-full h-96 rounded-lg border border-border" />

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Radius: {radius} km
          </label>
          <input
            type="range"
            min="10"
            max="500"
            step="10"
            value={radius}
            onChange={handleRadiusChange}
            className="w-full"
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleGeolocation}
            variant="outline"
            className="flex-1"
          >
            <Navigation className="w-4 h-4 mr-2" />
            Use My Location
          </Button>
        </div>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>Latitude: {lat.toFixed(4)}</p>
          <p>Longitude: {lon.toFixed(4)}</p>
          <p>Radius: {radius} km</p>
        </div>
      </CardContent>
    </Card>
  )
}
