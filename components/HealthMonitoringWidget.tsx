'use client'

import React, { useState, useMemo } from 'react'
import { Customer } from '@/data/mock-customers'
import {
  calculateHealthScore,
  CustomerHealthData,
  HealthScoreResult,
} from '@/lib/healthCalculator'
import { evaluateAlerts, Alert, AlertEvaluationData } from '@/lib/alerts'
import CustomerHealthDisplay from './CustomerHealthDisplay'
import AlertsDisplay from './AlertsDisplay'

/**
 * Props interface for HealthMonitoringWidget component
 */
export interface HealthMonitoringWidgetProps {
  /** Customer ID to monitor */
  customerId: string
  /** Customer object */
  customer: Customer
  /** Health data for calculation */
  healthData: CustomerHealthData
  /** Show alerts section (default: true) */
  showAlerts?: boolean
  /** Compact layout for dashboard grid */
  compact?: boolean
  /** Loading state */
  loading?: boolean
  /** Additional CSS classes */
  className?: string
}

type ViewMode = 'health' | 'alerts'

/**
 * HealthMonitoringWidget Component
 *
 * Integrated dashboard widget combining customer health score display
 * with predictive alert feed in a cohesive interface.
 *
 * Features:
 * - Real-time health score calculation and visualization
 * - Intelligent alert generation and prioritization
 * - Toggle between health details and alert feed
 * - Responsive layout for all screen sizes
 * - Quick customer overview with actionable insights
 *
 * @example
 * ```tsx
 * <HealthMonitoringWidget
 *   customerId="customer-123"
 *   customer={customerData}
 *   healthData={healthDataInput}
 *   showAlerts={true}
 * />
 * ```
 */
export default function HealthMonitoringWidget({
  customerId,
  customer,
  healthData,
  showAlerts = true,
  compact = false,
  loading = false,
  className = '',
}: HealthMonitoringWidgetProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('health')
  const [alerts, setAlerts] = useState<Alert[]>([])

  // Calculate health score
  const healthScore = useMemo<HealthScoreResult | null>(() => {
    if (loading) return null

    try {
      return calculateHealthScore(healthData)
    } catch (error) {
      console.error('Error calculating health score:', error)
      return null
    }
  }, [healthData, loading])

  // Generate alerts
  const generatedAlerts = useMemo<Alert[]>(() => {
    if (!healthScore || loading) return []

    try {
      const evaluationData: AlertEvaluationData = {
        customer,
        healthData,
        healthScore,
        historicalData: {
          previousScore: undefined, // Would come from historical tracking
          previousLoginFrequency: undefined,
          daysSincePreviousScore: undefined,
        },
      }

      const newAlerts = evaluateAlerts(evaluationData)
      setAlerts(newAlerts)
      return newAlerts
    } catch (error) {
      console.error('Error evaluating alerts:', error)
      return []
    }
  }, [customer, healthData, healthScore, loading])

  // Handle alert dismissal
  const handleDismissAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId ? { ...alert, dismissed: true } : alert
      )
    )
  }

  // Handle alert action
  const handleAlertAction = (alertId: string, action: string) => {
    console.log(`Action ${action} on alert ${alertId}`)
    // In real implementation, this would navigate or trigger specific actions
  }

  // Handle health score calculation callback
  const handleHealthCalculate = (result: HealthScoreResult) => {
    // Optional callback when calculation completes
  }

  const activeAlerts = generatedAlerts.filter((alert) => !alert.dismissed)
  const highPriorityCount = activeAlerts.filter(
    (alert) => alert.priority === 'high'
  ).length

  return (
    <div className={`w-full ${className}`}>
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* Widget Header */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {compact ? 'Health Monitor' : 'Customer Health Monitoring'}
              </h2>
              <p className="text-sm text-gray-600">
                {customer.name} • {customer.company}
              </p>
            </div>

            {showAlerts && (
              <div className="flex items-center gap-2">
                {/* Alert Count Badge */}
                {activeAlerts.length > 0 && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{activeAlerts.length}</span>
                  </div>
                )}

                {/* View Toggle */}
                {!compact && (
                  <div className="flex bg-white border border-gray-300 rounded-md overflow-hidden">
                    <button
                      onClick={() => setViewMode('health')}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                        viewMode === 'health'
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Health Score
                    </button>
                    <button
                      onClick={() => setViewMode('alerts')}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                        viewMode === 'alerts'
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Alerts ({activeAlerts.length})
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Widget Content */}
        <div className="p-4">
          {compact ? (
            /* Compact View: Quick Overview */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Health Score</p>
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-3xl font-bold ${
                        healthScore
                          ? healthScore.riskLevel === 'healthy'
                            ? 'text-green-600'
                            : healthScore.riskLevel === 'warning'
                            ? 'text-yellow-600'
                            : 'text-red-600'
                          : 'text-gray-400'
                      }`}
                    >
                      {healthScore?.overallScore ?? '--'}
                    </span>
                    <span className="text-gray-400">/100</span>
                  </div>
                </div>

                {highPriorityCount > 0 && (
                  <div className="text-right">
                    <p className="text-xs text-gray-600 mb-1">High Priority</p>
                    <span className="text-2xl font-bold text-red-600">
                      {highPriorityCount}
                    </span>
                  </div>
                )}
              </div>

              {activeAlerts.length > 0 && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Active Alerts:</span>{' '}
                  {activeAlerts[0].message}
                </div>
              )}
            </div>
          ) : (
            /* Full View: Detailed Health or Alerts */
            <div>
              {viewMode === 'health' ? (
                <CustomerHealthDisplay
                  customerId={customerId}
                  healthData={healthData}
                  loading={loading}
                  onCalculate={handleHealthCalculate}
                />
              ) : (
                <AlertsDisplay
                  customerId={customerId}
                  alerts={alerts}
                  loading={loading}
                  onDismiss={handleDismissAlert}
                  onAction={handleAlertAction}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
