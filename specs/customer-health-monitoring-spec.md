# Spec: Customer Health Monitoring System

## Feature: Customer Health Monitoring System

### Context

The Customer Health Monitoring System is a comprehensive predictive analytics feature for the Customer Intelligence Dashboard that combines real-time health scoring with proactive alert generation. This system provides customer success teams with actionable insights to prevent churn and identify at-risk customers before issues escalate.

**Purpose and Role:**
- Calculate multi-dimensional customer health scores (0-100 scale) based on payment history, engagement metrics, contract status, and support satisfaction
- Generate intelligent predictive alerts for high-risk scenarios requiring immediate attention
- Provide real-time monitoring and visualization of customer relationship health
- Enable proactive customer success interventions with data-driven recommendations

**System Integration:**
- Integrates with CustomerSelector component for real-time customer-specific monitoring
- Connects to mock data layer (src/data/mock-customers.ts) for customer information
- Provides core analytics foundation for the Customer Intelligence Dashboard
- Exports reusable calculation functions and alert rules for other dashboard features

**Primary Users:**
- Customer success managers monitoring portfolio health
- Account executives tracking customer satisfaction trends
- Support teams identifying escalation risks
- Executive leadership viewing aggregate health metrics

### Requirements

#### Functional Requirements

**Health Score Calculator:**
- Calculate composite health scores (0-100) using weighted multi-factor algorithm:
  - Payment History: 40% weight (days since last payment, average delay, overdue amounts)
  - Engagement Metrics: 30% weight (login frequency, feature usage count, support tickets)
  - Contract Status: 20% weight (days until renewal, contract value, recent upgrades)
  - Support Satisfaction: 10% weight (average resolution time, satisfaction scores, escalation counts)
- Classify risk levels: Healthy (71-100), Warning (31-70), Critical (0-30)
- Provide detailed breakdown of individual factor scores
- Handle edge cases: new customers, missing data, incomplete payment history
- Support trend analysis for improving vs. declining customer trajectories

**Predictive Alerts Engine:**
- Multi-tier priority system: High Priority (immediate action), Medium Priority (monitor closely)
- High Priority Alert Rules:
  - Payment Risk: Payment overdue >30 days OR health score drops >20 points in 7 days
  - Engagement Cliff: Login frequency drops >50% compared to 30-day average
  - Contract Expiration Risk: Contract expires in <90 days AND health score <50
- Medium Priority Alert Rules:
  - Support Ticket Spike: >3 support tickets in 7 days OR escalated ticket
  - Feature Adoption Stall: No new feature usage in 30 days for growing accounts
- Alert deduplication to prevent spam (cooldown periods per alert type)
- Priority scoring considering customer value (ARR) and workload balancing

**Data Monitoring:**
- Real-time tracking of health score changes and threshold crossings
- Login pattern analysis for gradual vs. sudden engagement drops
- Payment timing and behavior change detection
- Support ticket trends and escalation monitoring
- Feature usage depth and adoption pattern analysis

#### User Interface Requirements

**CustomerHealthDisplay Component:**
- Overall health score visualization with color-coded indicator (green/yellow/red)
- Expandable breakdown panel showing:
  - Individual factor scores with percentage contributions
  - Visual progress bars for each factor
  - Trend indicators (improving, stable, declining)
- Loading states with skeleton loaders
- Error states with user-friendly messages
- Responsive design: mobile (stacked), tablet (grid), desktop (inline)
- Integration with CustomerSelector for real-time updates

**AlertsDisplay Component:**
- Real-time alert feed with priority-based ordering
- Alert cards displaying:
  - Priority level (High/Medium) with color coding
  - Alert type and customer name
  - Triggered date/time with relative formatting
  - Recommended actions and context
  - Dismiss/action buttons
- Alert history view with filtering capabilities
- Alert detail panels with expanded context
- Toast notifications for new high-priority alerts
- Empty state when no alerts are active

**Integrated Dashboard Widget:**
- Combined health score and alerts in single cohesive interface
- Quick customer overview with score + active alert count
- Toggle between health details and alert feed views
- Responsive layout adapting to container width

#### Data Requirements

**Input Data Structures:**
```typescript
interface CustomerHealthData {
  customerId: string;
  paymentHistory: {
    daysSinceLastPayment: number;
    averagePaymentDelay: number;
    overdueAmount: number;
  };
  engagement: {
    loginFrequency: number; // logins per week
    featureUsageCount: number;
    supportTickets: number;
  };
  contract: {
    daysUntilRenewal: number;
    contractValue: number; // ARR
    recentUpgrades: boolean;
  };
  support: {
    averageResolutionTime: number; // hours
    satisfactionScore: number; // 0-100
    escalationCount: number;
  };
}

interface HistoricalData {
  customerId: string;
  timestamp: Date;
  healthScore: number;
  loginFrequency: number;
  paymentStatus: string;
}
```

**Output Data Structures:**
```typescript
interface HealthScore {
  overall: number; // 0-100
  riskLevel: 'healthy' | 'warning' | 'critical';
  factors: {
    payment: { score: number; weight: number };
    engagement: { score: number; weight: number };
    contract: { score: number; weight: number };
    support: { score: number; weight: number };
  };
  trend: 'improving' | 'stable' | 'declining';
}

interface Alert {
  id: string;
  customerId: string;
  customerName: string;
  type: 'payment_risk' | 'engagement_cliff' | 'contract_expiration' | 'support_spike' | 'adoption_stall';
  priority: 'high' | 'medium';
  triggeredAt: Date;
  message: string;
  recommendedActions: string[];
  dismissed: boolean;
}
```

#### Integration Requirements

- Seamless integration with existing CustomerSelector component
- Real-time score and alert updates when customer selection changes
- Consistent error handling and loading state patterns with other dashboard widgets
- Dashboard layout integration maintaining responsive design
- Color coding consistency with other dashboard health indicators
- Export capabilities for health scores and alert data

### Constraints

#### Technical Stack and Frameworks

- **Next.js 15** with App Router (not Pages Router)
- **React 19** with client components (`'use client'` directive required)
- **TypeScript** strict mode with comprehensive type definitions
- **Tailwind CSS v4** for all styling (no custom CSS files)
- Path alias: `@/*` maps to `./src/*`

#### Performance Requirements

- Health score calculation: <50ms per customer
- Alert rule evaluation: <100ms for all rules across all customers
- Real-time UI updates: <200ms from data change to render
- Efficient caching for repeated calculations (memoization)
- Optimized data structures for dashboard responsiveness
- Minimal re-renders using React optimization patterns (useMemo, useCallback)

#### Design Constraints

- Responsive breakpoints: mobile (320px+), tablet (768px+), desktop (1024px+)
- Health score component max width: 800px
- Alert cards max width: 600px
- Color palette:
  - Healthy/Green: Tailwind green-500/600
  - Warning/Yellow: Tailwind yellow-500/600
  - Critical/Red: Tailwind red-500/600
- Typography: Geist Sans for UI, Geist Mono for scores/numbers
- Consistent spacing using Tailwind scale (4px base)

#### File Structure and Naming Conventions

```
src/
├── lib/
│   ├── healthCalculator.ts         # Pure calculation functions
│   ├── alerts.ts                    # Alert rules engine
│   └── types/
│       └── health-monitoring.ts    # Shared TypeScript interfaces
├── components/
│   ├── CustomerHealthDisplay.tsx   # Main health score component
│   ├── AlertsDisplay.tsx           # Alerts feed component
│   └── HealthMonitoringWidget.tsx  # Integrated dashboard widget
└── app/
    └── page.tsx                    # Dashboard integration
```

#### Props Interfaces and TypeScript Definitions

**CustomerHealthDisplay Props:**
```typescript
export interface CustomerHealthDisplayProps {
  customerId: string;
  healthData: CustomerHealthData;
  loading?: boolean;
  error?: Error | null;
  onRefresh?: () => void;
}
```

**AlertsDisplay Props:**
```typescript
export interface AlertsDisplayProps {
  customerId?: string; // Optional: filter alerts for specific customer
  alerts: Alert[];
  loading?: boolean;
  onDismiss?: (alertId: string) => void;
  onAction?: (alertId: string, action: string) => void;
}
```

**HealthMonitoringWidget Props:**
```typescript
export interface HealthMonitoringWidgetProps {
  customerId: string;
  showAlerts?: boolean; // Toggle alert display
  compact?: boolean; // Compact layout for dashboard grid
}
```

#### Security Considerations

- Input validation for all customer data and calculation inputs
- No sensitive customer financial data exposure in client-side code
- Sanitize all customer names and identifiers in alert messages
- Rate limiting considerations for alert generation
- Audit trail logging for all triggered alerts
- Client-side data validation to prevent injection attacks
- No hardcoded credentials or API keys
- Proper error handling to prevent information leakage

### Acceptance Criteria

#### Health Score Calculator
- [ ] Calculate accurate health scores (0-100) with correct factor weighting (40/30/20/10)
- [ ] Classify risk levels correctly: Healthy (71-100), Warning (31-70), Critical (0-30)
- [ ] Provide detailed breakdown showing individual factor contributions
- [ ] Handle missing data gracefully (default values, partial scoring)
- [ ] Handle new customers with incomplete history (minimum data requirements)
- [ ] Calculate trend direction based on historical score comparison
- [ ] Pure functions with no side effects (100% testable)
- [ ] Comprehensive JSDoc comments explaining business logic

#### Predictive Alerts Engine
- [ ] Trigger high-priority Payment Risk alert when payment overdue >30 days
- [ ] Trigger high-priority Payment Risk alert when health score drops >20 points in 7 days
- [ ] Trigger high-priority Engagement Cliff alert when login frequency drops >50%
- [ ] Trigger high-priority Contract Expiration Risk when <90 days AND score <50
- [ ] Trigger medium-priority Support Ticket Spike alert for >3 tickets in 7 days
- [ ] Trigger medium-priority Feature Adoption Stall alert for 30-day inactivity
- [ ] Prevent duplicate alerts with cooldown periods (24 hours per alert type)
- [ ] Prioritize alerts considering customer ARR value
- [ ] Generate appropriate recommended actions for each alert type

#### UI Component Integration
- [ ] CustomerHealthDisplay renders overall score with correct color coding
- [ ] Expandable breakdown shows all four factors with visual indicators
- [ ] Loading states display skeleton loaders during data fetch
- [ ] Error states show user-friendly messages with retry options
- [ ] AlertsDisplay renders alerts sorted by priority (high first)
- [ ] Alert cards display all required information (type, time, actions)
- [ ] Toast notifications appear for new high-priority alerts
- [ ] Components integrate seamlessly with CustomerSelector
- [ ] Real-time updates when customer selection changes (<200ms)
- [ ] Responsive design works on mobile, tablet, and desktop breakpoints

#### Data Validation and Edge Cases
- [ ] Validate all numeric inputs are within expected ranges
- [ ] Handle null/undefined values without crashing
- [ ] Handle extreme values (e.g., 1000 support tickets) appropriately
- [ ] Handle new customers with <30 days of data
- [ ] Handle customers with incomplete payment history
- [ ] Prevent division by zero errors in calculations
- [ ] Provide descriptive error messages for validation failures

#### Testing and Quality
- [ ] Unit tests for all calculation functions (>90% coverage)
- [ ] Unit tests for all alert rule functions (>90% coverage)
- [ ] Edge case testing for boundary conditions
- [ ] Realistic customer scenario testing (at least 5 personas)
- [ ] Mathematical accuracy verification for scoring algorithms
- [ ] Performance testing: calculation <50ms, alerts <100ms
- [ ] TypeScript strict mode with no type errors
- [ ] ESLint passes with no warnings

#### Integration and User Experience
- [ ] Integrates with existing mock customer data (src/data/mock-customers.ts)
- [ ] Maintains consistent styling with other dashboard components
- [ ] Accessible with proper ARIA labels and keyboard navigation
- [ ] Works with existing CustomerSelector without modification
- [ ] Dashboard layout accommodates new widgets responsively
- [ ] Color coding matches existing dashboard patterns
- [ ] Export functions available for health scores and alerts
