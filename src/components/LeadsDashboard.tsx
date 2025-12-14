import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Button } from './ui/Button'
import { Download, Trash2, Eye, BarChart3 } from 'lucide-react'
import { exportLeads } from '@/lib/typesense'
import { formatCurrency, formatDate } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  location: string
  budget: number
  intent_score: number
  created_at: number
}

interface LeadsDashboardProps {
  leads?: Lead[]
  onRefresh?: () => void
}

export const LeadsDashboard: React.FC<LeadsDashboardProps> = ({ leads = [], onRefresh }) => {
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [exportFormat, setExportFormat] = useState<'json' | 'csv'>('json')
  const [exporting, setExporting] = useState(false)
  const [analyticsData, setAnalyticsData] = useState<any[]>([])

  useEffect(() => {
    // Generate analytics data
    const intentDistribution = [
      { range: '0-33', count: leads.filter((l) => l.intent_score < 33).length },
      { range: '34-66', count: leads.filter((l) => l.intent_score >= 33 && l.intent_score < 66).length },
      { range: '67-100', count: leads.filter((l) => l.intent_score >= 66).length },
    ]
    setAnalyticsData(intentDistribution)
  }, [leads])

  const handleExport = async () => {
    setExporting(true)
    try {
      const data = await exportLeads('b2b_leads', exportFormat)
      const element = document.createElement('a')
      const file = new Blob([data], {
        type: exportFormat === 'json' ? 'application/json' : 'text/csv',
      })
      element.href = URL.createObjectURL(file)
      element.download = `leads.${exportFormat}`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    } catch (error) {
      console.error('Export error:', error)
    } finally {
      setExporting(false)
    }
  }

  const handleSelectAll = () => {
    if (selectedLeads.length === leads.length) {
      setSelectedLeads([])
    } else {
      setSelectedLeads(leads.map((l) => l.id))
    }
  }

  const totalBudget = leads.reduce((sum, lead) => sum + lead.budget, 0)
  const avgIntentScore =
    leads.length > 0 ? Math.round(leads.reduce((sum, lead) => sum + lead.intent_score, 0) / leads.length) : 0

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-primary">{leads.length}</div>
            <p className="text-sm text-muted-foreground mt-1">Total Leads</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-primary">{avgIntentScore}%</div>
            <p className="text-sm text-muted-foreground mt-1">Avg Intent Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-primary">{formatCurrency(totalBudget)}</div>
            <p className="text-sm text-muted-foreground mt-1">Total Budget</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-primary">
              {leads.filter((l) => l.intent_score >= 70).length}
            </div>
            <p className="text-sm text-muted-foreground mt-1">High Intent</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Intent Score Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Leads Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Leads</CardTitle>
            <div className="flex gap-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as any)}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="json">JSON</option>
                <option value="csv">CSV</option>
              </select>
              <Button onClick={handleExport} disabled={exporting} size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                {exporting ? 'Exporting...' : 'Export'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No leads yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedLeads.length === leads.length}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th className="text-left py-3 px-4">Name</th>
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Location</th>
                    <th className="text-left py-3 px-4">Budget</th>
                    <th className="text-left py-3 px-4">Intent</th>
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b border-border hover:bg-accent/50">
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedLeads.includes(lead.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedLeads([...selectedLeads, lead.id])
                            } else {
                              setSelectedLeads(selectedLeads.filter((id) => id !== lead.id))
                            }
                          }}
                        />
                      </td>
                      <td className="py-3 px-4 font-medium">{lead.name}</td>
                      <td className="py-3 px-4">{lead.email}</td>
                      <td className="py-3 px-4">{lead.location}</td>
                      <td className="py-3 px-4">{formatCurrency(lead.budget)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            lead.intent_score >= 70
                              ? 'bg-green-500/20 text-green-500'
                              : lead.intent_score >= 40
                              ? 'bg-yellow-500/20 text-yellow-500'
                              : 'bg-red-500/20 text-red-500'
                          }`}
                        >
                          {lead.intent_score}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {formatDate(lead.created_at)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
