# Spec: CustomerSelector Component

## Feature: CustomerSelector

### Context
- **Purpose:** Main customer selection interface for the Customer Intelligence Dashboard that enables users to browse, search, and select customers for detailed analysis
- **Role in application:** Primary navigation component that controls which customer's data is displayed in downstream dashboard components (intelligence cards, insights, etc.)
- **Users and usage:** Customer success managers and account executives who need to quickly find and monitor specific customers from a potentially large customer base (100+ customers)

### Requirements

#### Functional Requirements
- Display a scrollable list/grid of customer cards showing essential information (name, company, health score)
- Provide real-time search/filter functionality by customer name or company name
- Support visual selection state with clear highlighting of the currently selected customer
- Maintain selection persistence across component re-renders and page interactions
- Handle empty states (no customers, no search results)
- Support keyboard navigation for accessibility (arrow keys, Enter to select)

#### User Interface Requirements
- Responsive layout that adapts to mobile (single column), tablet (2 columns), and desktop (3+ columns) viewports
- Each customer card should display:
  - Customer name (prominent)
  - Company name (secondary)
  - Health score with color-coded indicator (red: 0-30, yellow: 31-70, green: 71-100)
- Search input with clear icon and placeholder text ("Search customers...")
- Visual feedback on hover and selection states
- Loading state while customer data is being fetched
- Empty state messaging when no customers match search criteria

#### Data Requirements
- Accept array of `Customer` objects from `src/data/mock-customers.ts`
- Customer interface includes: `id`, `name`, `company`, `healthScore`, `email`, `subscriptionTier`, `domains`, `createdAt`, `updatedAt`
- Search should filter on `name` and `company` fields (case-insensitive)
- Selection tracked by customer `id` (not index)

#### Integration Requirements
- Export `CustomerSelectorProps` interface for type safety
- Provide `onCustomerSelect` callback that passes selected `Customer` object to parent
- Accept optional `selectedCustomerId` prop for controlled component pattern
- Integrate with existing `CustomerCard` component if available, or implement inline card display
- Use React 19 client component (`'use client'` directive)

### Constraints

#### Technical Stack
- Next.js 15 with App Router
- React 19 with hooks (useState, useEffect, useMemo for search filtering)
- TypeScript with strict mode
- Tailwind CSS v4 for all styling
- No external UI libraries (build with native React + Tailwind)

#### Performance Requirements
- Search filtering must feel instant (< 100ms) for 100+ customers using memoized filtering
- Virtualization not required initially but architecture should allow future addition
- Debounce search input to avoid excessive re-renders (300ms delay)
- Lazy load customer data if fetching from API

#### Design Constraints
- Responsive breakpoints:
  - Mobile: 320px+ (1 column, cards full width)
  - Tablet: 768px+ (2 columns, grid layout)
  - Desktop: 1024px+ (3 columns, grid layout)
- Component height should be contained (max-height with scroll) to avoid pushing other dashboard content off-screen
- Health score colors must match dashboard standard:
  - Red (#ef4444): 0-30 critical
  - Yellow (#eab308): 31-70 warning
  - Green (#22c55e): 71-100 healthy
- Minimum touch target size of 44x44px for mobile selection

#### File Structure and Naming
- Component file: `/components/CustomerSelector.tsx`
- Export main component as default export
- Export TypeScript interfaces: `CustomerSelectorProps`, `CustomerCardData` (if needed)
- Collocate with `/components/CustomerCard.tsx` if that component exists

#### Props Interface and TypeScript Definitions
```typescript
interface CustomerSelectorProps {
  customers: Customer[];              // Array of customer objects
  selectedCustomerId?: string;        // Controlled: currently selected customer ID
  onCustomerSelect: (customer: Customer) => void;  // Selection callback
  loading?: boolean;                  // Optional loading state
  className?: string;                 // Optional additional Tailwind classes
}
```

#### Security Considerations
- Sanitize search input to prevent XSS (React handles by default, but validate if using dangerouslySetInnerHTML)
- Customer data may contain PII (email, company) - ensure component is only rendered in authenticated contexts
- No sensitive data should be logged to console

### Acceptance Criteria
- [x] Component renders list of customers with name, company, and color-coded health score
- [x] Search input filters customers by name or company in real-time (case-insensitive)
- [x] Clicking a customer card selects it and triggers `onCustomerSelect` callback
- [x] Selected customer is visually distinguished with border/background highlight
- [x] Empty state displays when no customers match search query
- [x] Loading state displays when `loading` prop is true
- [x] Component is responsive across mobile (1 col), tablet (2 col), and desktop (3 col) layouts
- [x] Keyboard navigation works (Tab to navigate, Enter to select)
- [x] Search input can be cleared with clear button (X icon)
- [x] Component maintains selection state when search filter changes (if selected customer still matches)
- [x] TypeScript interfaces are properly exported and documented
- [x] Component uses only Tailwind CSS (no custom CSS files)
- [x] Proper ARIA labels for accessibility (search input, customer cards)
