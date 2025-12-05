'use client'

import React, { useState, useEffect } from 'react'
import { MarketIntelligenceData } from '@/data/mock-market-intelligence'

export interface MarketIntelligenceWidgetProps {
  company: string
  className?: string
}

function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return `${diffDays}d ago`
}

function getSentimentStyles(sentiment: 'positive' | 'neutral' | 'negative'): string {
  switch (sentiment) {
    case 'positive':
      return 'bg-green-500 text-white border-green-600'
    case 'neutral':
      return 'bg-yellow-500 text-black border-yellow-600'
    case 'negative':
      return 'bg-red-500 text-white border-red-600'
  }
}

export default function MarketIntelligenceWidget({ company, className = '' }: MarketIntelligenceWidgetProps) {
  const [data, setData] = useState<MarketIntelligenceData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    if (!company) return

    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/market-intelligence/${encodeURIComponent(company)}`)
      if (!response.ok) throw new Error('Failed to fetch market data')
      const marketData = await response.json()
      setData(marketData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load market data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (company) fetchData()
  }, [company])

  if (!company) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg p-6 ${className}`}>
        <p className="text-gray-600 text-center">No company selected</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg p-6 min-h-[400px] flex items-center justify-center ${className}`}>
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm text-gray-600">Loading market data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`bg-white border border-red-200 rounded-lg p-6 min-h-[400px] flex items-center justify-center ${className}`}>
        <div className="flex flex-col items-center gap-4 text-center">
          <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-600 font-semibold">{error}</p>
          <button onClick={fetchData} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!data) return null

  const sentimentStyles = getSentimentStyles(data.sentiment)

  return (
    <article className={`bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden ${className}`}>
      <header className="p-6 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Market Intelligence</h2>
          <p className="text-sm font-medium text-gray-600 mt-1">{data.company}</p>
        </div>
        <button onClick={fetchData} aria-label="Refresh market data" className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </header>

      <div className="p-6 space-y-6">
        <section>
          <div className="flex items-center gap-4">
            <span className={`px-4 py-2 rounded-lg font-bold text-lg border-2 ${sentimentStyles}`} aria-label={`Market sentiment: ${data.sentiment}`}>
              {data.sentiment.toUpperCase()}
            </span>
            <div>
              <p className="text-2xl font-bold text-gray-900">{data.sentimentScore}%</p>
              <p className="text-sm text-gray-600">Sentiment Score</p>
            </div>
          </div>
        </section>

        <section className="flex items-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <span>{data.articleCount} articles</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Updated {formatRelativeTime(data.lastUpdated)}</span>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Top Headlines</h3>
          <ul className="space-y-3">
            {data.headlines.map((headline) => (
              <li key={headline.id} className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 transition-colors">
                <a href={headline.url} target="_blank" rel="noopener noreferrer" className="block">
                  <p className="font-medium text-gray-900 line-clamp-2">{headline.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                    <span>{headline.source}</span>
                    <span>•</span>
                    <span>{formatRelativeTime(headline.publishedAt)}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  )
}
