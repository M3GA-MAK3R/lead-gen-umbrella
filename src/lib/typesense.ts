// Client-side data management for Horizons compatibility
// Uses localStorage for persistence and in-memory search

// API client for production backend
// Supports both localStorage (dev) and API (production) modes

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const USE_API = import.meta.env.VITE_USE_API === 'true' || import.meta.env.MODE === 'production';

export interface B2BLead {
  id: string
  type?: 'B2B'
  company_name: string
  contact_name?: string
  email?: string
  phone?: string
  website?: string
  industry: string
  company_size?: string
  location: string | GeoLocation
  services_needed?: string[]
  description?: string
  intent_score: number
  created_at: number
  updated_at?: number
  rating?: number
  budget?: number
  contact_email?: string
  contact_phone?: string
}

export interface B2CLead {
  id: string
  name: string
  service_category: string
  location: string
  budget: number
  intent_score: number
  email: string
  phone: string
  created_at: number
}

export interface Package {
  id: string
  name: string
  industry: string
  niche: string
  price: number
  lead_count: number
  intent_threshold: number
  description: string
  rating?: number
  created_at: number
}

export interface GeoLocation {
  id: string
  city: string
  state: string
  country: string
  latitude: number
  longitude: number
  lead_density: number
  created_at: number
}

export interface Project {
  id: string
  title: string
  description: string
  category: string
  budget_min: number
  budget_max: number
  location: string
  geo_location?: [number, number] // [lat, lng]
  urgency: string
  requirements: string[]
  b2b_b2c: string
  intent_score: number
  created_at: number
  distance?: number // Added when doing geo search
}

export interface Provider {
  id: string
  name: string
  services: string[]
  niches: string[]
  location: string
  geo_location?: [number, number] // [lat, lng]
  b2b_b2c: string
  min_budget: number
  max_budget: number
  rating: number
  created_at: number
  distance?: number // Added when doing geo search
}

export interface GeoSearchFilters {
  q?: string
  min_budget?: number
  max_budget?: number
  category?: string
  urgency?: string
  min_rating?: number
  service?: string
  b2b_b2c?: string
  limit?: number
}

// Storage keys
const STORAGE_KEYS = {
  B2B_LEADS: 'buyer_intent_b2b_leads',
  B2C_LEADS: 'buyer_intent_b2c_leads',
  PACKAGES: 'buyer_intent_packages',
  GEO_LOCATIONS: 'buyer_intent_geo_locations',
  PROJECTS: 'buyer_intent_projects',
  PROVIDERS: 'buyer_intent_providers',
}

// Mock data
const mockB2BLeads: B2BLead[] = [
  {
    id: '1',
    company_name: 'Acme Corp',
    industry: 'HVAC',
    location: 'Richmond, VA',
    budget: 50000,
    intent_score: 85,
    contact_email: 'contact@acme.com',
    contact_phone: '+1 (555) 123-4567',
    created_at: Math.floor(Date.now() / 1000) - 86400,
  },
  {
    id: '2',
    company_name: 'TechStart Inc',
    industry: 'Software',
    location: 'San Francisco, CA',
    budget: 75000,
    intent_score: 92,
    contact_email: 'hello@techstart.com',
    contact_phone: '+1 (555) 234-5678',
    created_at: Math.floor(Date.now() / 1000) - 172800,
  },
  {
    id: '3',
    company_name: 'Global Solutions',
    industry: 'Consulting',
    location: 'Chicago, IL',
    budget: 25000,
    intent_score: 68,
    contact_email: 'info@globalsol.com',
    contact_phone: '+1 (555) 345-6789',
    created_at: Math.floor(Date.now() / 1000) - 259200,
  },
]

const mockB2CLeads: B2CLead[] = [
  {
    id: '1',
    name: 'John Smith',
    service_category: 'Plumbing',
    location: 'Austin, TX',
    budget: 5000,
    intent_score: 78,
    email: 'john@example.com',
    phone: '+1 (555) 111-2222',
    created_at: Math.floor(Date.now() / 1000) - 86400,
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    service_category: 'Electrical',
    location: 'Denver, CO',
    budget: 8000,
    intent_score: 88,
    email: 'sarah@example.com',
    phone: '+1 (555) 222-3333',
    created_at: Math.floor(Date.now() / 1000) - 172800,
  },
]

const mockPackages: Package[] = [
  {
    id: '1',
    name: 'HVAC Starter Pack',
    industry: 'HVAC',
    niche: 'Residential',
    price: 2999,
    lead_count: 50,
    intent_threshold: 70,
    description: 'Get 50 high-intent HVAC leads',
    rating: 4.8,
    created_at: Math.floor(Date.now() / 1000),
  },
  {
    id: '2',
    name: 'Plumbing Pro Pack',
    industry: 'Plumbing',
    niche: 'Commercial',
    price: 4999,
    lead_count: 100,
    intent_threshold: 75,
    description: 'Get 100 commercial plumbing leads',
    rating: 4.9,
    created_at: Math.floor(Date.now() / 1000),
  },
  {
    id: '3',
    name: 'Electrical Elite',
    industry: 'Electrical',
    niche: 'Residential',
    price: 3499,
    lead_count: 75,
    intent_threshold: 80,
    description: 'Get 75 premium electrical leads',
    rating: 4.7,
    created_at: Math.floor(Date.now() / 1000),
  },
  {
    id: '4',
    name: 'Roofing Rapid',
    industry: 'Roofing',
    niche: 'Residential',
    price: 3999,
    lead_count: 60,
    intent_threshold: 72,
    description: 'Get 60 roofing leads fast',
    rating: 4.6,
    created_at: Math.floor(Date.now() / 1000),
  },
]

const mockProjects: Project[] = [
  {
    id: '1',
    title: 'HVAC System Replacement',
    description: 'Need complete HVAC system replacement for 5000 sq ft office building',
    category: 'HVAC',
    budget_min: 15000,
    budget_max: 25000,
    location: 'Dallas, TX',
    geo_location: [32.7767, -96.7970], // Dallas coordinates
    urgency: '1-2 weeks',
    requirements: ['Licensed contractor', '24/7 service', 'Warranty included'],
    b2b_b2c: 'B2B',
    intent_score: 85.5,
    created_at: Math.floor(Date.now() / 1000) - 86400,
  },
  {
    id: '2',
    title: 'Commercial Plumbing Upgrade',
    description: 'Multi-story office building needs complete plumbing infrastructure upgrade',
    category: 'Plumbing',
    budget_min: 30000,
    budget_max: 50000,
    location: 'Austin, TX',
    geo_location: [30.2672, -97.7431], // Austin coordinates
    urgency: '24-48h',
    requirements: ['Commercial experience', 'Emergency response', 'Insurance coverage'],
    b2b_b2c: 'B2B',
    intent_score: 92.0,
    created_at: Math.floor(Date.now() / 1000) - 172800,
  },
  {
    id: '3',
    title: 'Residential Kitchen Renovation',
    description: 'Complete kitchen remodel including electrical and plumbing',
    category: 'Home Renovation',
    budget_min: 8000,
    budget_max: 15000,
    location: 'Houston, TX',
    geo_location: [29.7604, -95.3698], // Houston coordinates
    urgency: '1-2 weeks',
    requirements: ['Design consultation', 'Permit handling', 'Material sourcing'],
    b2b_b2c: 'B2C',
    intent_score: 75.3,
    created_at: Math.floor(Date.now() / 1000) - 259200,
  },
]

const mockProviders: Provider[] = [
  {
    id: '1',
    name: 'Pro HVAC Solutions',
    services: ['HVAC Installation', 'HVAC Repair', 'Maintenance'],
    niches: ['Commercial', 'Residential'],
    location: 'Dallas, TX',
    geo_location: [32.7767, -96.7970], // Dallas coordinates
    b2b_b2c: 'B2B',
    min_budget: 5000,
    max_budget: 50000,
    rating: 4.8,
    created_at: Math.floor(Date.now() / 1000) - 86400,
  },
  {
    id: '2',
    name: 'Elite Plumbing Services',
    services: ['Emergency Plumbing', 'Commercial Plumbing', 'Pipe Installation'],
    niches: ['Commercial', 'Emergency Services'],
    location: 'Austin, TX',
    geo_location: [30.2672, -97.7431], // Austin coordinates
    b2b_b2c: 'B2B',
    min_budget: 10000,
    max_budget: 100000,
    rating: 4.9,
    created_at: Math.floor(Date.now() / 1000) - 172800,
  },
  {
    id: '3',
    name: 'HomeStyle Renovations',
    services: ['Kitchen Remodel', 'Bathroom Renovation', 'Electrical Work'],
    niches: ['Residential', 'Design'],
    location: 'Houston, TX',
    geo_location: [29.7604, -95.3698], // Houston coordinates
    b2b_b2c: 'B2C',
    min_budget: 2000,
    max_budget: 25000,
    rating: 4.6,
    created_at: Math.floor(Date.now() / 1000) - 259200,
  },
]

// Initialize storage with mock data
export const initializeCollections = () => {
  if (!localStorage.getItem(STORAGE_KEYS.B2B_LEADS)) {
    localStorage.setItem(STORAGE_KEYS.B2B_LEADS, JSON.stringify(mockB2BLeads))
  }
  if (!localStorage.getItem(STORAGE_KEYS.B2C_LEADS)) {
    localStorage.setItem(STORAGE_KEYS.B2C_LEADS, JSON.stringify(mockB2CLeads))
  }
  if (!localStorage.getItem(STORAGE_KEYS.PACKAGES)) {
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(mockPackages))
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(mockProjects))
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROVIDERS)) {
    localStorage.setItem(STORAGE_KEYS.PROVIDERS, JSON.stringify(mockProviders))
  }
}

// Client-side search function
export const searchLeads = (query: string, collection: 'b2b_leads' | 'b2c_leads' | 'packages' | 'projects' | 'providers') => {
  const storageKey = collection === 'b2b_leads' ? STORAGE_KEYS.B2B_LEADS : 
                     collection === 'b2c_leads' ? STORAGE_KEYS.B2C_LEADS :
                     collection === 'packages' ? STORAGE_KEYS.PACKAGES :
                     collection === 'projects' ? STORAGE_KEYS.PROJECTS :
                     STORAGE_KEYS.PROVIDERS

  const data = localStorage.getItem(storageKey)
  if (!data) return []

  const items = JSON.parse(data)
  const lowerQuery = query.toLowerCase()

  return items.filter((item: any) => {
    const searchableText = Object.values(item)
      .filter(v => typeof v === 'string' || Array.isArray(v))
      .map(v => Array.isArray(v) ? v.join(' ') : v)
      .join(' ')
      .toLowerCase()
    return searchableText.includes(lowerQuery)
  })
}

// Search projects specifically
export const searchProjects = (query: string): Project[] => {
  return searchLeads(query, 'projects') as Project[]
}

// Search providers specifically
export const searchProviders = (query: string): Provider[] => {
  return searchLeads(query, 'providers') as Provider[]
}

// Add lead function
export const addLead = (lead: B2BLead | B2CLead, collection: 'b2b_leads' | 'b2c_leads') => {
  const storageKey = collection === 'b2b_leads' ? STORAGE_KEYS.B2B_LEADS : STORAGE_KEYS.B2C_LEADS
  const data = localStorage.getItem(storageKey)
  const items = data ? JSON.parse(data) : []
  
  const newLead = {
    ...lead,
    id: Date.now().toString(),
    created_at: Math.floor(Date.now() / 1000),
  }
  
  items.push(newLead)
  localStorage.setItem(storageKey, JSON.stringify(items))
  return newLead
}

// Get all leads
export const getAllLeads = (collection: 'b2b_leads' | 'b2c_leads') => {
  const storageKey = collection === 'b2b_leads' ? STORAGE_KEYS.B2B_LEADS : STORAGE_KEYS.B2C_LEADS
  const data = localStorage.getItem(storageKey)
  return data ? JSON.parse(data) : []
}

// Export leads function
export const exportLeads = (collection: 'b2b_leads' | 'b2c_leads', format: 'csv' | 'json') => {
  const leads = getAllLeads(collection)

  if (format === 'json') {
    return JSON.stringify(leads, null, 2)
  }

  // CSV format
  if (leads.length === 0) return ''
  const headers = Object.keys(leads[0])
  const csv = [
    headers.join(','),
    ...leads.map((lead: any) =>
      headers.map((h) => `"${lead[h] || ''}"`).join(',')
    ),
  ].join('\n')
  return csv
}

// ============================================================================
// API FUNCTIONS FOR PRODUCTION BACKEND
// ============================================================================

// API helper function
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// API-based search with TikTok algorithm
export const searchLeadsAPI = async (query: string, filters: any = {}) => {
  if (!USE_API) {
    // Fallback to localStorage for development
    return searchLeads(query, 'b2b_leads');
  }

  try {
    const params = new URLSearchParams({
      q: query || '*',
      ...filters,
    });

    const result = await apiRequest(`/leads/search?${params}`);
    return result.data?.leads || [];
  } catch (error) {
    console.error('API search failed, falling back to localStorage:', error);
    return searchLeads(query, 'b2b_leads');
  }
};


// API-based add lead
export const addLeadAPI = async (lead: B2BLead | B2CLead, collection: 'b2b_leads' | 'b2c_leads') => {
  if (!USE_API) {
    // Fallback to localStorage
    return addLead(lead, collection);
  }

  try {
    const result = await apiRequest('/leads', {
      method: 'POST',
      body: JSON.stringify({
        ...lead,
        type: collection === 'b2b_leads' ? 'B2B' : 'B2C',
      }),
    });
    return result.data;
  } catch (error) {
    console.error('API add lead failed, falling back to localStorage:', error);
    return addLead(lead, collection);
  }
};




// API-based project search
export const searchProjectsAPI = async (query: string, filters: any = {}) => {
  if (!USE_API) {
    // Fallback to localStorage search
    return searchProjects(query);
  }

  try {
    const params = new URLSearchParams({
      q: query || '*',
      ...filters,
    });

    const result = await apiRequest(`/leads/search/projects?${params}`);
    return result.data?.projects || [];
  } catch (error) {
    console.error('API project search failed, falling back to localStorage:', error);
    return searchProjects(query);
  }
};

// API-based provider search
export const searchProvidersAPI = async (query: string, filters: any = {}) => {
  if (!USE_API) {
    // Fallback to localStorage search
    return searchProviders(query);
  }

  try {
    const params = new URLSearchParams({
      q: query || '*',
      ...filters,
    });

    const result = await apiRequest(`/leads/search/providers?${params}`);
    return result.data?.providers || [];
  } catch (error) {
    console.error('API provider search failed, falling back to localStorage:', error);
    return searchProviders(query);
  }
};

// Combined project and provider search
export const searchProjectsAndProvidersAPI = async (query: string, filters: any = {}) => {
  if (!USE_API) {
    return {
      projects: searchProjects(query),
      providers: searchProviders(query)
    };
  }

  try {
    const [projectResults, providerResults] = await Promise.all([
      searchProjectsAPI(query, filters),
      searchProvidersAPI(query, filters)
    ]);

    return {
      projects: projectResults,
      providers: providerResults
    };
  } catch (error) {
    console.error('Combined API search failed:', error);
    return {
      projects: searchProjects(query),
      providers: searchProviders(query)
    };
  }
};

// AirBnB-style geo search for projects
export const searchProjectsGeoAPI = async (lat: number, lng: number, radius = 25, unit = 'mi', filters: GeoSearchFilters = {}) => {
  if (!USE_API) {
    // Fallback to localStorage (without geo filtering)
    return searchProjects(filters.q || '');
  }

  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius: radius.toString(),
      unit: unit,
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, String(value)])
      )
    });

    const result = await apiRequest(`/leads/search/projects/geo?${params}`);
    return result.data?.projects || [];
  } catch (error) {
    console.error('Geo search projects API failed, falling back to localStorage:', error);
    return searchProjects(filters.q || '');
  }
};

// AirBnB-style geo search for providers
export const searchProvidersGeoAPI = async (lat: number, lng: number, radius = 25, unit = 'mi', filters: GeoSearchFilters = {}) => {
  if (!USE_API) {
    // Fallback to localStorage (without geo filtering)
    return searchProviders(filters.q || '');
  }

  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius: radius.toString(),
      unit: unit,
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, String(value)])
      )
    });

    const result = await apiRequest(`/leads/search/providers/geo?${params}`);
    return result.data?.providers || [];
  } catch (error) {
    console.error('Geo search providers API failed, falling back to localStorage:', error);
    return searchProviders(filters.q || '');
  }
};

// Combined AirBnB-style geo search
export const searchGeoNearbyAPI = async (lat: number, lng: number, radius = 25, unit = 'mi', filters: GeoSearchFilters = {}) => {
  if (!USE_API) {
    return {
      projects: searchProjects(filters.q || ''),
      providers: searchProviders(filters.q || '')
    };
  }

  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius: radius.toString(),
      unit: unit,
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, String(value)])
      )
    });

    const result = await apiRequest(`/leads/search/geo/nearby?${params}`);
    return {
      projects: result.data?.projects || [],
      providers: result.data?.providers || [],
      search_center: result.data?.search_center,
      radius: result.data?.radius,
      unit: result.data?.unit
    };
  } catch (error) {
    console.error('Combined geo search API failed:', error);
    return {
      projects: searchProjects(filters.q || ''),
      providers: searchProviders(filters.q || '')
    };
  }
};

// Hybrid initialization - use API if available, fallback to localStorage
export const initializeCollectionsHybrid = async () => {
  if (USE_API) {
    try {
      // Try to fetch initial data from API
      const result = await apiRequest('/leads/sample');
      if (result.success) {
        console.log('Connected to production API');
        return;
      }
    } catch (error) {
      console.log('API not available, using localStorage mode');
    }
  }
  
  // Fallback to localStorage initialization
  initializeCollections();
};
