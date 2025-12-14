import Typesense from 'typesense';
import { logger } from '../server.js';

let typesenseClient = null;

export function getTypesenseClient() {
  if (!typesenseClient) {
    typesenseClient = new Typesense.Client({
      'nodes': [{
        'host': process.env.TYPESENSE_HOST || 'localhost',
        'port': process.env.TYPESENSE_PORT || '8108',
        'protocol': process.env.TYPESENSE_PROTOCOL || 'http'
      }],
      'apiKey': process.env.TYPESENSE_API_KEY,
      'connectionTimeoutSeconds': 2
    });
  }
  return typesenseClient;
}

export async function initTypesense() {
  try {
    const client = getTypesenseClient();
    
    // Test connection
    await client.health.retrieve();
    console.log('Typesense health check passed');
    
    // Create collections if they don't exist
    await createCollectionsIfNotExists();
    
    console.log('Typesense initialized successfully');
    return client;
  } catch (error) {
    console.log('Typesense not available, running in development mode without Typesense');
    return null;
  }
}

async function createCollectionsIfNotExists() {
  const client = getTypesenseClient();
  
  // Collection schemas
  const collections = [
    {
      name: 'buyer_intent_leads',
      fields: [
        { name: 'id', type: 'string', facet: false, index: true },
        { name: 'type', type: 'string', facet: true, index: true },
        { name: 'company_name', type: 'string', facet: false, index: true },
        { name: 'contact_name', type: 'string', facet: false, index: true, optional: true },
        { name: 'email', type: 'string', facet: false, index: true, optional: true },
        { name: 'industry', type: 'string', facet: true, index: true },
        { name: 'company_size', type: 'string', facet: true, index: true, optional: true },
        { name: 'geo_location', type: 'geopoint', facet: false, index: true, optional: true },
        { name: 'budget_range', type: 'string', facet: true, index: true, optional: true },
        { name: 'urgency_level', type: 'string', facet: true, index: true, optional: true },
        { name: 'services_needed', type: 'string[]', facet: true, index: true },
        { name: 'description', type: 'string', facet: false, index: true },
        { name: 'intent_score', type: 'int32', facet: true, index: true },
        { name: 'categories', type: 'string[]', facet: true, index: true },
        { name: 'source', type: 'string', facet: true, index: true },
        { name: 'created_at', type: 'int64', facet: true, index: true },
        { name: 'updated_at', type: 'int64', facet: true, index: true },
        { name: 'views', type: 'int32', facet: false, index: true, default: 0 },
        { name: 'engagement_score', type: 'float', facet: false, index: true, default: 0.0 }
      ],
      default_sorting_field: 'created_at'
    },
    {
      name: 'provider_interactions', 
      fields: [
        { name: 'id', type: 'string', facet: false, index: true },
        { name: 'provider_id', type: 'string', facet: true, index: true },
        { name: 'lead_id', type: 'string', facet: true, index: true },
        { name: 'action', type: 'string', facet: true, index: true },
        { name: 'timestamp', type: 'int64', facet: true, index: true }
      ],
      default_sorting_field: 'timestamp'
    },
    {
      name: 'provider_preferences',
      fields: [
        { name: 'provider_id', type: 'string', facet: false, index: true },
        { name: 'industries', type: 'string[]', facet: true, index: true },
        { name: 'budget_ranges', type: 'string[]', facet: true, index: true },
        { name: 'service_categories', type: 'string[]', facet: true, index: true },
        { name: 'min_intent_score', type: 'int32', facet: false, index: true },
        { name: 'updated_at', type: 'int64', facet: true, index: true }
      ]
    },
    // Projects collection for client/project search
    {
      name: 'projects',
      fields: [
        { name: 'id', type: 'string', facet: false, index: true },
        { name: 'title', type: 'string', facet: false, index: true },
        { name: 'description', type: 'string', facet: false, index: true },
        { name: 'category', type: 'string', facet: true, index: true },
        { name: 'budget_min', type: 'int32', facet: true, index: true },
        { name: 'budget_max', type: 'int32', facet: true, index: true },
        { name: 'location', type: 'string', facet: true, index: true },
        { name: 'geo_location', type: 'geopoint', facet: false, index: true },
        { name: 'urgency', type: 'string', facet: true, index: true },
        { name: 'requirements', type: 'string[]', facet: false, index: true },
        { name: 'b2b_b2c', type: 'string', facet: true, index: true },
        { name: 'intent_score', type: 'float', facet: true, index: true },
        { name: 'content_embedding', type: 'float[]', num_dim: 384, facet: false, index: true },
        { name: 'created_at', type: 'int64', facet: true, index: true }
      ],
      default_sorting_field: 'created_at'
    },
    // Providers collection for reverse search
    {
      name: 'providers',
      fields: [
        { name: 'id', type: 'string', facet: false, index: true },
        { name: 'name', type: 'string', facet: false, index: true },
        { name: 'services', type: 'string[]', facet: true, index: true },
        { name: 'niches', type: 'string[]', facet: true, index: true },
        { name: 'location', type: 'string', facet: true, index: true },
        { name: 'geo_location', type: 'geopoint', facet: false, index: true },
        { name: 'b2b_b2c', type: 'string', facet: true, index: true },
        { name: 'min_budget', type: 'int32', facet: true, index: true },
        { name: 'max_budget', type: 'int32', facet: true, index: true },
        { name: 'rating', type: 'float', facet: true, index: true },
        { name: 'content_embedding', type: 'float[]', num_dim: 384, facet: false, index: true },
        { name: 'created_at', type: 'int64', facet: true, index: true }
      ],
      default_sorting_field: 'created_at'
    },
    {
      fields: [
        { name: 'id', type: 'string', facet: false, index: true },
        { name: 'provider_id', type: 'string', facet: true, index: true },
        { name: 'project_id', type: 'string', facet: true, index: true },
        { name: 'action', type: 'string', facet: true, index: true }, // view, like, contact, save
        { name: 'action_weight', type: 'float', facet: false, index: true }, // engagement strength
        { name: 'project_category', type: 'string', facet: true, index: true },
        { name: 'project_budget_range', type: 'string', facet: true, index: true },
        { name: 'project_embedding', type: 'float[]', num_dim: 384, facet: false, index: true },
        { name: 'timestamp', type: 'int64', facet: true, index: true }
      ],
      default_sorting_field: 'timestamp'
    }
  ];
  
  for (const collection of collections) {
    try {
      // Try to get the collection
      await client.collections(collection.name).retrieve();
      logger.info(`Collection ${collection.name} already exists`);
    } catch (error) {
      if (error.httpStatus === 404) {
        // Collection doesn't exist, create it
        try {
          await client.collections().create(collection);
          logger.info(`Created collection: ${collection.name}`);
        } catch (createError) {
          logger.error(`Failed to create collection ${collection.name}:`, createError);
        }
      } else {
        logger.error(`Error checking collection ${collection.name}:`, error);
      }
    }
  }
}

// Search with TikTok algorithm scoring
export async function searchWithTikTokAlgo(query, filters = {}, providerId = null) {
  const client = getTypesenseClient();
  
  const searchParams = {
    q: query || '*',
    query_by: 'company_name,description,services_needed,industry',
    filter_by: buildFilterString(filters),
    sort_by: 'intent_score:desc,created_at:desc',
    per_page: filters.limit || 20,
    page: filters.page || 1
  };
  
  try {
    const results = await client.collections('buyer_intent_leads')
      .documents()
      .search(searchParams);
      
    // Apply TikTok scoring algorithm
    const scoredResults = applyTikTokScoring(results.hits, filters);
    
    return {
      ...results,
      hits: scoredResults
    };
  } catch (error) {
    logger.error('Search error:', error);
    throw error;
  }
}

function buildFilterString(filters) {
  const conditions = [];
  
  if (filters.type) {
    conditions.push(`type:=${filters.type}`);
  }
  
  if (filters.industries && filters.industries.length > 0) {
    conditions.push(`industry:[${filters.industries.join(',')}]`);
  }
  
  if (filters.minIntentScore) {
    conditions.push(`intent_score:>=${filters.minIntentScore}`);
  }
  
  if (filters.budgetRanges && filters.budgetRanges.length > 0) {
    conditions.push(`budget_range:[${filters.budgetRanges.join(',')}]`);
  }
  
  if (filters.categories && filters.categories.length > 0) {
    conditions.push(`categories:[${filters.categories.join(',')}]`);
  }
  
  // Default: only show leads from last 30 days
  const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  conditions.push(`created_at:>=${thirtyDaysAgo}`);
  
  return conditions.join(' && ');
}

function applyTikTokScoring(hits, filters) {
  const now = Date.now();
  const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
  
  return hits.map(hit => {
    const doc = hit.document;
    let score = 0;
    
    // 0.3 * intent_score (normalized to 0-1) 
    const intentScore = (doc.intent_score || 0) / 100;
    score += 0.3 * intentScore;
    
    // 0.4 * text relevance (from Typesense)
    const textRelevance = hit.text_match_info?.score || 0;
    score += 0.4 * Math.min(1, textRelevance / 100);
    
    // 0.2 * recency_decay
    const age = now - doc.created_at;
    const recencyScore = Math.max(0, 1 - (age / maxAge));
    score += 0.2 * recencyScore;
    
    // 0.1 * engagement_boost
    const engagementScore = (doc.engagement_score || 0) / 100;
    score += 0.1 * engagementScore;
    
    return {
      ...hit,
      tiktok_score: score,
      score_breakdown: {
        intent_score: intentScore,
        text_relevance: textRelevance / 100,
        recency_score: recencyScore,
        engagement_score: engagementScore,
        final_score: score
      }
    };
  }).sort((a, b) => b.tiktok_score - a.tiktok_score);
}

export async function addLead(leadData) {
  const client = getTypesenseClient();
  
  const document = {
    id: leadData.id || `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...leadData,
    created_at: Date.now(),
    updated_at: Date.now(),
    views: 0,
    engagement_score: 0
  };
  
  try {
    const result = await client.collections('buyer_intent_leads')
      .documents()
      .create(document);
      
    logger.info(`Added lead: ${document.id}`);
    return result;
  } catch (error) {
    logger.error('Error adding lead:', error);
    throw error;
  }
}

// Search projects collection
export async function searchProjects(query, client) {
  const searchParameters = {
    q: query,
    query_by: "title,description,category,requirements",
    filter_by: "intent_score:>50", // only warmer projects
    sort_by: "intent_score:desc,created_at:desc",
    per_page: 20
  };

  try {
    const results = await client
      .collections("projects")
      .documents()
      .search(searchParameters);

    return results.hits;
  } catch (error) {
    console.error('Error searching projects:', error);
    return [];
  }
}

// Search providers collection (reverse search)
export async function searchProviders(query, client) {
  const searchParameters = {
    q: query,
    query_by: "name,services,niches,location",
    per_page: 20
  };

  try {
    const results = await client
      .collections("providers")
      .documents()
      .search(searchParameters);

    return results.hits;
  } catch (error) {
    console.error('Error searching providers:', error);
    return [];
  }
}

// Combined search across projects and providers
export async function searchProjectsAndProviders(query) {
  const client = getTypesenseClient();
  
  if (!client) {
    console.log('Typesense client not available, using mock data');
    return {
      projects: [],
      providers: []
    };
  }

  try {
    const [projectResults, providerResults] = await Promise.all([
      searchProjects(query, client),
      searchProviders(query, client)
    ]);

    return {
      projects: projectResults,
      providers: providerResults
    };
  } catch (error) {
    console.error('Error in combined search:', error);
    return {
      projects: [],
      providers: []
    };
  }
}

// AirBnB-style geo search for projects
export async function searchProjectsGeo(lat, lng, radius = 25, unit = 'mi', filters = {}) {
  const client = getTypesenseClient();
  
  if (!client) {
    console.log('Typesense client not available, using mock data');
    return [];
  }

  const searchParameters = {
    q: filters.q || '*',
    query_by: "title,description,category,requirements",
    filter_by: `geo_location:(${lat}, ${lng}, ${radius} ${unit})` +
               (filters.min_budget ? ` && budget_min:>=${filters.min_budget}` : '') +
               (filters.max_budget ? ` && budget_max:<=${filters.max_budget}` : '') +
               (filters.category ? ` && category:=${filters.category}` : '') +
               (filters.urgency ? ` && urgency:=${filters.urgency}` : '') +
               ' && intent_score:>50',
    sort_by: `_geopoint(${lat}, ${lng}):asc,intent_score:desc`,
    per_page: filters.limit || 20
  };

  try {
    const results = await client
      .collections("projects")
      .documents()
      .search(searchParameters);

    return results.hits;
  } catch (error) {
    console.error('Error in geo search projects:', error);
    return [];
  }
}

// AirBnB-style geo search for providers
export async function searchProvidersGeo(lat, lng, radius = 25, unit = 'mi', filters = {}) {
  const client = getTypesenseClient();
  
  if (!client) {
    console.log('Typesense client not available, using mock data');
    return [];
  }

  const searchParameters = {
    q: filters.q || '*',
    query_by: "name,services,niches",
    filter_by: `geo_location:(${lat}, ${lng}, ${radius} ${unit})` +
               (filters.min_rating ? ` && rating:>=${filters.min_rating}` : '') +
               (filters.service ? ` && services:=${filters.service}` : '') +
               (filters.b2b_b2c ? ` && b2b_b2c:=${filters.b2b_b2c}` : ''),
    sort_by: `_geopoint(${lat}, ${lng}):asc,rating:desc`,
    per_page: filters.limit || 20
  };

  try {
    const results = await client
      .collections("providers")
      .documents()
      .search(searchParameters);

    return results.hits;
  } catch (error) {
    console.error('Error in geo search providers:', error);
    return [];
  }
}

// Combined geo search (AirBnB-style)
export async function searchGeoNearby(lat, lng, radius = 25, unit = 'mi', filters = {}) {
  const client = getTypesenseClient();
  
  if (!client) {
    console.log('Typesense client not available, using mock data');
    return {
      projects: [],
      providers: []
    };
  }

  try {
    const [projectResults, providerResults] = await Promise.all([
      searchProjectsGeo(lat, lng, radius, unit, filters),
      searchProvidersGeo(lat, lng, radius, unit, filters)
    ]);

    return {
      projects: projectResults,
      providers: providerResults
    };
  } catch (error) {
    console.error('Error in combined geo search:', error);
    return {
      projects: [],
      providers: []
    };
  }
}

// Mock embedding generation (in production, use OpenAI, Sentence Transformers, etc.)
function generateMockEmbedding(text) {
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(384).fill(0);
  
  // Simple hash-based embedding generation for demo
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    for (let j = 0; j < word.length; j++) {
      const charCode = word.charCodeAt(j);
      const index = (charCode * (i + 1)) % 384;
      embedding[index] += Math.sin(charCode * 0.1) * 0.1;
    }
  }
  
  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => val / (magnitude || 1));
}

// Semantic/Hybrid search for projects (Hacker News comments style)
export async function searchProjectsHybrid(query, queryEmbedding, filters = {}) {
  const client = getTypesenseClient();
  
  if (!client) {
    console.log('Typesense client not available, using mock data');
    return [];
  }

  const searchParameters = {
    q: query || '*',
    query_by: "title,description,category,requirements",
    vector_query: queryEmbedding ? `content_embedding:(${queryEmbedding.join(',')}, k:10)` : '',
    filter_by: (filters.min_intent_score ? `intent_score:>=${filters.min_intent_score}` : 'intent_score:>50') +
               (filters.category ? ` && category:=${filters.category}` : '') +
               (filters.b2b_b2c ? ` && b2b_b2c:=${filters.b2b_b2c}` : ''),
    sort_by: queryEmbedding ? '_vector_distance:asc,intent_score:desc' : 'intent_score:desc,created_at:desc',
    per_page: filters.limit || 20
  };

  try {
    const results = await client
      .collections("projects")
      .documents()
      .search(searchParameters);

    return results.hits;
  } catch (error) {
    console.error('Error in hybrid project search:', error);
    return [];
  }
}

// Semantic/Hybrid search for providers
export async function searchProvidersHybrid(query, queryEmbedding, filters = {}) {
  const client = getTypesenseClient();
  
  if (!client) {
    console.log('Typesense client not available, using mock data');
    return [];
  }

  const searchParameters = {
    q: query || '*',
    query_by: "name,services,niches",
    vector_query: queryEmbedding ? `content_embedding:(${queryEmbedding.join(',')}, k:10)` : '',
    filter_by: (filters.min_rating ? `rating:>=${filters.min_rating}` : '') +
               (filters.service ? (filters.min_rating ? ' && ' : '') + `services:=${filters.service}` : '') +
               (filters.b2b_b2c ? ((filters.min_rating || filters.service) ? ' && ' : '') + `b2b_b2c:=${filters.b2b_b2c}` : ''),
    sort_by: queryEmbedding ? '_vector_distance:asc,rating:desc' : 'rating:desc,created_at:desc',
    per_page: filters.limit || 20
  };

  try {
    const results = await client
      .collections("providers")
      .documents()
      .search(searchParameters);

    return results.hits;
  } catch (error) {
    console.error('Error in hybrid provider search:', error);
    return [];
  }
}

// Get category preference score for a provider
export function getCategoryPreferenceScore(providerId, category) {
  // Mock category preference scoring
  const categoryPreferences = {
    'HVAC': 0.8,
    'Plumbing': 0.7,
    'Electrical': 0.6,
    'Home Renovation': 0.5,
    'Painting': 0.4,
    'Legal Services': 0.3,
    'Software Development': 0.9,
    'Digital Marketing': 0.8
  };
  
  return categoryPreferences[category] || 0.5;
}

// Get category preference score for a provider
