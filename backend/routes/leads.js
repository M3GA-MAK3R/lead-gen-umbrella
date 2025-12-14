import express from 'express';
import mcpIntegration from '../services/mcp-integration.js';
const router = express.Router();
// Mock leads data for testing
const mockLeads = [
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
  }
];
// Get sample leads
router.get('/sample', (req, res) => {
  res.json({ 
    success: true, 
    data: { leads: mockLeads },
    message: 'Sample leads retrieved successfully'
  });
});
// Search leads
router.get('/search', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  const filtered = mockLeads.filter(lead => 
    lead.company_name.toLowerCase().includes(query) ||
    lead.industry.toLowerCase().includes(query)
  );
  
  res.json({ 
    success: true, 
    data: { leads: filtered }
  });
});
// Mock embedding generation helper
function generateMockEmbedding(text) {
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(384).fill(0);
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    for (let j = 0; j < word.length; j++) {
      const charCode = word.charCodeAt(j);
      const index = (charCode * (i + 1)) % 384;
      embedding[index] += Math.sin(charCode * 0.1) * 0.1;
    }
  }
  
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => val / (magnitude || 1));
}
// Mock projects data with geo coordinates and embeddings
const mockProjects = [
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
    get content_embedding() {
      return generateMockEmbedding(`${this.title} ${this.description} ${this.category}`);
    }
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
    get content_embedding() {
      return generateMockEmbedding(`${this.title} ${this.description} ${this.category}`);
    }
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
    get content_embedding() {
      return generateMockEmbedding(`${this.title} ${this.description} ${this.category}`);
    }
  },
];
// Mock providers data with geo coordinates
const mockProviders = [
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
    get content_embedding() {
      return generateMockEmbedding(`${this.name} ${this.services.join(' ')} ${this.niches.join(' ')}`);
    }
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
    get content_embedding() {
      return generateMockEmbedding(`${this.name} ${this.services.join(' ')} ${this.niches.join(' ')}`);
    }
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
    get content_embedding() {
      return generateMockEmbedding(`${this.name} ${this.services.join(' ')} ${this.niches.join(' ')}`);
    }
  },
];
// Add new lead
router.post('/', (req, res) => {
  const newLead = {
    ...req.body,
    id: Date.now().toString(),
    created_at: Math.floor(Date.now() / 1000)
  };
  
  mockLeads.push(newLead);
  res.json({ 
    success: true, 
    data: newLead 
  });
});
// Search projects
router.get('/search/projects', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  const filtered = mockProjects.filter(project => 
    project.title.toLowerCase().includes(query) ||
    project.description.toLowerCase().includes(query) ||
    project.category.toLowerCase().includes(query) ||
    project.location.toLowerCase().includes(query)
  );
  
  // Filter by intent score > 50 (warmer projects)
  const warmProjects = filtered.filter(p => p.intent_score > 50);
  
  // Sort by intent score and creation date
  const sorted = warmProjects.sort((a, b) => {
    if (b.intent_score !== a.intent_score) {
      return b.intent_score - a.intent_score;
    }
    return b.created_at - a.created_at;
  });
  
  res.json({ 
    success: true, 
    data: { projects: sorted }
  });
});
// Search providers  
router.get('/search/providers', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  const filtered = mockProviders.filter(provider => 
    provider.name.toLowerCase().includes(query) ||
    provider.services.some(s => s.toLowerCase().includes(query)) ||
    provider.niches.some(n => n.toLowerCase().includes(query)) ||
    provider.location.toLowerCase().includes(query)
  );
  
  res.json({ 
    success: true, 
    data: { providers: filtered }
  });
});
// Combined search for projects and providers
router.get('/search/combined', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  
  // Search projects
  const projectResults = mockProjects.filter(project => 
    project.title.toLowerCase().includes(query) ||
    project.description.toLowerCase().includes(query) ||
    project.category.toLowerCase().includes(query)
  ).filter(p => p.intent_score > 50);
  
  // Search providers
  const providerResults = mockProviders.filter(provider => 
    provider.name.toLowerCase().includes(query) ||
    provider.services.some(s => s.toLowerCase().includes(query)) ||
    provider.niches.some(n => n.toLowerCase().includes(query))
  );
  
  res.json({ 
    success: true, 
    data: { 
      projects: projectResults,
      providers: providerResults
    }
  });
});
// AirBnB-style geo search for projects
router.get('/search/projects/geo', (req, res) => {
  const { lat, lng, radius = 25, unit = 'mi', min_budget, max_budget, category, urgency } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({
      success: false,
      error: 'Latitude and longitude are required'
    });
  }
  // Mock geo filtering - in real app this would use Typesense geopoint search
  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const radiusNum = parseFloat(radius);
  
  // Simple distance calculation (not accurate, for demo purposes)
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 3959; // Earth radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + 
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };
  let filtered = mockProjects.filter(project => {
    const distance = calculateDistance(userLat, userLng, project.geo_location[0], project.geo_location[1]);
    return distance <= radiusNum && project.intent_score > 50;
  });
  // Apply additional filters
  if (min_budget) filtered = filtered.filter(p => p.budget_min >= parseInt(min_budget));
  if (max_budget) filtered = filtered.filter(p => p.budget_max <= parseInt(max_budget));
  if (category) filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (urgency) filtered = filtered.filter(p => p.urgency.toLowerCase() === urgency.toLowerCase());
  // Add distance to results and sort by distance, then intent_score
  const withDistance = filtered.map(project => ({
    ...project,
    distance: calculateDistance(userLat, userLng, project.geo_location[0], project.geo_location[1])
  })).sort((a, b) => a.distance - b.distance || b.intent_score - a.intent_score);
  res.json({
    success: true,
    data: { 
      projects: withDistance,
      search_center: { lat: userLat, lng: userLng },
      radius: radiusNum,
      unit: unit
    }
  });
});
// AirBnB-style geo search for providers
router.get('/search/providers/geo', (req, res) => {
  const { lat, lng, radius = 25, unit = 'mi', min_rating, service, b2b_b2c } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({
      success: false,
      error: 'Latitude and longitude are required'
    });
  }
  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const radiusNum = parseFloat(radius);
  
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 3959;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + 
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };
  let filtered = mockProviders.filter(provider => {
    const distance = calculateDistance(userLat, userLng, provider.geo_location[0], provider.geo_location[1]);
    return distance <= radiusNum;
  });
  // Apply additional filters
  if (min_rating) filtered = filtered.filter(p => p.rating >= parseFloat(min_rating));
  if (service) filtered = filtered.filter(p => p.services.some(s => s.toLowerCase().includes(service.toLowerCase())));
  if (b2b_b2c) filtered = filtered.filter(p => p.b2b_b2c.toLowerCase() === b2b_b2c.toLowerCase());
  // Add distance and sort by distance, then rating
  const withDistance = filtered.map(provider => ({
    ...provider,
    distance: calculateDistance(userLat, userLng, provider.geo_location[0], provider.geo_location[1])
  })).sort((a, b) => a.distance - b.distance || b.rating - a.rating);
  res.json({
    success: true,
    data: { 
      providers: withDistance,
      search_center: { lat: userLat, lng: userLng },
      radius: radiusNum,
      unit: unit
    }
  });
});
// Combined geo search (AirBnB-style)
router.get('/search/geo/nearby', (req, res) => {
  const { lat, lng, radius = 25, unit = 'mi' } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({
      success: false,
      error: 'Latitude and longitude are required'
    });
  }
  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const radiusNum = parseFloat(radius);
  
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 3959;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + 
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };
  // Filter projects
  const nearbyProjects = mockProjects.filter(project => {
    const distance = calculateDistance(userLat, userLng, project.geo_location[0], project.geo_location[1]);
    return distance <= radiusNum && project.intent_score > 50;
  }).map(project => ({
    ...project,
    distance: calculateDistance(userLat, userLng, project.geo_location[0], project.geo_location[1])
  })).sort((a, b) => a.distance - b.distance || b.intent_score - a.intent_score);
  // Filter providers
  const nearbyProviders = mockProviders.filter(provider => {
    const distance = calculateDistance(userLat, userLng, provider.geo_location[0], provider.geo_location[1]);
    return distance <= radiusNum;
  }).map(provider => ({
    ...provider,
    distance: calculateDistance(userLat, userLng, provider.geo_location[0], provider.geo_location[1])
  })).sort((a, b) => a.distance - b.distance || b.rating - a.rating);
  res.json({
    success: true,
    data: {
      projects: nearbyProjects,
      providers: nearbyProviders,
      search_center: { lat: userLat, lng: userLng },
      radius: radiusNum,
      unit: unit
    }
  });
});
// Semantic/Hybrid search for projects (Hacker News comments style)
router.get('/search/projects/semantic', (req, res) => {
  const { q, category, b2b_b2c, min_intent_score } = req.query;
  
  // Generate query embedding
  const queryEmbedding = q ? generateMockEmbedding(q) : null;
  
  let filtered = mockProjects;
  
  // Apply filters
  if (category) filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (b2b_b2c) filtered = filtered.filter(p => p.b2b_b2c.toLowerCase() === b2b_b2c.toLowerCase());
  if (min_intent_score) filtered = filtered.filter(p => p.intent_score >= parseFloat(min_intent_score));
  
  // Calculate semantic similarity if query provided
  let results = filtered.map(project => {
    let score = project.intent_score * 0.4; // Base score
    
    if (queryEmbedding && project.content_embedding) {
      // Calculate cosine similarity
      const projectEmbedding = project.content_embedding;
      const dotProduct = queryEmbedding.reduce((sum, a, i) => sum + a * projectEmbedding[i], 0);
      const magnitudeA = Math.sqrt(queryEmbedding.reduce((sum, a) => sum + a * a, 0));
      const magnitudeB = Math.sqrt(projectEmbedding.reduce((sum, b) => sum + b * b, 0));
      const similarity = dotProduct / (magnitudeA * magnitudeB || 1);
      
      score += similarity * 60; // Boost semantic similarity
    }
    
    // Keyword matching boost
    if (q) {
      const text = `${project.title} ${project.description}`.toLowerCase();
      const queryWords = q.toLowerCase().split(/\s+/);
      const keywordMatches = queryWords.filter(word => text.includes(word)).length;
      score += (keywordMatches / queryWords.length) * 20;
    }
    
    return {
      ...project,
      semantic_score: score,
      content_embedding: undefined // Don't send embeddings to frontend
    };
  });
  
  // Sort by semantic score
  results.sort((a, b) => b.semantic_score - a.semantic_score);
  
  res.json({
    success: true,
    data: { 
      projects: results.slice(0, 20),
      query_embedding_available: !!queryEmbedding
    }
  });
});
  
  
// Helper function to get action weights
function getActionWeight(action) {
  const weights = {
    'view': 1.0,
    'like': 2.0,
    'save': 3.0,
    'contact': 5.0,
    'hire': 10.0
  };
  return weights[action] || 1.0;
}

// Hybrid search combining semantic + keyword + geo
router.get('/search/hybrid', (req, res) => {
  const { q, lat, lng, radius = 25, category, min_intent_score } = req.query;
  
  // Generate query embedding
  const queryEmbedding = q ? generateMockEmbedding(q) : null;
  
  let filtered = mockProjects;
  
  // Apply filters
  if (category) filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (min_intent_score) filtered = filtered.filter(p => p.intent_score >= parseFloat(min_intent_score));
  
  // Calculate semantic similarity if query provided
  let results = filtered.map(project => {
    let semanticScore = 0;
    let keywordScore = 0;
    
    // Semantic similarity
    if (queryEmbedding && project.content_embedding) {
      semanticScore = calculateCosineSimilarity(queryEmbedding, project.content_embedding);
    }
    
    // Keyword matching
    if (q) {
      const queryLower = q.toLowerCase();
      const titleMatch = project.title.toLowerCase().includes(queryLower);
      const descMatch = project.description.toLowerCase().includes(queryLower);
      keywordScore = titleMatch ? 2.0 : (descMatch ? 1.0 : 0.0);
    }
    
    // Geographic filtering
    let geoScore = 1.0;
    if (lat && lng && project.geo_location) {
      const distance = calculateDistance(parseFloat(lat), parseFloat(lng), 
                                          project.geo_location[0], project.geo_location[1]);
      geoScore = Math.max(0, 1 - (distance / 100)); // Decay over distance
    }
    
    // Hybrid score
    const hybridScore = (semanticScore * 0.4) + (keywordScore * 0.3) + 
                       (project.intent_score * 0.2) + (geoScore * 0.1);
    
    return {
      ...project,
      semantic_score: semanticScore,
      keyword_score: keywordScore,
      geo_score: geoScore,
      hybrid_score: hybridScore,
      content_embedding: undefined
    };
  });
  
  // Sort by hybrid score
  results.sort((a, b) => b.hybrid_score - a.hybrid_score);
  
  res.json({
    success: true,
    data: {
      projects: results.slice(0, 20),
      search_type: 'hybrid',
      components: {
        semantic: !!queryEmbedding,
        keyword: !!q,
        intent_score: true,
        geographic: !!(lat && lng)
      }
    }
  });
});

// Helper function for distance calculation
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 3959; // Earth radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + 
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export default router;
