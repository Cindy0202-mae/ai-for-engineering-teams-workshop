'use client'

import React from 'react'
import { Alert, AlertPriority } from '@/lib/alerts'

/**
 * Props interface for AlertsDisplay component
 */
export interface AlertsDisplayProps {
  /** Optional: filter alerts for specific customer */
  customerId?: string
  /** Array of alerts to display */
  alerts: Alert[]
  /** Loading state while fetching alerts */
  loading?: boolean
  /** Callback when alert is dismissed */
  onDismiss?: (alertId: string) => void
  /** Callback when action is taken on alert */
  onAction?: (alertId: string, action: string) => void
  /** Additional CSS classes */
  className?: string
}

/**
 * Gets display label for alert type
 */
function getAlertTypeLabel(type: Alert['type']): string {
  const labels: Record<Alert['type'], string> = {
    payment_risk: 'Payment Risk',
    engagement_cliff: 'Engagement Cliff',
    contract_expiration: 'Contract Expiration',
    support_spike: 'Support Ticket Spike',
    adoption_stall: 'Feature Adoption Stall',
  }
  return labels[type]
}

/**
 * Gets priority badge colors
 */
function getPriorityStyles(priority: AlertPriority): string {
  return priority === 'high'
    ? 'bg-red-100 text-red-800 border-red-200'
    : 'bg-yellow-100 text-yellow-800 border-yellow-200'
}

/**
 * Formats relative time (e.g., "2 hours ago")
 */
function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
}

/**
 * AlertsDisplay Component
 *
 * Real-time alert feed displaying prioritized customer health alerts with
 * recommended actions and dismiss capabilities.
 *
 * @example
 * ```tsx
 * <AlertsDisplay
 *   alerts={customerAlerts}
 *   onDismiss={(id) => handleDismissAlert(id)}
 *   customerId="customer-123"
 * />
 * ```
 */
export default function AlertsDisplay({
  customerId,
  alerts,
  loading = false,
  onDismiss,
  onAction,
  className = '',
}: AlertsDisplayProps) {
  // Filter alerts by customer if specified
  const filteredAlerts = customerId
    ? alerts.filter((alert) => alert.customerId === customerId && !alert.dismissed)
    : alerts.filter((alert) => !alert.dismissed)

  // Sort by priority (high first) and then by date (newest first)
  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    if (a.priority === 'high' && b.priority === 'medium') return -1
    if (a.priority === 'medium' && b.priority === 'high') return 1
    return b.triggeredAt.getTime() - a.triggeredAt.getTime()
  })

  // Loading state
  if (loading) {
    return (
      <div className={`w-full max-w-[600px] ${className}`}>
        <div className="flex items-center justify-center py-12">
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
            <p className="text-sm text-gray-600">Loading alerts...</p>
          </div>
        </div>
      </div>
    )
  }

  // Empty state
  if (sortedAlerts.length === 0) {
    return (
      <div className={`w-full max-w-[600px] ${className}`}>
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-white border border-gray-200 rounded-lg">
          <svg
            className="w-16 h-16 text-green-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">All Clear!</h3>
          <p className="text-sm text-gray-600 text-center max-w-sm">
            No active alerts at this time. All customers are in good standing.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`w-full max-w-[600px] ${className}`}>
      <div className="space-y-4" role="list" aria-label="Customer alerts">
        {sortedAlerts.map((alert) => (
          <div
            key={alert.id}
            role="listitem"
            className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            {/* Alert Header */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`inline-block px-2 py-1 text-xs font-semibold rounded border ${getPriorityStyles(
                      alert.priority
                    )}`}
                  >
                    {alert.priority === 'high' ? '⚠️ HIGH' : '⚡ MEDIUM'}
                  </span>
                  <span className="text-sm text-gray-500">
                    {formatRelativeTime(alert.triggeredAt)}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900">
                  {getAlertTypeLabel(alert.type)}
                </h3>
                <p className="text-sm text-gray-600 truncate">
                  Customer: {alert.customerName}
                </p>
              </div>

              {/* Dismiss Button */}
              {onDismiss && (
                <button
                  onClick={() => onDismiss(alert.id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                  aria-label="Dismiss alert"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* Alert Message */}
            <p className="text-sm text-gray-700 mb-4">{alert.message}</p>

            {/* Recommended Actions */}
            {alert.recommendedActions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Recommended Actions:
                </p>
                <ul className="space-y-1">
                  {alert.recommendedActions.map((action, index) => (
                    <li
                      key={index}
                      className="text-sm text-gray-600 flex items-start gap-2"
                    >
                      <span className="text-blue-500 mt-1">•</span>
                      <span className="flex-1">{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Buttons */}
            {onAction && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                <button
                  onClick={() => onAction(alert.id, 'view_customer')}
                  className="px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
                >
                  View Customer
                </button>
                <button
                  onClick={() => onAction(alert.id, 'take_action')}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Take Action
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Alert Summary */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">
          Showing {sortedAlerts.length} active{' '}
          {sortedAlerts.length === 1 ? 'alert' : 'alerts'}
          {customerId && ' for selected customer'}
        </p>
      </div>
    </div>
  )
}
