/**
 * Customer Health Score Calculator
 *
 * Comprehensive health scoring system providing predictive analytics for customer
 * relationship health and churn risk through multi-factor analysis.
 *
 * Algorithm Weights:
 * - Payment History: 40%
 * - Engagement Metrics: 30%
 * - Contract Status: 20%
 * - Support Satisfaction: 10%
 */

// ============================================================================
// Type Definitions
// ============================================================================

export interface PaymentData {
  daysSinceLastPayment: number;
  averagePaymentDelay: number;  // in days
  overdueAmount: number;         // in currency
  totalContractValue: number;    // for percentage calculation
}

export interface EngagementData {
  loginFrequency: number;        // logins per month
  featureUsageCount: number;     // unique features used
  supportTicketsCount: number;   // tickets in last 90 days
}

export interface ContractData {
  daysUntilRenewal: number;
  contractValue: number;
  hasRecentUpgrade: boolean;
  hasRecentDowngrade: boolean;
  subscriptionTier: 'basic' | 'premium' | 'enterprise';
}

export interface SupportData {
  averageResolutionTime: number;  // in hours
  satisfactionScore: number;       // 1-5 scale
  escalationCount: number;         // in last 90 days
}

export interface CustomerHealthData {
  customerId: string;
  payment: PaymentData;
  engagement: EngagementData;
  contract: ContractData;
  support: SupportData;
}

export interface HealthScoreResult {
  overallScore: number;           // 0-100
  riskLevel: 'healthy' | 'warning' | 'critical';
  breakdown: {
    payment: number;              // 0-100
    engagement: number;           // 0-100
    contract: number;             // 0-100
    support: number;              // 0-100
  };
  factors: {
    payment: number;              // weighted contribution (0-40)
    engagement: number;           // weighted contribution (0-30)
    contract: number;             // weighted contribution (0-20)
    support: number;              // weighted contribution (0-10)
  };
  calculatedAt: Date;
}

// ============================================================================
// Custom Error Class
// ============================================================================

export class HealthScoreError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'HealthScoreError';
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Normalizes a value to 0-100 scale
 * @param value - Current value
 * @param min - Minimum value in range
 * @param max - Maximum value in range
 * @returns Normalized score (0-100)
 */
function normalizeScore(value: number, min: number, max: number): number {
  if (max === min) return 50; // Prevent division by zero
  const normalized = ((value - min) / (max - min)) * 100;
  return Math.max(0, Math.min(100, normalized));
}

/**
 * Inverts a normalized score (higher input = lower score)
 * Used for metrics where lower values are better (e.g., payment delays)
 */
function invertScore(score: number): number {
  return 100 - score;
}

/**
 * Determines risk level based on overall health score
 * @param score - Health score (0-100)
 * @returns Risk level classification
 */
export function getRiskLevel(score: number): 'healthy' | 'warning' | 'critical' {
  if (score >= 71) return 'healthy';
  if (score >= 31) return 'warning';
  return 'critical';
}

/**
 * Validates health input data
 * @throws {HealthScoreError} if validation fails
 */
export function validateHealthInputs(data: CustomerHealthData): void {
  if (!data.customerId || typeof data.customerId !== 'string') {
    throw new HealthScoreError('Customer ID is required', 'customerId');
  }

  // Validate payment data
  if (typeof data.payment.daysSinceLastPayment !== 'number' || data.payment.daysSinceLastPayment < 0) {
    throw new HealthScoreError('Invalid daysSinceLastPayment', 'payment.daysSinceLastPayment');
  }
  if (typeof data.payment.averagePaymentDelay !== 'number' || data.payment.averagePaymentDelay < 0) {
    throw new HealthScoreError('Invalid averagePaymentDelay', 'payment.averagePaymentDelay');
  }
  if (typeof data.payment.overdueAmount !== 'number' || data.payment.overdueAmount < 0) {
    throw new HealthScoreError('Invalid overdueAmount', 'payment.overdueAmount');
  }
  if (typeof data.payment.totalContractValue !== 'number' || data.payment.totalContractValue <= 0) {
    throw new HealthScoreError('Invalid totalContractValue', 'payment.totalContractValue');
  }

  // Validate engagement data
  if (typeof data.engagement.loginFrequency !== 'number' || data.engagement.loginFrequency < 0) {
    throw new HealthScoreError('Invalid loginFrequency', 'engagement.loginFrequency');
  }
  if (typeof data.engagement.featureUsageCount !== 'number' || data.engagement.featureUsageCount < 0) {
    throw new HealthScoreError('Invalid featureUsageCount', 'engagement.featureUsageCount');
  }
  if (typeof data.engagement.supportTicketsCount !== 'number' || data.engagement.supportTicketsCount < 0) {
    throw new HealthScoreError('Invalid supportTicketsCount', 'engagement.supportTicketsCount');
  }

  // Validate contract data
  if (typeof data.contract.daysUntilRenewal !== 'number') {
    throw new HealthScoreError('Invalid daysUntilRenewal', 'contract.daysUntilRenewal');
  }
  if (typeof data.contract.contractValue !== 'number' || data.contract.contractValue <= 0) {
    throw new HealthScoreError('Invalid contractValue', 'contract.contractValue');
  }

  // Validate support data
  if (typeof data.support.averageResolutionTime !== 'number' || data.support.averageResolutionTime < 0) {
    throw new HealthScoreError('Invalid averageResolutionTime', 'support.averageResolutionTime');
  }
  if (typeof data.support.satisfactionScore !== 'number' || data.support.satisfactionScore < 1 || data.support.satisfactionScore > 5) {
    throw new HealthScoreError('Invalid satisfactionScore (must be 1-5)', 'support.satisfactionScore');
  }
  if (typeof data.support.escalationCount !== 'number' || data.support.escalationCount < 0) {
    throw new HealthScoreError('Invalid escalationCount', 'support.escalationCount');
  }
}

// ============================================================================
// Individual Factor Calculators
// ============================================================================

/**
 * Calculates payment health score (0-100)
 *
 * Considers:
 * - Days since last payment (0-90 days range)
 * - Average payment delay (0-30 days range)
 * - Overdue amount as percentage of contract value
 *
 * @param payment - Payment data
 * @returns Payment health score (0-100)
 */
export function calculatePaymentScore(payment: PaymentData): number {
  // Score for days since last payment (lower is better, expecting monthly payments)
  const paymentRecencyScore = invertScore(normalizeScore(payment.daysSinceLastPayment, 0, 90));

  // Score for average payment delay (lower is better)
  const paymentDelayScore = invertScore(normalizeScore(payment.averagePaymentDelay, 0, 30));

  // Score for overdue amount (lower is better)
  const overduePercentage = (payment.overdueAmount / payment.totalContractValue) * 100;
  const overdueScore = invertScore(normalizeScore(overduePercentage, 0, 50));

  // Weighted combination: recency 40%, delay 30%, overdue 30%
  const paymentScore = (paymentRecencyScore * 0.4) + (paymentDelayScore * 0.3) + (overdueScore * 0.3);

  return Math.round(paymentScore);
}

/**
 * Calculates engagement health score (0-100)
 *
 * Considers:
 * - Login frequency (higher is better, 0-30 logins/month)
 * - Feature usage count (higher is better, 0-20 features)
 * - Support tickets (lower is better, 0-20 tickets)
 *
 * @param engagement - Engagement data
 * @returns Engagement health score (0-100)
 */
export function calculateEngagementScore(engagement: EngagementData): number {
  // Score for login frequency (higher is better)
  const loginScore = normalizeScore(engagement.loginFrequency, 0, 30);

  // Score for feature usage (higher is better)
  const featureScore = normalizeScore(engagement.featureUsageCount, 0, 20);

  // Score for support tickets (lower is better - high tickets indicate issues)
  const ticketScore = invertScore(normalizeScore(engagement.supportTicketsCount, 0, 20));

  // Weighted combination: logins 40%, features 40%, tickets 20%
  const engagementScore = (loginScore * 0.4) + (featureScore * 0.4) + (ticketScore * 0.2);

  return Math.round(engagementScore);
}

/**
 * Calculates contract health score (0-100)
 *
 * Considers:
 * - Days until renewal (risk increases closer to renewal)
 * - Contract value tier (higher value = more important)
 * - Recent upgrades (positive signal)
 * - Recent downgrades (negative signal)
 * - Subscription tier
 *
 * @param contract - Contract data
 * @returns Contract health score (0-100)
 */
export function calculateContractScore(contract: ContractData): number {
  // Score for renewal timeline (30-365 days optimal range)
  let renewalScore = normalizeScore(contract.daysUntilRenewal, 0, 365);

  // Penalize if renewal is very close (< 30 days) as it's a risk period
  if (contract.daysUntilRenewal < 30) {
    renewalScore = renewalScore * 0.7;
  }

  // Score for subscription tier
  const tierBonus = contract.subscriptionTier === 'enterprise' ? 10 :
                    contract.subscriptionTier === 'premium' ? 5 : 0;

  // Base contract score
  let contractScore = renewalScore + tierBonus;

  // Apply upgrade/downgrade modifiers
  if (contract.hasRecentUpgrade) {
    contractScore += 15; // Positive signal
  }
  if (contract.hasRecentDowngrade) {
    contractScore -= 15; // Negative signal
  }

  return Math.round(Math.max(0, Math.min(100, contractScore)));
}

/**
 * Calculates support satisfaction score (0-100)
 *
 * Considers:
 * - Average resolution time (lower is better, 0-48 hours)
 * - Customer satisfaction score (1-5 scale)
 * - Escalation count (lower is better, 0-10 escalations)
 *
 * @param support - Support data
 * @returns Support satisfaction score (0-100)
 */
export function calculateSupportScore(support: SupportData): number {
  // Score for resolution time (lower is better)
  const resolutionScore = invertScore(normalizeScore(support.averageResolutionTime, 0, 48));

  // Score for satisfaction (1-5 scale normalized to 0-100)
  const satisfactionScore = normalizeScore(support.satisfactionScore, 1, 5);

  // Score for escalations (lower is better)
  const escalationScore = invertScore(normalizeScore(support.escalationCount, 0, 10));

  // Weighted combination: satisfaction 50%, resolution 30%, escalations 20%
  const supportScore = (satisfactionScore * 0.5) + (resolutionScore * 0.3) + (escalationScore * 0.2);

  return Math.round(supportScore);
}

// ============================================================================
// Main Calculator
// ============================================================================

/**
 * Calculates comprehensive customer health score
 *
 * Combines four factors with weights:
 * - Payment: 40%
 * - Engagement: 30%
 * - Contract: 20%
 * - Support: 10%
 *
 * @param data - Customer health data
 * @returns Complete health score result with breakdown
 * @throws {HealthScoreError} if validation fails
 */
export function calculateHealthScore(data: CustomerHealthData): HealthScoreResult {
  // Validate inputs
  validateHealthInputs(data);

  // Calculate individual factor scores (0-100)
  const paymentScore = calculatePaymentScore(data.payment);
  const engagementScore = calculateEngagementScore(data.engagement);
  const contractScore = calculateContractScore(data.contract);
  const supportScore = calculateSupportScore(data.support);

  // Calculate weighted contributions
  const paymentContribution = paymentScore * 0.4;
  const engagementContribution = engagementScore * 0.3;
  const contractContribution = contractScore * 0.2;
  const supportContribution = supportScore * 0.1;

  // Calculate overall score
  const overallScore = Math.round(
    paymentContribution +
    engagementContribution +
    contractContribution +
    supportContribution
  );

  // Determine risk level
  const riskLevel = getRiskLevel(overallScore);

  return {
    overallScore,
    riskLevel,
    breakdown: {
      payment: paymentScore,
      engagement: engagementScore,
      contract: contractScore,
      support: supportScore,
    },
    factors: {
      payment: Math.round(paymentContribution),
      engagement: Math.round(engagementContribution),
      contract: Math.round(contractContribution),
      support: Math.round(supportContribution),
    },
    calculatedAt: new Date(),
  };
}
