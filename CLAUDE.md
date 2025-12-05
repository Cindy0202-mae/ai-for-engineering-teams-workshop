# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **workshop repository** teaching spec-driven development with AI agents. Students build a Customer Intelligence Dashboard progressively through 8 exercises. The application is intentionally incomplete at the start - components are implemented during workshop exercises.

## Common Commands

**Development:**
```bash
npm install          # Install dependencies
npm run dev          # Start Next.js dev server (localhost:3000)
npm run build        # Production build
npm start            # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking without emit
```

**Git Workflow:**
Workshop encourages incremental commits after completing exercises (specs, then implementations).

## Architecture

**Stack:**
- Next.js 15 with **App Router** (not Pages Router)
- React 19 with client components (`'use client'` directive required)
- TypeScript strict mode
- Tailwind CSS v4 with PostCSS

**Path Alias:**
`@/*` maps to `./src/*` for imports

**Project Structure:**
```
src/
├── app/              # Next.js App Router (page.tsx, layout.tsx, globals.css)
└── data/             # Mock data layer (mock-customers.ts, mock-market-intelligence.ts)
components/           # React components (created during exercises)
specs/                # AI-generated specifications (save here)
templates/            # Spec template (spec-template.md)
requirements/         # Feature requirement documents
exercises/            # 8 progressive workshop exercises
```

## Spec-Driven Development Workflow

**This is the core methodology taught in the workshop:**

1. Start with requirements from `/requirements/`
2. Use `/templates/spec-template.md` as the template
3. Generate specifications following this structure:
   - **Context:** Purpose, role in application, who uses it
   - **Requirements:** Functional, UI, data, integration requirements
   - **Constraints:** Tech stack (Next.js 15, React 19, TypeScript, Tailwind), performance, design, file structure, security
   - **Acceptance Criteria:** Testable checkboxes for success criteria
4. Save generated specs to `/specs/` directory
5. Implement from the spec
6. Verify against acceptance criteria

**Example spec naming:** `button-spec.md`, `customer-card-spec.md`, `customer-selector-spec.md`

## Data Model

**Customer Interface (from `src/data/mock-customers.ts`):**
```typescript
interface Customer {
  id: string;
  name: string;
  company: string;
  healthScore: number;        // 0-100
  email?: string;
  subscriptionTier?: 'basic' | 'premium' | 'enterprise';
  domains?: string[];         // Customer websites
  createdAt?: string;
  updatedAt?: string;
}
```

**Health Score Color Coding (design pattern used throughout):**
- Red: 0-30 (critical)
- Yellow: 31-70 (warning)
- Green: 71-100 (healthy)

**Mock Data:**
- 8 sample customers with varying health scores
- Market intelligence generators in `mock-market-intelligence.ts`
- No external API dependencies initially (mock-first approach)

## Component Patterns

**When implementing components:**
- Place in `/components/` directory
- Use TypeScript interfaces for props (export them)
- Apply Tailwind CSS (no custom CSS files)
- Client components need `'use client'` directive
- Follow responsive design: mobile (320px+), tablet (768px+), desktop (1024px+)
- Export prop interfaces (e.g., `ButtonProps`, `CustomerCardProps`)

**Common prop patterns:**
- `variant` props for visual variants
- `loading` states with spinners
- `onClick` handlers for interactions
- ARIA labels for accessibility

## Key Files

- `src/app/page.tsx` - Main dashboard page with progress tracking and component showcase areas
- `src/data/mock-customers.ts` - Customer data and interface definitions
- `templates/spec-template.md` - Standard template for all specifications
- `tsconfig.json` - Contains path alias configuration (`@/*`)

## TypeScript Configuration

- ES2017 target
- Strict mode enabled
- Next.js plugin integrated
- Path alias: `@/*` → `./src/*`
- No emit mode for type checking

## Styling Approach

- Tailwind CSS v4 with `@tailwindcss/postcss`
- CSS variables for theming in `src/app/globals.css`
- Geist Sans and Geist Mono fonts
- Light/dark mode support via CSS variables

## Workshop Context

The codebase teaches 8 progressive exercises:
1. Effective Prompting Techniques
2. Thinking in Specs (first CustomerCard spec)
3. Expanding Dashboard Specs (multiple components)
4. Advanced Spec Integration
5. Implementing from Specs
6. Building Custom Slash Commands
7. Introduction to Subagents
8. Advanced Subagent Orchestration

**When assisting with this codebase:**
- Prioritize spec creation before implementation
- Follow the template structure in `templates/spec-template.md`
- Save specs to `/specs/` directory
- Reference mock data from `src/data/` for realistic examples
- Components should be built progressively (workshop is incomplete by design)
