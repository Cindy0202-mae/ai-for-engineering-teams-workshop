# Spec: HealthIndicator Component

## Feature: HealthIndicator

### Context
- **Purpose:** Display health score values (0-100) with color-coded visual indicators to quickly communicate customer health status
- **Role in Application:** Reusable UI component for the Customer Intelligence Dashboard that provides consistent health score visualization across all features
- **System Integration:** Used within CustomerCard, CustomerHealthDisplay, and other components that need to display health metrics
- **Users:** Customer success managers, account teams, and business analysts who need quick visual assessment of customer health
- **Usage Pattern:** Embedded within cards, widgets, and dashboards wherever health scores need visual representation with color-coded status indicators

### Requirements

#### Functional Requirements
- Display numeric health score (0-100) with appropriate formatting
- Provide color-coded visual indicator based on health score ranges:
  - **Red (0-30):** Critical/poor health requiring immediate attention
  - **Yellow (31-70):** Moderate health requiring monitoring
  - **Green (71-100):** Good/healthy status
- Support multiple display variants:
  - **badge:** Compact pill/badge style for inline display
  - **bar:** Horizontal progress bar with percentage fill
  - **circle:** Circular progress indicator (optional for v1)
- Show optional label/text alongside the score (e.g., "Health Score:", "Overall:")
- Handle edge cases: undefined scores, out-of-range values, NaN
- Provide accessibility support with ARIA labels for screen readers

#### User Interface Requirements
- Clean, minimal design that integrates seamlessly with dashboard components
- Color-coded backgrounds or borders following the health score ranges
- Typography that ensures readability at various sizes (small, medium, large)
- Responsive layout supporting:
  - Mobile: 320px+ (compact display)
  - Tablet: 768px+ (optimized sizing)
  - Desktop: 1024px+ (full display with optional labels)
- Size variants for different contexts:
  - **sm:** Small badges for compact displays (e.g., inside table cells)
  - **md:** Medium size for card headers
  - **lg:** Large size for prominent dashboard displays
- Smooth visual transitions when score values change
- High contrast text for accessibility (white text on colored backgrounds)

#### Data Requirements
- Accept health score as numeric value (0-100)
- Props interface definition:
  ```typescript
  interface HealthIndicatorProps {
    score: number;                          // 0-100 health score
    variant?: 'badge' | 'bar';              // Display style (default: 'badge')
    size?: 'sm' | 'md' | 'lg';              // Size variant (default: 'md')
    label?: string;                         // Optional label text
    showScore?: boolean;                    // Show numeric value (default: true)
    className?: string;                     // Additional CSS classes
    ariaLabel?: string;                     // Custom ARIA label
  }
  ```
- Handle invalid inputs gracefully (undefined, null, negative, >100)
- Default to neutral state for invalid scores

#### Integration Requirements
- Export as named component: `HealthIndicator`
- Export props interface: `HealthIndicatorProps`
- Export helper function: `getHealthColor(score: number)` for color mapping logic
- Export helper function: `getHealthLevel(score: number)` returning 'critical' | 'warning' | 'healthy'
- Designed for composition within other components (CustomerCard, health widgets)
- No external dependencies beyond React and Tailwind
- Pure functional component with no internal state

### Constraints

#### Technical Stack
- **Framework:** Next.js 15 with App Router
- **React:** Version 19 with `'use client'` directive (client component)
- **TypeScript:** Strict mode with full type safety
- **Styling:** Tailwind CSS v4 via PostCSS (no custom CSS files)
- **Import Path:** Use `@/*` alias for imports (e.g., `@/components/HealthIndicator`)

#### Performance Requirements
- Lightweight component suitable for rendering multiple instances (20+ indicators)
- No unnecessary re-renders (memoize if needed for optimal performance)
- Fast rendering (< 10ms per instance)
- Minimal DOM nodes for efficient rendering
- No animations that cause layout thrashing

#### Design Constraints
- Health score color mapping (must be consistent across entire dashboard):
  - **Critical (0-30):** `bg-red-500` with `text-white`
  - **Warning (31-70):** `bg-yellow-500` with `text-black`
  - **Healthy (71-100):** `bg-green-500` with `text-white`
- Badge variant:
  - Rounded corners using `rounded-full` for pill shape
  - Padding: `px-3 py-1` for small, `px-4 py-1.5` for medium, `px-5 py-2` for large
  - Font sizes: `text-xs` for small, `text-sm` for medium, `text-base` for large
- Bar variant:
  - Height: `h-2` for small, `h-3` for medium, `h-4` for large
  - Background: `bg-gray-200` for unfilled portion
  - Smooth rounded corners: `rounded-full`
  - Percentage width based on score value
- Use existing font family (Geist Sans from globals.css)
- Maintain WCAG AA contrast ratios (4.5:1 minimum)

#### File Structure
- **Location:** `/components/HealthIndicator.tsx`
- **Props Interface:** Export `HealthIndicatorProps` interface
- **Helper Functions:** Export `getHealthColor` and `getHealthLevel` utility functions
- **Naming Convention:** PascalCase for component

#### TypeScript Definitions
```typescript
// Required exports
export type HealthLevel = 'critical' | 'warning' | 'healthy';
export type HealthVariant = 'badge' | 'bar';
export type HealthSize = 'sm' | 'md' | 'lg';

export interface HealthIndicatorProps {
  score: number;
  variant?: HealthVariant;
  size?: HealthSize;
  label?: string;
  showScore?: boolean;
  className?: string;
  ariaLabel?: string;
}

// Utility functions
export function getHealthLevel(score: number): HealthLevel;
export function getHealthColor(score: number): string;

export function HealthIndicator(props: HealthIndicatorProps): JSX.Element;
```

#### Security Considerations
- Validate score input to prevent rendering invalid values
- Sanitize optional label text to prevent XSS attacks
- No user-provided content in className without validation
- Avoid inline styles with dynamic user content

#### Accessibility Requirements
- Semantic HTML structure (`<div>` with proper ARIA attributes)
- ARIA label describing health status: `aria-label="Health score: 85 - Healthy"`
- Color is not the only indicator (include numeric score or text)
- Sufficient color contrast for text visibility
- Screen reader friendly announcements of health levels

### Acceptance Criteria

#### Visual Rendering
- [ ] Component renders numeric score (0-100) correctly
- [ ] Health indicator uses correct color based on score range:
  - [ ] Red background for scores 0-30 (critical)
  - [ ] Yellow background for scores 31-70 (warning)
  - [ ] Green background for scores 71-100 (healthy)
- [ ] Badge variant displays as rounded pill with padding
- [ ] Bar variant displays as horizontal progress bar with correct percentage width
- [ ] Size variants (sm, md, lg) render with appropriate dimensions

#### Functional Behavior
- [ ] Optional label text displays when provided
- [ ] Numeric score can be hidden with `showScore={false}`
- [ ] Custom `className` prop adds additional styling without breaking defaults
- [ ] Custom `ariaLabel` overrides default accessibility label
- [ ] Invalid scores (undefined, null, <0, >100, NaN) handled gracefully

#### Edge Cases
- [ ] Score of 0 renders as critical (red)
- [ ] Score of 30 renders as critical (red) - boundary case
- [ ] Score of 31 renders as warning (yellow) - boundary case
- [ ] Score of 70 renders as warning (yellow) - boundary case
- [ ] Score of 71 renders as healthy (green) - boundary case
- [ ] Score of 100 renders as healthy (green)
- [ ] Undefined score renders neutral state without errors
- [ ] Negative scores handled gracefully (render as 0 or show error state)
- [ ] Scores > 100 handled gracefully (cap at 100 or show error state)

#### Responsive Design
- [ ] Mobile (320px): Compact display with readable text
- [ ] Tablet (768px): Optimized sizing for card layouts
- [ ] Desktop (1024px): Full display with proper spacing

#### TypeScript & Code Quality
- [ ] TypeScript compilation passes with no errors
- [ ] All exports properly typed: `HealthIndicatorProps`, `HealthLevel`, `HealthVariant`, `HealthSize`
- [ ] Utility functions `getHealthColor` and `getHealthLevel` exported and typed
- [ ] Uses `'use client'` directive for React 19 client component
- [ ] All Tailwind classes applied correctly (no custom CSS)
- [ ] No console errors or warnings when rendering
- [ ] Component is pure functional component with no side effects

#### Accessibility
- [ ] ARIA label provided for screen readers
- [ ] ARIA label includes score value and health level (e.g., "Health score: 45 - Warning")
- [ ] Color contrast meets WCAG AA standards (4.5:1)
- [ ] Score value visible to users who cannot distinguish colors
- [ ] Component is keyboard navigable if interactive features added

#### Integration
- [ ] Component can be imported and used in other components
- [ ] Works seamlessly within CustomerCard component
- [ ] Multiple instances can be rendered without conflicts
- [ ] Helper functions can be imported separately for use in other components
- [ ] No prop drilling issues when used in nested components

#### Performance
- [ ] Renders quickly without blocking UI (< 10ms)
- [ ] No unnecessary re-renders when parent component updates
- [ ] Lightweight enough for rendering 20+ instances simultaneously
- [ ] Bar variant animates smoothly without jank (if animation added)
