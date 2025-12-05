# Spec: CustomerCard Component

## Feature: CustomerCard

### Context
- **Purpose:** Display individual customer information in a visually appealing card format with health status indicators
- **Role in Application:** Core UI component for the Customer Intelligence Dashboard that provides at-a-glance customer information
- **System Integration:** Used within the CustomerSelector container component to render individual customer entries
- **Users:** Customer success managers and account teams who need quick access to customer health metrics and domain information
- **Usage Pattern:** Rendered as part of a list or grid of customers, enabling rapid scanning and identification of accounts needing attention

### Requirements

#### Functional Requirements
- Display customer name prominently as the primary identifier
- Show company name as secondary information
- Render health score (0-100) with color-coded visual indicator:
  - **Red (0-30):** Critical/poor health requiring immediate attention
  - **Yellow (31-70):** Moderate health requiring monitoring
  - **Green (71-100):** Good/healthy status
- Display customer domains (website URLs) for health monitoring context
- Show domain count badge when customer has multiple domains (e.g., "+3 domains")
- Support customers with single or multiple domains
- Handle customers with no domains gracefully (optional field)

#### User Interface Requirements
- Card-based design with clear visual hierarchy
- Responsive layout supporting:
  - Mobile: 320px+ (stacked layout)
  - Tablet: 768px+ (optimized card width)
  - Desktop: 1024px+ (full card layout)
- Health score indicator with clear color coding (red/yellow/green)
- Clean typography with appropriate font weights for name vs. company
- Adequate spacing and padding for touch targets on mobile devices
- Subtle hover states for interactive feedback (if clickable in future)
- Domain information displayed in a scannable format

#### Data Requirements
- Consume data from `src/data/mock-customers.ts`
- Accept Customer interface props:
  ```typescript
  interface Customer {
    id: string;
    name: string;
    company: string;
    healthScore: number;        // 0-100
    email?: string;
    subscriptionTier?: 'basic' | 'premium' | 'enterprise';
    domains?: string[];         // Optional array of website URLs
    createdAt?: string;
    updatedAt?: string;
  }
  ```
- Handle optional `domains` field (undefined, empty array, or populated array)
- Validate health score is between 0-100 for proper color mapping

#### Integration Requirements
- Export as named component: `CustomerCard`
- Export props interface: `CustomerCardProps`
- Designed to be used within parent container components (CustomerSelector)
- No external API calls (uses passed props only)
- Foundation for future domain health monitoring features

### Constraints

#### Technical Stack
- **Framework:** Next.js 15 with App Router
- **React:** Version 19 with `'use client'` directive (client component)
- **TypeScript:** Strict mode with full type safety
- **Styling:** Tailwind CSS v4 via PostCSS (no custom CSS files)
- **Import Path:** Use `@/*` alias for src imports (e.g., `@/data/mock-customers`)

#### Performance Requirements
- Lightweight component suitable for rendering in lists (10+ cards)
- No unnecessary re-renders (consider memoization if used in large lists)
- Optimized for fast initial paint (< 100ms render time)
- Minimal DOM nodes for efficient rendering

#### Design Constraints
- Follow responsive breakpoints: 320px, 768px, 1024px
- Health score color coding must match design system:
  - Red: `bg-red-500` or similar for scores 0-30
  - Yellow: `bg-yellow-500` or similar for scores 31-70
  - Green: `bg-green-500` or similar for scores 71-100
- Card max-width should prevent overly wide cards on large screens
- Maintain consistent padding and spacing using Tailwind spacing scale
- Use existing font family (Geist Sans from globals.css)

#### File Structure
- **Location:** `/components/CustomerCard.tsx`
- **Props Interface:** Export `CustomerCardProps` interface
- **Naming Convention:** PascalCase for component, kebab-case for file if needed

#### TypeScript Definitions
```typescript
// Required exports
export interface CustomerCardProps {
  customer: Customer;
  // Future extensibility
  onClick?: () => void;
  className?: string;
}

export function CustomerCard(props: CustomerCardProps): JSX.Element;
```

#### Security Considerations
- Sanitize domain URLs if rendered as links (XSS prevention)
- No sensitive data exposed in DOM attributes
- Avoid inline styles with user-provided content
- Ensure customer email (if displayed in future) is not exposed in HTML attributes

### Acceptance Criteria

- [ ] Component renders customer name prominently with larger font weight
- [ ] Company name displays below customer name with lighter styling
- [ ] Health score shows numeric value (0-100)
- [ ] Health indicator uses correct color:
  - [ ] Red background for scores 0-30
  - [ ] Yellow background for scores 31-70
  - [ ] Green background for scores 71-100
- [ ] Single domain displays cleanly without badge
- [ ] Multiple domains show first domain + count badge (e.g., "example.com +2")
- [ ] Customers with no domains render without domain section
- [ ] Card has appropriate padding and shadow/border for visual separation
- [ ] Component is responsive:
  - [ ] Mobile (320px): Readable layout without horizontal scroll
  - [ ] Tablet (768px): Optimized card width
  - [ ] Desktop (1024px): Full card layout with proper spacing
- [ ] TypeScript compilation passes with no errors
- [ ] Component exported with proper interface (`CustomerCardProps`)
- [ ] Uses `'use client'` directive for React 19 client component
- [ ] All Tailwind classes applied correctly (no custom CSS)
- [ ] Component accepts optional `className` prop for extensibility
- [ ] No console errors or warnings when rendering
- [ ] Handles edge cases: missing optional fields, boundary health scores (0, 30, 31, 70, 71, 100)
