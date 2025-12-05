/**
 * Mock Market Intelligence Data Generator
 *
 * Provides realistic company news and sentiment data without external API dependencies.
 * Implements caching mechanism with 10-minute TTL for performance optimization.
 */

// ============================================================================
// Type Definitions
// ============================================================================

export interface MarketHeadline {
  id: string
  title: string
  source: string
  publishedAt: string // ISO 8601 timestamp
  url?: string
}

export interface MarketIntelligenceData {
  company: string
  sentiment: 'positive' | 'neutral' | 'negative'
  sentimentScore: number // 0-100
  articleCount: number
  headlines: MarketHeadline[]
  lastUpdated: string // ISO 8601 timestamp
  cached: boolean
}

interface CacheEntry {
  data: MarketIntelligenceData
  timestamp: number
  expiresAt: number
}

// ============================================================================
// Custom Error Class
// ============================================================================

export class MarketIntelligenceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public company?: string
  ) {
    super(message)
    this.name = 'MarketIntelligenceError'
  }
}

// ============================================================================
// Cache Implementation
// ============================================================================

const cache = new Map<string, CacheEntry>()
const CACHE_TTL = 10 * 60 * 1000 // 10 minutes in milliseconds

/**
 * Gets cached data if not expired
 */
function getCachedData(company: string): MarketIntelligenceData | null {
  const entry = cache.get(company.toLowerCase())

  if (!entry) return null

  const now = Date.now()
  if (now >= entry.expiresAt) {
    cache.delete(company.toLowerCase())
    return null
  }

  return { ...entry.data, cached: true }
}

/**
 * Sets cache entry with expiration
 */
function setCacheData(company: string, data: MarketIntelligenceData): void {
  const now = Date.now()
  cache.set(company.toLowerCase(), {
    data: { ...data, cached: false },
    timestamp: now,
    expiresAt: now + CACHE_TTL,
  })
}

// ============================================================================
// Sentiment Keywords
// ============================================================================

const positiveKeywords = [
  'growth', 'success', 'innovation', 'expansion', 'partnership',
  'profit', 'breakthrough', 'achievement', 'milestone', 'investment',
  'launch', 'record', 'strong', 'increase', 'boost', 'win', 'leading',
  'excellent', 'surge', 'soar', 'beat', 'exceed', 'outperform', 'momentum'
]

const negativeKeywords = [
  'decline', 'lawsuit', 'loss', 'controversy', 'layoff',
  'problem', 'issue', 'crisis', 'failure', 'bankruptcy',
  'investigation', 'scandal', 'hack', 'breach', 'cut',
  'drop', 'fall', 'weak', 'concern', 'risk', 'warning', 'delay'
]

// ============================================================================
// Data Generation Functions
// ============================================================================

/**
 * Generates realistic headline templates
 */
function getHeadlineTemplates(company: string): Array<{ title: string; sentiment: 'positive' | 'neutral' | 'negative' }> {
  return [
    { title: `${company} Reports Strong Q4 Earnings, Beating Analyst Expectations`, sentiment: 'positive' },
    { title: `${company} Announces Major Partnership to Drive Innovation and Growth`, sentiment: 'positive' },
    { title: `${company} Launches New Product Line to Expand Market Reach`, sentiment: 'positive' },
    { title: `${company} Sees Record Revenue Growth in Latest Quarter`, sentiment: 'positive' },
    { title: `${company} Expands Operations with New Facility Opening`, sentiment: 'positive' },
    { title: `${company} Receives Industry Award for Excellence`, sentiment: 'positive' },
    { title: `${company} Stock Surges on Positive Earnings Report`, sentiment: 'positive' },
    { title: `${company} Announces Strategic Investment in Emerging Technology`, sentiment: 'positive' },
    { title: `${company} Quarterly Financial Results Meet Expectations`, sentiment: 'neutral' },
    { title: `${company} Continues Operations Amid Market Uncertainty`, sentiment: 'neutral' },
    { title: `${company} Maintains Market Position Despite Competition`, sentiment: 'neutral' },
    { title: `${company} Announces Organizational Restructuring Plans`, sentiment: 'neutral' },
    { title: `${company} Faces Regulatory Scrutiny Over Business Practices`, sentiment: 'negative' },
    { title: `${company} Stock Drops Following Disappointing Earnings`, sentiment: 'negative' },
    { title: `${company} Announces Layoffs Amid Cost-Cutting Measures`, sentiment: 'negative' },
    { title: `${company} Deals with Supply Chain Disruptions`, sentiment: 'negative' },
  ]
}

/**
 * Gets realistic news sources
 */
function getNewsSources(): string[] {
  return ['TechCrunch', 'Bloomberg', 'Reuters', 'Wall Street Journal', 'Forbes']
}

/**
 * Generates random publication timestamp within last 30 days
 */
function getRandomPublishedAt(): string {
  const now = Date.now()
  const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000)
  const randomTime = thirtyDaysAgo + Math.random() * (now - thirtyDaysAgo)
  return new Date(randomTime).toISOString()
}

/**
 * Generates unique ID for headline
 */
function generateHeadlineId(company: string, index: number): string {
  return `${company.toLowerCase().replace(/\s+/g, '-')}-${index}-${Date.now()}`
}

/**
 * Calculates sentiment score from headlines
 * Formula: (positiveCount - negativeCount) / totalCount * 50 + 50
 */
export function calculateMockSentiment(headlines: MarketHeadline[]): {
  sentiment: 'positive' | 'neutral' | 'negative'
  sentimentScore: number
} {
  if (!headlines || headlines.length === 0) {
    return { sentiment: 'neutral', sentimentScore: 50 }
  }

  let positiveCount = 0
  let negativeCount = 0

  headlines.forEach((headline) => {
    const titleLower = headline.title.toLowerCase()
    const hasPositive = positiveKeywords.some((keyword) => titleLower.includes(keyword))
    const hasNegative = negativeKeywords.some((keyword) => titleLower.includes(keyword))

    if (hasPositive) positiveCount++
    if (hasNegative) negativeCount++
  })

  const totalCount = headlines.length
  const sentimentScore = Math.round(
    ((positiveCount - negativeCount) / totalCount) * 50 + 50
  )
  const clampedScore = Math.max(0, Math.min(100, sentimentScore))

  let sentiment: 'positive' | 'neutral' | 'negative'
  if (clampedScore >= 65) {
    sentiment = 'positive'
  } else if (clampedScore >= 35) {
    sentiment = 'neutral'
  } else {
    sentiment = 'negative'
  }

  return { sentiment, sentimentScore: clampedScore }
}

/**
 * Generates mock market intelligence data for a company
 *
 * Creates 5-15 realistic headlines with sentiment analysis.
 * Implements caching with 10-minute TTL.
 *
 * @param company - Company name
 * @returns Market intelligence data with headlines and sentiment
 */
export function generateMockMarketData(company: string): MarketIntelligenceData {
  // Check cache first
  const cached = getCachedData(company)
  if (cached) {
    return cached
  }

  // Validate company name
  if (!company || company.trim().length === 0) {
    throw new MarketIntelligenceError('Company name is required', 400)
  }

  if (company.length > 100) {
    throw new MarketIntelligenceError('Company name too long (max 100 characters)', 400, company)
  }

  // Sanitize company name
  const sanitized = company.trim().replace(/[^a-zA-Z0-9\s-]/g, '')
  if (sanitized.length === 0) {
    throw new MarketIntelligenceError('Invalid company name', 400, company)
  }

  // Generate 5-15 headlines
  const headlineCount = 5 + Math.floor(Math.random() * 11) // 5-15
  const templates = getHeadlineTemplates(sanitized)
  const sources = getNewsSources()

  // Shuffle and select headlines
  const shuffled = templates.sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, headlineCount)

  const headlines: MarketHeadline[] = selected.map((template, index) => ({
    id: generateHeadlineId(sanitized, index),
    title: template.title,
    source: sources[Math.floor(Math.random() * sources.length)],
    publishedAt: getRandomPublishedAt(),
    url: `https://example.com/article/${index}`,
  }))

  // Calculate sentiment
  const { sentiment, sentimentScore } = calculateMockSentiment(headlines)

  const data: MarketIntelligenceData = {
    company: sanitized,
    sentiment,
    sentimentScore,
    articleCount: headlines.length,
    headlines: headlines.slice(0, 3), // Return only top 3
    lastUpdated: new Date().toISOString(),
    cached: false,
  }

  // Cache the data
  setCacheData(sanitized, data)

  return data
}
