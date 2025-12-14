import React, { useState } from 'react'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { addLead } from '@/lib/typesense'
import { INDUSTRIES, NICHES } from '@/lib/utils'
import { Mail, Phone, Building2, MapPin, DollarSign } from 'lucide-react'

interface LeadCaptureFormProps {
  type?: 'b2b' | 'b2c'
  onSuccess?: () => void
}

export const LeadCaptureForm: React.FC<LeadCaptureFormProps> = ({
  type = 'b2b',
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    industry: '',
    niche: '',
    location: '',
    budget: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const intentScore = Math.floor(Math.random() * 100)
      const collection = type === 'b2b' ? 'b2b_leads' : 'b2c_leads'

      const leadData = type === 'b2b'
        ? {
            company_name: formData.name,
            industry: formData.industry,
            location: formData.location,
            budget: parseInt(formData.budget) || 0,
            intent_score: intentScore,
            contact_email: formData.email,
            contact_phone: formData.phone,
          }
        : {
            name: formData.name,
            service_category: formData.industry,
            location: formData.location,
            budget: parseInt(formData.budget) || 0,
            intent_score: intentScore,
            email: formData.email,
            phone: formData.phone,
          }

      await addLead(leadData, collection)
      setSubmitted(true)
      setFormData({
        name: '',
        email: '',
        phone: '',
        industry: '',
        niche: '',
        location: '',
        budget: '',
      })

      onSuccess?.()

      setTimeout(() => setSubmitted(false), 3000)
    } catch (error) {
      console.error('Error submitting lead:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {type === 'b2b' ? 'B2B Lead Capture' : 'B2C Lead Capture'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {submitted ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">✓</div>
            <p className="text-green-500 font-medium">Lead submitted successfully!</p>
            <p className="text-sm text-muted-foreground mt-2">
              We'll be in touch soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium flex items-center gap-2 mb-1">
                <Building2 className="w-4 h-4" />
                {type === 'b2b' ? 'Company Name' : 'Name'}
              </label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={type === 'b2b' ? 'Acme Corp' : 'John Doe'}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium flex items-center gap-2 mb-1">
                <Mail className="w-4 h-4" />
                Email
              </label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="contact@example.com"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium flex items-center gap-2 mb-1">
                <Phone className="w-4 h-4" />
                Phone
              </label>
              <Input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Industry</label>
              <select
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              >
                <option value="">Select an industry</option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Niche</label>
              <select
                name="niche"
                value={formData.niche}
                onChange={handleChange}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select a niche</option>
                {NICHES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4" />
                Location
              </label>
              <Input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, State"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium flex items-center gap-2 mb-1">
                <DollarSign className="w-4 h-4" />
                Budget
              </label>
              <Input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                placeholder="5000"
                min="0"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Lead'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
