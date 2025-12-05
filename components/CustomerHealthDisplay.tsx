'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  calculateHealthScore,
  CustomerHealthData,
  HealthScoreResult,
  HealthScoreError,
} from '@/lib/healthCalculator'

/**
 * Props interface for CustomerHealthDisplay component
 */
export interface CustomerHealthDisplayProps {
  /** Customer ID for tracking */
  customerId: string
  /** Input data for health score calculation */
  healthData: CustomerHealthData
  /** Whether to show expanded breakdown (default: false) */
  showBreakdown?: boolean
  /** Callback when calculation completes */
  onCalculate?: (result: HealthScoreResult) => void
  /** Loading state override */
  loading?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * Gets color classes based on risk level
 */
function getRiskColorClasses(riskLevel: 'healthy' | 'warning' | 'critical'): string {
  switch (riskLevel) {
    case 'healthy':
      return 'bg-green-500 text-white'
    case 'warning':
      return 'bg-yellow-500 text-black'
    case 'critical':
      return 'bg-red-500 text-white'
  }
}

/**
 * Gets risk level display label
 */
function getRiskLabel(riskLevel: 'healthy' | 'warning' | 'critical'): string {
  switch (riskLevel) {
    case 'healthy':
      return 'Healthy'
    case 'warning':
      return 'Warning'
    case 'critical':
      return 'Critical'
  }
}

/**
 * CustomerHealthDisplay Component
 *
 * Displays comprehensive customer health score with expandable breakdown
 * showing individual factor contributions.
 *
 * @example
 * ```tsx
 * <CustomerHealthDisplay
 *   customerId="customer-123"
 *   healthData={customerHealthData}
 *   showBreakdown={false}
 *   onCalculate={(result) => console.log('Health score:', result.overallScore)}
 * />
 * ```
 */
export default function CustomerHealthDisplay({
  customerId,
  healthData,
  showBreakdown = false,
  onCalculate,
  loading = false,
  className = '',
}: CustomerHealthDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(showBreakdown)
  const [error, setError] = useState<string | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)

  // Memoize calculation to avoid redundant computation
  const healthResult = useMemo<HealthScoreResult | null>(() => {
    if (loading) return null

    try {
      setError(null)
      setIsCalculating(true)
      const result = calculateHealthScore(healthData)
      setIsCalculating(false)
      return result
    } catch (err: unknown) {
      setIsCalculating(false)
      if (err instanceof HealthScoreError) {
        setError(err.message)
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to calculate health score')
      }
      return null
    }
  }, [healthData, loading])

  // Call onCalculate callback when calculation completes
  useEffect(() => {
    if (healthResult && onCalculate) {
      onCalculate(healthResult)
    }
  }, [healthResult, onCalculate])

  const handleRetry = () => {
    setError(null)
    // Force recalculation by creating new health data reference
    // In real app, this would trigger data refetch
  }

  // Loading state
  if (loading || isCalculating) {
    return (
      <div className={`max-w-[600px] w-full p-6 bg-white border border-gray-200 rounded-lg ${className}`}>
        <div className="flex items-center justify-center h-32">
          <div className="flex flex-col items-center gap-3">
            <svg
              className="animate-spin h-8 w-8 text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <p className="text-sm text-gray-600">Calculating health score...</p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !healthResult) {
    return (
      <div className={`max-w-[600px] w-full p-6 bg-white border border-red-200 rounded-lg ${className}`}>
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-red-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-semibold">Calculation Error</p>
          </div>
          <p className="text-sm text-gray-600 text-center">{error || 'Unable to calculate health score'}</p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
          >
            Retry Calculation
          </button>
        </div>
      </div>
    )
  }

  const { overallScore, riskLevel, breakdown, factors } = healthResult
  const colorClasses = getRiskColorClasses(riskLevel)
  const riskLabel = getRiskLabel(riskLevel)

  return (
    <div className={`max-w-[600px] w-full bg-white border border-gray-200 rounded-lg overflow-hidden ${className}`}>
      {/* Main Score Display */}
      <div className="p-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Overall Score */}
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-medium text-gray-600 mb-2">Overall Health Score</p>
            <div className="flex items-end gap-3">
              <div className={`text-5xl font-bold rounded-lg px-4 py-2 ${colorClasses}`}>
                {overallScore}
              </div>
              <span className="text-gray-400 text-xl font-medium mb-2">/100</span>
            </div>
          </div>

          {/* Risk Level Badge */}
          <div className="flex flex-col items-end gap-2">
            <span className={`px-4 py-2 rounded-full font-semibold text-sm ${colorClasses}`}>
              {riskLabel}
            </span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              aria-expanded={isExpanded}
              aria-controls="health-breakdown"
            >
              {isExpanded ? 'Hide' : 'Show'} Details
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Breakdown Section */}
      <div
        id="health-breakdown"
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-6 pb-6 space-y-4 border-t border-gray-100 pt-4">
          <h4 className="font-semibold text-gray-900 text-sm">Factor Breakdown</h4>

          {/* Payment Score */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Payment History</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-900 font-semibold">{breakdown.payment}/100</span>
                <span className="text-gray-500 text-xs">(40% weight = {factors.payment} pts)</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.payment}%` }}
              />
            </div>
          </div>

          {/* Engagement Score */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Engagement Metrics</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-900 font-semibold">{breakdown.engagement}/100</span>
                <span className="text-gray-500 text-xs">(30% weight = {factors.engagement} pts)</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.engagement}%` }}
              />
            </div>
          </div>

          {/* Contract Score */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Contract Status</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-900 font-semibold">{breakdown.contract}/100</span>
                <span className="text-gray-500 text-xs">(20% weight = {factors.contract} pts)</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.contract}%` }}
              />
            </div>
          </div>

          {/* Support Score */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Support Satisfaction</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-900 font-semibold">{breakdown.support}/100</span>
                <span className="text-gray-500 text-xs">(10% weight = {factors.support} pts)</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-teal-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.support}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-4 pt-3 border-t border-gray-100">
            Calculated at {healthResult.calculatedAt.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}
