/**
 * Predictive Alerts Engine for Customer Health Monitoring
 *
 * Multi-tier alert system that generates intelligent alerts for high-risk
 * customer scenarios requiring immediate or proactive attention.
 *
 * Priority Levels:
 * - High: Immediate action required (payment issues, contract risks)
 * - Medium: Monitor closely (support spikes, adoption stalls)
 */

import { Customer } from '@/data/mock-customers'
import { HealthScoreResult, CustomerHealthData } from './healthCalculator'

// ============================================================================
// Type Definitions
// ============================================================================

export type AlertType =
  | 'payment_risk'
  | 'engagement_cliff'
  | 'contract_expiration'
  | 'support_spike'
  | 'adoption_stall'

export type AlertPriority = 'high' | 'medium'

export interface Alert {
  id: string
  customerId: string
  customerName: string
  type: AlertType
  priority: AlertPriority
  triggeredAt: Date
  message: string
  recommendedActions: string[]
  dismissed: boolean
}

export interface AlertRule {
  type: AlertType
  priority: AlertPriority
  evaluate: (data: AlertEvaluationData) => boolean
  generateMessage: (data: AlertEvaluationData) => string
  recommendedActions: string[]
}

export interface AlertEvaluationData {
  customer: Customer
  healthData: CustomerHealthData
  healthScore: HealthScoreResult
  historicalData?: {
    previousScore?: number
    previousLoginFrequency?: number
    daysSincePreviousScore?: number
  }
}

// ============================================================================
// Alert Generation
// ============================================================================

/**
 * Generates a unique alert ID
 */
function generateAlertId(customerId: string, type: AlertType): string {
  return `${customerId}-${type}-${Date.now()}`
}

/**
 * Creates an alert from evaluation data
 */
function createAlert(
  rule: AlertRule,
  data: AlertEvaluationData
): Alert {
  return {
    id: generateAlertId(data.customer.id, rule.type),
    customerId: data.customer.id,
    customerName: data.customer.name,
    type: rule.type,
    priority: rule.priority,
    triggeredAt: new Date(),
    message: rule.generateMessage(data),
    recommendedActions: rule.recommendedActions,
    dismissed: false,
  }
}

// ============================================================================
// Alert Rules Definitions
// ============================================================================

/**
 * High Priority: Payment Risk Alert
 *
 * Triggers when:
 * - Payment overdue >30 days, OR
 * - Health score drops >20 points in 7 days
 */
const paymentRiskRule: AlertRule = {
  type: 'payment_risk',
  priority: 'high',
  evaluate: (data) => {
    const { healthData, healthScore, historicalData } = data

    // Check if payment overdue >30 days
    const paymentOverdue = healthData.payment.daysSinceLastPayment > 30

    // Check if health score dropped significantly
    const scoreDrop =
      historicalData?.previousScore != null &&
      historicalData.daysSincePreviousScore != null &&
      historicalData.daysSincePreviousScore <= 7 &&
      historicalData.previousScore - healthScore.overallScore > 20

    return paymentOverdue || Boolean(scoreDrop)
  },
  generateMessage: (data) => {
    const { healthData, healthScore, historicalData } = data
    const overdue = healthData.payment.daysSinceLastPayment

    if (overdue > 30) {
      return `Payment overdue by ${overdue} days. Current health score: ${healthScore.overallScore}/100.`
    }

    const drop = historicalData?.previousScore
      ? historicalData.previousScore - healthScore.overallScore
      : 0

    return `Health score dropped ${drop} points in the last ${historicalData?.daysSincePreviousScore || 7} days. Urgent review needed.`
  },
  recommendedActions: [
    'Contact customer immediately regarding payment status',
    'Review account for potential issues or concerns',
    'Escalate to account manager if overdue exceeds 45 days',
    'Consider payment plan or contract renegotiation',
  ],
}

/**
 * High Priority: Engagement Cliff Alert
 *
 * Triggers when:
 * - Login frequency drops >50% compared to 30-day average
 */
const engagementCliffRule: AlertRule = {
  type: 'engagement_cliff',
  priority: 'high',
  evaluate: (data) => {
    const { historicalData, healthData } = data

    if (
      !historicalData?.previousLoginFrequency ||
      historicalData.previousLoginFrequency === 0
    ) {
      return false
    }

    const currentFrequency = healthData.engagement.loginFrequency
    const previousFrequency = historicalData.previousLoginFrequency
    const dropPercentage =
      ((previousFrequency - currentFrequency) / previousFrequency) * 100

    return dropPercentage > 50
  },
  generateMessage: (data) => {
    const { healthData, historicalData } = data
    const current = healthData.engagement.loginFrequency
    const previous = historicalData?.previousLoginFrequency || 0
    const dropPercentage = previous > 0 ? Math.round(((previous - current) / previous) * 100) : 0

    return `Login frequency dropped ${dropPercentage}% from ${previous} to ${current} logins per month. Significant engagement decline detected.`
  },
  recommendedActions: [
    'Schedule check-in call to understand reduced usage',
    'Identify barriers to engagement (training, technical issues)',
    'Offer product training or onboarding refresher',
    'Assess if customer needs have changed',
  ],
}

/**
 * High Priority: Contract Expiration Risk Alert
 *
 * Triggers when:
 * - Contract expires in <90 days AND health score <50
 */
const contractExpirationRule: AlertRule = {
  type: 'contract_expiration',
  priority: 'high',
  evaluate: (data) => {
    const { healthData, healthScore } = data
    const daysUntilRenewal = healthData.contract.daysUntilRenewal

    return daysUntilRenewal < 90 && healthScore.overallScore < 50
  },
  generateMessage: (data) => {
    const { healthData, healthScore } = data
    const days = healthData.contract.daysUntilRenewal

    return `Contract expires in ${days} days with health score of ${healthScore.overallScore}/100. High churn risk.`
  },
  recommendedActions: [
    'Initiate renewal conversation immediately',
    'Conduct executive business review',
    'Identify and address pain points causing low health score',
    'Prepare competitive retention offer if necessary',
  ],
}

/**
 * Medium Priority: Support Ticket Spike Alert
 *
 * Triggers when:
 * - >3 support tickets in last 90 days
 */
const supportSpikeRule: AlertRule = {
  type: 'support_spike',
  priority: 'medium',
  evaluate: (data) => {
    const ticketCount = data.healthData.engagement.supportTicketsCount
    return ticketCount > 3
  },
  generateMessage: (data) => {
    const tickets = data.healthData.engagement.supportTicketsCount

    return `${tickets} support tickets in last 90 days. Possible product issues or insufficient training.`
  },
  recommendedActions: [
    'Review support ticket history for patterns',
    'Proactively reach out to address recurring issues',
    'Offer additional training or documentation',
    'Escalate to product team if systemic issue detected',
  ],
}

/**
 * Medium Priority: Feature Adoption Stall Alert
 *
 * Triggers when:
 * - Feature usage count is low (<5 features) for non-basic tier customers
 */
const adoptionStallRule: AlertRule = {
  type: 'adoption_stall',
  priority: 'medium',
  evaluate: (data) => {
    const { healthData, customer } = data
    const featureCount = healthData.engagement.featureUsageCount

    // Only alert for premium/enterprise customers with low adoption
    if (customer.subscriptionTier === 'basic') {
      return false
    }

    return featureCount < 5
  },
  generateMessage: (data) => {
    const features = data.healthData.engagement.featureUsageCount
    const tier = data.customer.subscriptionTier

    return `${tier} customer using only ${features} features. Low adoption for subscription level.`
  },
  recommendedActions: [
    'Schedule product adoption workshop',
    'Identify underutilized features that match customer goals',
    'Provide use case examples and best practices',
    'Assign customer success manager for onboarding support',
  ],
}

// ============================================================================
// Alert Rules Registry
// ============================================================================

const ALERT_RULES: AlertRule[] = [
  paymentRiskRule,
  engagementCliffRule,
  contractExpirationRule,
  supportSpikeRule,
  adoptionStallRule,
]

// ============================================================================
// Alert Evaluation Functions
// ============================================================================

/**
 * Evaluates all alert rules for a customer and returns triggered alerts
 *
 * @param data - Customer and health evaluation data
 * @returns Array of triggered alerts
 */
export function evaluateAlerts(data: AlertEvaluationData): Alert[] {
  const alerts: Alert[] = []

  for (const rule of ALERT_RULES) {
    try {
      if (rule.evaluate(data)) {
        alerts.push(createAlert(rule, data))
      }
    } catch (error) {
      console.error(`Error evaluating rule ${rule.type}:`, error)
    }
  }

  // Sort by priority (high first)
  return alerts.sort((a, b) => {
    if (a.priority === 'high' && b.priority === 'medium') return -1
    if (a.priority === 'medium' && b.priority === 'high') return 1
    return 0
  })
}

/**
 * Filters alerts by priority level
 */
export function filterAlertsByPriority(
  alerts: Alert[],
  priority: AlertPriority
): Alert[] {
  return alerts.filter((alert) => alert.priority === priority)
}

/**
 * Filters alerts by customer ID
 */
export function filterAlertsByCustomer(
  alerts: Alert[],
  customerId: string
): Alert[] {
  return alerts.filter((alert) => alert.customerId === customerId)
}

/**
 * Gets count of high-priority alerts
 */
export function getHighPriorityCount(alerts: Alert[]): number {
  return alerts.filter((alert) => alert.priority === 'high').length
}

/**
 * Dismisses an alert by ID
 */
export function dismissAlert(alerts: Alert[], alertId: string): Alert[] {
  return alerts.map((alert) =>
    alert.id === alertId ? { ...alert, dismissed: true } : alert
  )
}

/**
 * Gets active (non-dismissed) alerts
 */
export function getActiveAlerts(alerts: Alert[]): Alert[] {
  return alerts.filter((alert) => !alert.dismissed)
}
