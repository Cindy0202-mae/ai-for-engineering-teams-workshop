# Spec: Health Score Calculator System

## Feature: Customer Health Score Calculator

### Context
- **Purpose:** Comprehensive customer health scoring system that provides predictive analytics for customer relationship health and churn risk through multi-factor analysis
- **Role in application:** Core business logic engine that calculates health scores for all customers, powering risk assessment and relationship management decisions across the dashboard
- **Users and usage:** Customer success managers and account executives who need to proactively identify at-risk customers, prioritize outreach, and monitor account health trends in real-time

### Requirements

#### Functional Requirements

**Core Algorithm:**
- Calculate customer health scores on a 0-100 scale with clear risk categorization
- Multi-factor scoring system with four components:
  - **Payment History (40% weight):** Days since last payment, average payment delay, overdue amounts
  - **Engagement Metrics (30% weight):** Login frequency, feature usage count, support tickets
  - **Contract Status (20% weight):** Days until renewal, contract value, recent upgrades/downgrades
  - **Support Satisfaction (10% weight):** Average resolution time, satisfaction scores, escalation counts
- Risk level classification:
  - **Healthy:** 71-100 (green)
  - **Warning:** 31-70 (yellow)
  - **Critical:** 0-30 (red)
- Normalize all input metrics to 0-100 scale before applying weights
- Handle edge cases: new customers, missing data, incomplete metrics

**Calculator Functions:**
- Pure function architecture with no side effects for predictable testing
- Individual scoring functions: `calculatePaymentScore()`, `calculateEngagementScore()`, `calculateContractScore()`, `calculateSupportScore()`
- Main aggregator: `calculateHealthScore()` that combines all factors with weights
- Helper function: `getRiskLevel()` for classification
- Validation function: `validateHealthInputs()` for comprehensive input checking

**Data Processing:**
- Input validation with descriptive error messages for invalid/missing data
- Normalization strategies for different data types and ranges
- Trend analysis capability for detecting improving vs declining health
- Support for partial data with graceful degradation (use available factors only)

**UI Component:**
- `CustomerHealthDisplay` widget showing overall health score
- Color-coded visualization matching dashboard standards (red/yellow/green)
- Expandable breakdown showing individual factor scores and contributions
- Historical trend indicator (optional: arrow up/down/stable)
- Tooltips explaining each factor and its weight

#### User Interface Requirements

**CustomerHealthDisplay Component:**
- Prominent display of overall health score (large number with color background)
- Risk level badge ("Healthy", "Warning", "Critical")
- Expandable details section showing:
  - Payment Score: [score]/100 (40% weight)
  - Engagement Score: [score]/100 (30% weight)
  - Contract Score: [score]/100 (20% weight)
  - Support Score: [score]/100 (10% weight)
- Each factor should show its contribution to overall score
- Loading spinner while calculating scores
- Error state with retry option if calculation fails
- Empty state for customers without sufficient data
- Responsive layout adapting to mobile/tablet/desktop

#### Data Requirements

**Input Data Structures:**
```typescript
interface PaymentData {
  daysSinceLastPayment: number;
  averagePaymentDelay: number;  // in days
  overdueAmount: number;         // in currency
  totalContractValue: number;    // for percentage calculation
}

interface EngagementData {
  loginFrequency: number;        // logins per month
  featureUsageCount: number;     // unique features used
  supportTicketsCount: number;   // tickets in last 90 days
}

interface ContractData {
  daysUntilRenewal: number;
  contractValue: number;
  hasRecentUpgrade: boolean;
  hasRecentDowngrade: boolean;
  subscriptionTier: 'basic' | 'premium' | 'enterprise';
}

interface SupportData {
  averageResolutionTime: number;  // in hours
  satisfactionScore: number;       // 1-5 scale
  escalationCount: number;         // in last 90 days
}

interface CustomerHealthData {
  customerId: string;
  payment: PaymentData;
  engagement: EngagementData;
  contract: ContractData;
  support: SupportData;
}

interface HealthScoreResult {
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
```

#### Integration Requirements
- Calculator functions located in `/lib/healthCalculator.ts`
- UI component located in `/components/CustomerHealthDisplay.tsx`
- Export all TypeScript interfaces from calculator module
- Integrate with `CustomerSelector` to recalculate on customer change
- Use React hooks for state management (`useState`, `useEffect` for recalculation)
- Mock health data generator in `src/data/` for testing and development
- Component should work standalone or embedded in larger dashboard

### Constraints

#### Technical Stack and Frameworks
- TypeScript with strict mode and comprehensive type coverage
- Pure function architecture for all calculation logic (no side effects)
- React 19 client component for UI (`'use client'` directive)
- Next.js 15 App Router integration
- Tailwind CSS v4 for all styling
- No external calculation libraries (implement algorithms natively)

#### Performance Requirements
- Health score calculation must complete in < 50ms for single customer
- Support batch calculation for up to 100 customers in < 500ms
- Memoize calculation results to avoid redundant computation
- Consider caching strategy for repeated calculations with same inputs
- UI component should render in < 100ms after receiving data
- Smooth expand/collapse animations (< 300ms transition)

#### Design Constraints
- Overall health score displayed as large number (3rem font size minimum)
- Color coding must match dashboard standard:
  - Critical (0-30): Red background (#ef4444), white text
  - Warning (31-70): Yellow background (#eab308), dark text
  - Healthy (71-100): Green background (#22c55e), white text
- Factor breakdown uses horizontal bars showing relative contribution
- Responsive breakpoints:
  - Mobile: 320px+ (stacked layout, full width)
  - Tablet: 768px+ (two-column grid possible)
  - Desktop: 1024px+ (inline factor display)
- Component max-width: 600px to prevent overextension
- Minimum spacing between elements: 1rem (Tailwind space-y-4)

#### File Structure and Naming Conventions
- Core logic: `/lib/healthCalculator.ts`
- UI component: `/components/CustomerHealthDisplay.tsx`
- Mock data generator: `/src/data/mock-health-data.ts`
- Type definitions: Export from calculator file, import in component
- Test files: `/__tests__/healthCalculator.test.ts` (if implementing tests)

**Function Naming:**
- Individual scorers: `calculatePaymentScore`, `calculateEngagementScore`, etc.
- Main function: `calculateHealthScore`
- Helper: `getRiskLevel`, `validateHealthInputs`, `normalizeScore`

#### Props Interface and TypeScript Definitions

**Calculator Module Exports:**
```typescript
// Main calculation function
export function calculateHealthScore(data: CustomerHealthData): HealthScoreResult;

// Individual factor calculators
export function calculatePaymentScore(payment: PaymentData): number;
export function calculateEngagementScore(engagement: EngagementData): number;
export function calculateContractScore(contract: ContractData): number;
export function calculateSupportScore(support: SupportData): number;

// Helper functions
export function getRiskLevel(score: number): 'healthy' | 'warning' | 'critical';
export function validateHealthInputs(data: CustomerHealthData): void; // throws on invalid

// Custom error class
export class HealthScoreError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'HealthScoreError';
  }
}
```

**UI Component Props:**
```typescript
interface CustomerHealthDisplayProps {
  customerId: string;
  healthData: CustomerHealthData;    // Input data for calculation
  showBreakdown?: boolean;           // Default: false, controlled expand
  onCalculate?: (result: HealthScoreResult) => void;  // Callback with result
  loading?: boolean;
  className?: string;
}
```

#### Security Considerations
- Validate all numeric inputs to prevent NaN or Infinity in calculations
- Sanitize customer data before display (XSS prevention, though React handles)
- Health data contains business-sensitive information - only render in authenticated contexts
- No customer data should be logged to console in production
- Error messages should not expose sensitive data details

### Acceptance Criteria

**Core Algorithm:**
- [ ] `calculateHealthScore` returns score between 0-100 for valid inputs
- [ ] Payment factor contributes 40% of total score
- [ ] Engagement factor contributes 30% of total score
- [ ] Contract factor contributes 20% of total score
- [ ] Support factor contributes 10% of total score
- [ ] Risk level correctly categorized: healthy (71-100), warning (31-70), critical (0-30)
- [ ] All individual factor functions normalize scores to 0-100 range
- [ ] Validation function throws descriptive errors for invalid inputs

**Edge Cases:**
- [ ] Handles new customers with minimal data (uses available factors only)
- [ ] Gracefully handles missing optional fields with sensible defaults
- [ ] Prevents division by zero and NaN in calculations
- [ ] Handles boundary conditions (scores exactly 30, 70, 100)
- [ ] Validates negative numbers are rejected where inappropriate

**UI Component:**
- [ ] Displays overall health score with correct color coding
- [ ] Shows risk level badge matching score color
- [ ] Expandable breakdown reveals all four factor scores
- [ ] Each factor shows its individual score and weighted contribution
- [ ] Loading state displays spinner while calculating
- [ ] Error state shows message with retry option if calculation fails
- [ ] Component is responsive across mobile, tablet, and desktop viewports
- [ ] Smooth expand/collapse animation for breakdown section

**Integration:**
- [ ] Integrates with CustomerSelector to recalculate on selection change
- [ ] Calculation completes in < 50ms for single customer
- [ ] Memoization prevents redundant calculations for same input data
- [ ] TypeScript interfaces properly exported and documented with JSDoc
- [ ] Component follows existing dashboard widget patterns
- [ ] Color coding consistent with other dashboard health indicators

**Documentation:**
- [ ] JSDoc comments explain business logic and mathematical formulas
- [ ] Algorithm weighting rationale documented in code comments
- [ ] Input validation rules clearly documented
- [ ] Edge case handling strategies explained
- [ ] Example usage provided in component file comments
