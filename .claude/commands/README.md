# Custom Slash Commands for Workshop

This directory contains custom slash commands for the AI for Engineering Teams Workshop.

## Available Commands

### `/spec [ComponentName]`
Generate a comprehensive specification for a component.

**Usage:**
```
/spec HealthIndicator
/spec CustomerCard
/spec MarketIntelligenceWidget
```

**What it does:**
- Checks for existing requirements in `requirements/` directory
- Follows the template structure from `templates/spec-template.md`
- Generates comprehensive spec with Context, Requirements, Constraints, and Acceptance Criteria
- Saves to `specs/[component-name]-spec.md`
- References mock data and existing patterns

---

### `/implement [spec-file-path]`
Implement a component from its specification file.

**Usage:**
```
/implement specs/health-indicator-spec.md
/implement specs/customer-card-spec.md
```

**What it does:**
- Reads the specification file
- Creates a todo list for implementation steps
- Generates component at `components/[ComponentName].tsx`
- Implements all requirements from spec
- Verifies against acceptance criteria
- Iteratively refines until criteria are met
- Provides implementation summary with example usage

**Key Features:**
- TypeScript strict mode compliance
- Tailwind CSS styling (no custom CSS)
- Accessibility features (ARIA labels)
- Edge case handling
- Responsive design (320px, 768px, 1024px)
- Mock data integration

---

### `/verify [component-file-path]`
Verify a component implementation against requirements and best practices.

**Usage:**
```
/verify components/CustomerCard.tsx
/verify components/HealthIndicator.tsx
```

**What it does:**
- **TypeScript Checking:** Runs `npm run type-check` and reviews type definitions
- **Code Quality:** Reviews client directive, imports, props validation, edge cases
- **Styling:** Verifies Tailwind CSS usage, responsive classes, health score colors
- **Mock Data Integration:** Tests component with various mock customer scenarios
- **Responsive Design:** Checks mobile (320px), tablet (768px), desktop (1024px) support
- **Accessibility:** Verifies semantic HTML, ARIA labels, keyboard navigation, contrast
- **Acceptance Criteria:** Checks against spec criteria if spec file exists
- **Summary Report:** Provides pass/fail summary with actionable feedback

---

## Workflow Example

Complete spec-driven development workflow:

```bash
# 1. Generate specification
/spec HealthIndicator

# 2. Review the spec in specs/health-indicator-spec.md
# (make any manual adjustments if needed)

# 3. Implement from the spec
/implement specs/health-indicator-spec.md

# 4. Verify the implementation
/verify components/HealthIndicator.tsx

# 5. If verification fails, fix issues and re-verify
/verify components/HealthIndicator.tsx
```

---

## Command Design Philosophy

These commands follow the workshop's **spec-driven development** methodology:

1. **Spec First:** Always start with a comprehensive specification
2. **Implementation:** Generate code that exactly matches the spec
3. **Verification:** Systematically check against acceptance criteria
4. **Iteration:** Refine until all criteria are met

---

## Tips for Success

**When using `/spec`:**
- Check `requirements/` directory for existing requirement documents
- Review generated spec before implementing
- Add domain-specific requirements manually if needed

**When using `/implement`:**
- Ensure spec is complete and unambiguous
- Review the todo list to understand implementation steps
- Check the implementation summary for completeness

**When using `/verify`:**
- Run after completing implementation
- Address critical issues first
- Re-verify after making fixes
- Use verification report to track quality metrics

---

## Technical Details

**Project Stack:**
- Next.js 15 with App Router
- React 19
- TypeScript (strict mode)
- Tailwind CSS v4

**Health Score Color Coding:**
- Red (0-30): Critical/poor health
- Yellow (31-70): Moderate health
- Green (71-100): Good/healthy

**Responsive Breakpoints:**
- Mobile: 320px+
- Tablet: 768px+
- Desktop: 1024px+

**Path Alias:**
- `@/*` maps to `./src/*`
