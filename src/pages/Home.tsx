import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Search, MapPin, BarChart3, Zap } from 'lucide-react'
import { motion } from 'framer-motion'

export const Home: React.FC = () => {
  const features = [
    {
      icon: Search,
      title: 'Intelligent Search',
      description: 'Semantic and hybrid search across leads, packages, and niches',
    },
    {
      icon: MapPin,
      title: 'Geo-Targeting',
      description: 'Find leads within custom radius using interactive map',
    },
    {
      icon: BarChart3,
      title: 'Intent Scoring',
      description: 'AI-powered intent analysis for high-quality leads',
    },
    {
      icon: Zap,
      title: 'Real-Time Analytics',
      description: 'Track lead quality and conversion metrics',
    },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6">
              Find High-Intent Buyers
              <span className="block text-primary">In Real Time</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Advanced lead generation platform powered by Typesense search, OpenStreetMap geo-targeting, and AI-driven intent scoring.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/search">
                <Button size="lg">Start Searching</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full">
                    <CardContent className="pt-6">
                      <Icon className="w-12 h-12 text-primary mb-4" />
                      <h3 className="font-semibold mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Find Your Next Customer?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of businesses using Buyer Intent to generate qualified leads.
          </p>
          <Link to="/search">
            <Button size="lg">Get Started Free</Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
