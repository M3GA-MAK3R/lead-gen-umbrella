import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { initializeCollectionsHybrid } from '@/lib/typesense';
import { Home } from './pages/Home'
import { Dashboard } from './pages/Dashboard'
import { Search } from './pages/Search'
import { Menu, X } from 'lucide-react'
import { motion } from 'framer-motion'

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  useEffect(() => {
    try {
      initializeCollectionsHybrid()
    } catch (error) {
      console.error('Failed to initialize collections:', error)
    }
  }, [])

  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground">
        {/* Navigation */}
        <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link to="/" className="flex items-center gap-2 font-bold text-xl">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                  B
                </div>
                <span>Buyer Intent</span>
              </Link>

              {/* Desktop Menu */}
              <div className="hidden md:flex gap-8">
                <Link to="/" className="text-sm font-medium hover:text-primary transition">
                  Home
                </Link>
                <Link to="/search" className="text-sm font-medium hover:text-primary transition">
                  Search
                </Link>
                <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition">
                  Dashboard
                </Link>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="md:hidden pb-4 space-y-2"
              >
                <Link
                  to="/"
                  className="block text-sm font-medium hover:text-primary transition py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Home
                </Link>
                <Link
                  to="/search"
                  className="block text-sm font-medium hover:text-primary transition py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Search
                </Link>
                <Link
                  to="/dashboard"
                  className="block text-sm font-medium hover:text-primary transition py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              </motion.div>
            )}
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>

        {/* Footer */}
        <footer className="border-t border-border bg-card mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h3 className="font-bold mb-4">Buyer Intent</h3>
                <p className="text-sm text-muted-foreground">
                  Advanced lead generation for B2B and B2C businesses.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Product</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><Link to="/search" className="hover:text-primary">Search</Link></li>
                  <li><Link to="/dashboard" className="hover:text-primary">Dashboard</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Company</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><a href="#" className="hover:text-primary">About</a></li>
                  <li><a href="#" className="hover:text-primary">Blog</a></li>
                  <li><a href="#" className="hover:text-primary">Contact</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Legal</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><a href="#" className="hover:text-primary">Privacy</a></li>
                  <li><a href="#" className="hover:text-primary">Terms</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
              <p>&copy; 2024 Buyer Intent. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  )
}
