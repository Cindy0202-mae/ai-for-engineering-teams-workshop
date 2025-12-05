---
description: Generate a component specification from requirements using the workshop template
argument-hint: <component-name>
allowed-tools: Read, Write, Glob, Grep
model: claude-sonnet-4-5-20250929
---

Generate a comprehensive specification for the component: $ARGUMENTS

Follow these steps:

1. **Check for Requirements File**
   - Look for `requirements/$ARGUMENTS.md` or `requirements/$ARGUMENTS-*.md`
   - If not found, proceed with general component knowledge

2. **Use Template Structure**
   - Follow the structure from `templates/spec-template.md`
   - Include all sections: Context, Requirements, Constraints, Acceptance Criteria

3. **Generate Comprehensive Spec**
   - **Context Section:**
     - Component purpose and role in Customer Intelligence Dashboard
     - How it integrates with existing components
     - Target users and usage scenarios

   - **Requirements Section:**
     - Functional requirements (core capabilities)
     - UI/UX requirements (layout, interactions, visual design)
     - Data requirements (props, state, data sources from `@/data/mock-customers`)
     - Integration requirements (parent/child components, event handlers)

   - **Constraints Section:**
     - Tech stack: Next.js 15, React 19, TypeScript, Tailwind CSS
     - Must be client component with `'use client'` directive if interactive
     - TypeScript interfaces must be exported
     - Responsive design: mobile (320px+), tablet (768px+), desktop (1024px+)
     - File location: `components/$ARGUMENTS.tsx`
     - Performance requirements
     - Accessibility (ARIA labels, keyboard navigation)
     - Health score color coding: Red (0-30), Yellow (31-70), Green (71-100)

   - **Acceptance Criteria Section:**
     - Specific, testable checkboxes
     - Visual rendering verification
     - Interaction behavior validation
     - Edge cases (empty data, missing fields, long text)
     - TypeScript compilation without errors
     - Responsive design validation

4. **Save Specification**
   - Save to `specs/$ARGUMENTS-spec.md`
   - Use kebab-case for filename (convert $ARGUMENTS to kebab-case if needed)

5. **Provide Summary**
   - Confirm spec location
   - List key features specified
   - Suggest next steps (implement, review, refine)

**Important Guidelines:**
- Reference existing patterns from implemented components
- Use mock data examples from `src/data/mock-customers.ts`
- Ensure spec is implementation-ready (developer should need no additional context)
- Include TypeScript interface definitions in the spec
- Specify exact Tailwind classes for consistent design system
