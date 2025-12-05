# Spec: Market Intelligence Widget

## Feature: Market Intelligence Widget

### Context
- **Purpose:** Provide real-time market sentiment analysis and news headlines for customer companies on the Customer Intelligence Dashboard
- **Role in Application:** Dashboard widget that complements existing customer health metrics by surfacing external market intelligence
- **System Integration:** Integrates with the main Dashboard component, consuming company names from selected customer data and displaying market analysis alongside customer health scores
- **Users:** Customer success managers and account executives monitoring customer companies' market presence and sentiment
- **Usage Patterns:** Users select a customer from the dashboard, which triggers market intelligence data retrieval for that customer's company; data refreshes when customer selection changes

### Requirements

#### Functional Requirements

**API Layer:**
- Create Next.js 15 App Router API route at `/api/market-intelligence/[company]` using Route Handler pattern
- Accept company name as route parameter with validation and sanitization
- Return JSON response with consistent format:
  ```typescript
  {
    company: string;
    sentiment: 'positive' | 'neutral' | 'negative';
    sentimentScore: number;        // 0-100
    articleCount: number;
    headlines: Array<{
      title: string;
      source: string;
      publishedAt: string;          // ISO 8601 format
      url?: string;
    }>;
    lastUpdated: string;             // ISO 8601 format
    cached: boolean;
  }
  ```
- Implement realistic API delay simulation (500-1500ms) for authentic user experience
- Handle errors gracefully with appropriate HTTP status codes (400, 404, 500)
- Follow same patterns as existing customer management API routes (when created)

**Service Layer / Data Layer:**
- Create pure functions in `/src/data/mock-market-intelligence.ts` following established data layer patterns
- Implement `generateMockMarketData(company: string)` for company-specific headlines and sentiment
- Implement `calculateMockSentiment(headlines)` for sentiment analysis returning `positive | neutral | negative` with confidence score
- Create caching mechanism with 10-minute TTL for mock data consistency:
  ```typescript
  interface CacheEntry {
    data: MarketIntelligenceData;
    timestamp: number;
    expiresAt: number;
  }
  ```
- Centralized error handling with custom `MarketIntelligenceError` class extending Error:
  ```typescript
  class MarketIntelligenceError extends Error {
    constructor(
      message: string,
      public statusCode: number,
      public company?: string
    ) {
      super(message);
      this.name = 'MarketIntelligenceError';
    }
  }
  ```
- Pure function implementations for testability - no side effects

**UI Component:**
- Build `MarketIntelligenceWidget` React 19 client component in `/components/MarketIntelligenceWidget.tsx`
- Component interface:
  ```typescript
  export interface MarketIntelligenceWidgetProps {
    company: string;
    className?: string;
  }
  ```
- Display market sentiment with color-coded visual indicators:
  - **Positive:** Green background (`bg-green-500`) with upward trend icon
  - **Neutral:** Yellow background (`bg-yellow-500`) with horizontal trend icon
  - **Negative:** Red background (`bg-red-500`) with downward trend icon
- Show article count with icon and last updated timestamp (relative time: "2 minutes ago")
- Display top 3 headlines with:
  - Headline title (truncated with ellipsis if > 80 characters)
  - Source name
  - Publication date (relative: "2h ago", "1d ago")
- Loading state with spinner matching existing widget patterns
- Error state with retry button and user-friendly message
- Empty state when no data available ("No market intelligence data available for {company}")

**Dashboard Integration:**
- Integrate into main Dashboard component (`src/app/page.tsx`) alongside existing widgets
- Accept company name prop from selected customer data
- Follow same prop passing and state management patterns as other widgets
- Maintain responsive grid layout:
  - Mobile (320px+): Full-width single column
  - Tablet (768px+): 2-column grid
  - Desktop (1024px+): 3-column grid with consistent card sizing
- Widget should have same card styling (shadow, border, padding) as other dashboard components

#### User Interface Requirements

**Input/Interaction:**
- Widget automatically loads when company prop is provided
- Manual refresh button in header for forcing data reload
- Clickable headlines that open source URL in new tab (when URL provided)
- Hover states on interactive elements with appropriate cursor changes

**Visual Design:**
- Card-based layout with white background, border, and shadow
- Header section with:
  - Widget title ("Market Intelligence")
  - Company name badge
  - Refresh button (icon only, right-aligned)
- Sentiment indicator section with:
  - Large sentiment badge (positive/neutral/negative)
  - Sentiment score percentage
  - Trend icon aligned with sentiment
- Metrics section showing:
  - Article count with newspaper icon
  - Last updated timestamp with clock icon
- Headlines section:
  - Ordered list of top 3 headlines
  - Each headline as a card with title, source, and date
  - Subtle hover effect on headlines
- Loading overlay with centered spinner and "Loading market data..." message
- Error state with error icon, message, and retry button

**Responsive Behavior:**
- Mobile: Stacked layout, full-width elements, minimum font size 14px
- Tablet: Side-by-side metrics, headlines remain stacked
- Desktop: Optimized spacing, headlines in compact list format

**Accessibility:**
- ARIA labels for sentiment indicators (`aria-label="Market sentiment: positive"`)
- Semantic HTML (`<article>`, `<header>`, `<section>`, `<ul>`)
- Color contrast ratio ≥ 4.5:1 for WCAG AA compliance
- Focus indicators on interactive elements
- Screen reader friendly relative timestamps

#### Data Requirements

**Market Intelligence Data Interface:**
```typescript
export interface MarketIntelligenceData {
  company: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  sentimentScore: number;          // 0-100
  articleCount: number;
  headlines: MarketHeadline[];
  lastUpdated: string;             // ISO 8601 timestamp
  cached: boolean;
}

export interface MarketHeadline {
  id: string;
  title: string;
  source: string;
  publishedAt: string;             // ISO 8601 timestamp
  url?: string;
}
```

**Mock Data Generation:**
- Generate 5-15 realistic headlines per company using keyword-based templates
- Sentiment calculation based on headline keyword analysis:
  - Positive keywords: "growth", "success", "innovation", "expansion", "partnership"
  - Negative keywords: "decline", "lawsuit", "loss", "controversy", "layoff"
  - Neutral: absence of strong positive/negative keywords
- Publication timestamps within last 30 days (random distribution)
- Sources: Mix of "TechCrunch", "Bloomberg", "Reuters", "Wall Street Journal", "Forbes"
- Sentiment score calculation: `(positiveCount - negativeCount) / totalCount * 50 + 50`

**Data Validation:**
- Company name: Required, max 100 characters, alphanumeric + spaces/hyphens only
- Sanitization: Trim whitespace, remove special characters except spaces/hyphens
- Empty company name returns 400 error

#### Integration Requirements

**API Integration:**
- Client-side data fetching using React hooks (useState, useEffect)
- Fetch pattern:
  ```typescript
  useEffect(() => {
    async function fetchMarketData() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/market-intelligence/${encodeURIComponent(company)}`);
        if (!response.ok) throw new Error('Failed to fetch market data');
        const data = await response.json();
        setMarketData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (company) fetchMarketData();
  }, [company]);
  ```
- Debounce company prop changes (500ms) to prevent excessive API calls
- Cancel in-flight requests on component unmount or company change

**Dashboard Integration:**
- Import widget into main Dashboard: `import MarketIntelligenceWidget from '@/components/MarketIntelligenceWidget'`
- Pass selected customer's company name as prop
- Handle loading and error states at widget level (not dashboard level)
- Widget should gracefully handle missing or undefined company prop

### Constraints

#### Technical Stack
- **Framework:** Next.js 15 with App Router (not Pages Router)
- **React:** Version 19 with client components (`'use client'` directive required at top of component file)
- **TypeScript:** Strict mode enabled, all interfaces and types must be explicitly defined
- **Styling:** Tailwind CSS v4 via PostCSS - no custom CSS files or CSS modules
- **Path Alias:** Use `@/*` for imports from `/src/*` directory
- **Font:** Geist Sans for UI text, Geist Mono for code/data (inherited from globals.css)

#### Performance Requirements
- **Component Render Time:** Initial render < 150ms (excluding API call)
- **API Response Time:** Simulated delay 500-1500ms (realistic mock API)
- **Cache Hit Rate:** 10-minute cache TTL should cover typical dashboard browsing sessions
- **Headline Rendering:** Top 3 headlines render < 50ms with smooth list rendering
- **Loading Spinner:** Render at 60fps (< 16ms per frame)
- **Bundle Size:** Component + dependencies < 15KB (gzipped)

#### Design Constraints
- **Responsive Breakpoints:**
  - Mobile: 320px - 767px (single column, full width)
  - Tablet: 768px - 1023px (2-column grid)
  - Desktop: 1024px+ (3-column grid)
- **Component Dimensions:**
  - Minimum width: 280px (mobile)
  - Maximum width: None (fills grid cell)
  - Minimum height: 400px (to accommodate content)
- **Color Palette (Sentiment):**
  - Positive: `bg-green-500`, `text-green-900`, `border-green-600`
  - Neutral: `bg-yellow-500`, `text-yellow-900`, `border-yellow-600`
  - Negative: `bg-red-500`, `text-red-900`, `border-red-600`
- **Spacing:**
  - Card padding: `p-6` (1.5rem)
  - Section gaps: `gap-4` (1rem)
  - Headline spacing: `space-y-3` (0.75rem)
- **Typography:**
  - Widget title: `text-xl font-semibold`
  - Company badge: `text-sm font-medium`
  - Sentiment label: `text-lg font-bold`
  - Headlines: `text-base font-medium`
  - Metadata: `text-sm text-gray-600`

#### File Structure
```
src/
├── app/
│   ├── api/
│   │   └── market-intelligence/
│   │       └── [company]/
│   │           └── route.ts          # API Route Handler
│   └── page.tsx                       # Dashboard integration
├── data/
│   └── mock-market-intelligence.ts    # Mock data generation
components/
└── MarketIntelligenceWidget.tsx       # UI component
specs/
└── market-intelligence-widget-spec.md # This specification
```

#### Props Interface and TypeScript Definitions
```typescript
// Component Props (export from MarketIntelligenceWidget.tsx)
export interface MarketIntelligenceWidgetProps {
  company: string;
  className?: string;
}

// Data Interfaces (export from mock-market-intelligence.ts)
export interface MarketIntelligenceData {
  company: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  sentimentScore: number;          // 0-100
  articleCount: number;
  headlines: MarketHeadline[];
  lastUpdated: string;             // ISO 8601
  cached: boolean;
}

export interface MarketHeadline {
  id: string;
  title: string;
  source: string;
  publishedAt: string;             // ISO 8601
  url?: string;
}

// Cache Interface (internal to mock-market-intelligence.ts)
interface CacheEntry {
  data: MarketIntelligenceData;
  timestamp: number;
  expiresAt: number;
}

// Error Class (export from mock-market-intelligence.ts)
export class MarketIntelligenceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public company?: string
  ) {
    super(message);
    this.name = 'MarketIntelligenceError';
  }
}
```

#### Security Considerations
- **Input Validation:**
  - Validate company name parameter: max 100 characters, alphanumeric + spaces/hyphens
  - Sanitize input to prevent XSS: escape HTML entities, trim whitespace
  - Reject requests with invalid characters (return 400 Bad Request)
- **Data Sanitization:**
  - Escape headline titles and sources before rendering
  - Validate URLs before rendering clickable links (protocol whitelist: http, https)
  - Sanitize error messages: never expose internal error details to client
- **Rate Limiting (Future Consideration):**
  - Cache prevents excessive API calls (10-minute TTL)
  - Debounced component prop changes (500ms)
  - No rate limiting needed for mock API initially
- **Error Handling:**
  - Never expose stack traces or internal paths in error responses
  - Use generic error messages for client ("Failed to load market data")
  - Log detailed errors server-side for debugging
- **Mock Data Security:**
  - No external API calls = no API key exposure
  - Mock data generation prevents injection vulnerabilities
  - No sensitive data in mock headlines

### Acceptance Criteria

**API Layer:**
- [ ] API route created at `/src/app/api/market-intelligence/[company]/route.ts`
- [ ] Route accepts GET requests with company name parameter
- [ ] Route returns JSON response matching specified format
- [ ] Invalid company names return 400 status with error message
- [ ] Empty/missing company names return 400 status
- [ ] API simulates realistic delay (500-1500ms) on each request
- [ ] Error responses include appropriate HTTP status codes (400, 404, 500)
- [ ] Response includes `cached: true/false` indicator

**Data Layer:**
- [ ] Mock data functions created in `/src/data/mock-market-intelligence.ts`
- [ ] `generateMockMarketData(company: string)` generates 5-15 company-specific headlines
- [ ] `calculateMockSentiment(headlines)` returns sentiment classification and score (0-100)
- [ ] Sentiment score calculation: `(positiveCount - negativeCount) / totalCount * 50 + 50`
- [ ] Cache implemented with 10-minute TTL using timestamp comparison
- [ ] Cache returns existing data if not expired, generates fresh data if expired
- [ ] `MarketIntelligenceError` class extends Error with statusCode and company properties
- [ ] All functions are pure (no side effects, predictable outputs)
- [ ] Headlines include realistic sources (TechCrunch, Bloomberg, Reuters, WSJ, Forbes)
- [ ] Publication timestamps distributed within last 30 days

**UI Component:**
- [ ] Component file created at `/components/MarketIntelligenceWidget.tsx`
- [ ] Component exports `MarketIntelligenceWidgetProps` interface
- [ ] File starts with `'use client'` directive
- [ ] Imports use path alias: `import { MarketIntelligenceData } from '@/data/mock-market-intelligence'`
- [ ] Accepts `company` and optional `className` props
- [ ] Displays sentiment indicator with color coding (green/yellow/red)
- [ ] Shows sentiment score as percentage
- [ ] Displays article count with icon
- [ ] Shows last updated timestamp in relative format ("2 minutes ago")
- [ ] Renders top 3 headlines with title, source, and publication date
- [ ] Headlines truncated with ellipsis if > 80 characters
- [ ] Publication dates shown in relative format ("2h ago", "1d ago")
- [ ] Clickable headlines open URL in new tab (when URL provided)
- [ ] Loading state displays spinner with "Loading market data..." message
- [ ] Error state shows error icon, message, and retry button
- [ ] Empty state shows message when no company provided
- [ ] Refresh button in header triggers data reload
- [ ] Hover states on interactive elements (headlines, buttons)

**Styling & Responsiveness:**
- [ ] All styling uses Tailwind CSS utility classes (no custom CSS)
- [ ] Card layout with white background, border, and shadow
- [ ] Sentiment colors match specification (bg-green-500, bg-yellow-500, bg-red-500)
- [ ] Mobile (320px+): Full-width single column layout
- [ ] Tablet (768px+): Optimized two-column layout for metrics
- [ ] Desktop (1024px+): Compact layout with proper spacing
- [ ] Typography follows size specifications (text-xl, text-lg, text-base, text-sm)
- [ ] Consistent spacing using Tailwind scale (p-6, gap-4, space-y-3)
- [ ] Component minimum width 280px, minimum height 400px

**Accessibility:**
- [ ] Semantic HTML elements used (`<article>`, `<header>`, `<section>`, `<ul>`)
- [ ] ARIA labels on sentiment indicators
- [ ] Color contrast ratio ≥ 4.5:1 for all text
- [ ] Focus indicators visible on interactive elements
- [ ] Keyboard navigation supported (Tab, Enter on buttons/links)
- [ ] Screen reader compatible relative timestamps

**Dashboard Integration:**
- [ ] Widget integrated into `/src/app/page.tsx` Dashboard component
- [ ] Widget receives company name from selected customer
- [ ] Widget positioned in dashboard grid alongside other widgets
- [ ] Responsive grid maintains layout across breakpoints
- [ ] Widget handles missing/undefined company prop gracefully
- [ ] Loading and error states contained within widget (don't affect dashboard)

**Data Fetching:**
- [ ] useEffect hook fetches data when company prop changes
- [ ] useState manages loading, error, and data states
- [ ] Fetch includes error handling with try/catch
- [ ] Company name URL-encoded before API call
- [ ] In-flight requests canceled on component unmount
- [ ] 500ms debounce on company prop changes prevents excessive calls

**Edge Cases:**
- [ ] Empty company name shows empty state (no API call)
- [ ] Invalid company name shows error with retry option
- [ ] Network errors display user-friendly error message with retry
- [ ] Cached data indicator shows "Last updated" timestamp
- [ ] Cache expiration triggers fresh data generation on next request
- [ ] Component handles rapid company prop changes without race conditions
- [ ] Missing headline URLs render non-clickable text
- [ ] Headlines with very long titles truncate properly with ellipsis
- [ ] Zero article count displays "No articles found" message

**Performance:**
- [ ] Component initial render < 150ms (excluding API call)
- [ ] API response time simulated between 500-1500ms
- [ ] Cache reduces redundant data generation (10-minute TTL)
- [ ] Headline list renders smoothly without jank
- [ ] Loading spinner animates at 60fps
- [ ] No memory leaks on component unmount

**Type Safety:**
- [ ] All interfaces exported from respective files
- [ ] No TypeScript errors when running `npm run type-check`
- [ ] Props interface strictly typed (no `any` types)
- [ ] API response typed with MarketIntelligenceData interface
- [ ] Error handling includes proper type guards

**Security:**
- [ ] Company name input validated and sanitized
- [ ] HTML entities escaped in rendered headlines
- [ ] URL protocol validated before rendering links
- [ ] Error messages sanitized (no internal details exposed)
- [ ] No XSS vulnerabilities in dynamic content rendering
- [ ] No console.log statements with sensitive data in production code
