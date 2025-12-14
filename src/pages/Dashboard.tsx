import React, { useState, useEffect } from 'react'
import { LeadsDashboard } from '@/components/LeadsDashboard'

export const Dashboard: React.FC = () => {
  const [leads, setLeads] = useState<any[]>([])

  useEffect(() => {
    // Mock data for demo
    const mockLeads = [
      {
        id: '1',
        name: 'Acme Corp',
        email: 'contact@acme.com',
        phone: '+1 (555) 123-4567',
        location: 'New York, NY',
        budget: 50000,
        intent_score: 85,
        created_at: Math.floor(Date.now() / 1000) - 86400,
      },
      {
        id: '2',
        name: 'TechStart Inc',
        email: 'hello@techstart.com',
        phone: '+1 (555) 234-5678',
        location: 'San Francisco, CA',
        budget: 75000,
        intent_score: 92,
        created_at: Math.floor(Date.now() / 1000) - 172800,
      },
      {
        id: '3',
        name: 'Global Solutions',
        email: 'info@globalsol.com',
        phone: '+1 (555) 345-6789',
        location: 'Chicago, IL',
        budget: 25000,
        intent_score: 68,
        created_at: Math.floor(Date.now() / 1000) - 259200,
      },
    ]
    setLeads(mockLeads)
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Leads Dashboard</h1>
        <p className="text-muted-foreground">
          Manage, analyze, and export your captured leads
        </p>
      </div>

      <LeadsDashboard leads={leads} />
    </div>
  )
}
