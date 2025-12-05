---
description: Implement a component from its specification file
argument-hint: <spec-file-path>
allowed-tools: Read, Write, Edit, Glob, Grep, TodoWrite, Bash(npm run type-check:*)
model: claude-sonnet-4-5-20250929
---

Implement a component from its specification file.

**Specification Path:** $ARGUMENTS

Follow this implementation workflow:

## Step 1: Read and Parse Specification

- Read the specification file from the provided path (e.g., `specs/health-indicator-spec.md`)
- Extract key information:
  - Component name from the spec title
  - Context and purpose
  - All requirements (functional, UI/UX, data, integration)
  - Technical constraints and stack requirements
  - TypeScript interfaces and type definitions
  - Acceptance criteria checklist
- If the spec file doesn't exist, inform the user and suggest using `/spec` to generate it first

## Step 2: Plan Implementation

Use the TodoWrite tool to create a task list with:
- Component file creation at `components/[ComponentName].tsx`
- Implementation of core functionality
- TypeScript interface definitions
- Styling with Tailwind CSS
- Accessibility features (ARIA labels, keyboard navigation)
- Edge case handling
- Verification against acceptance criteria
- Iterative refinement if needed

## Step 3: Generate Component

Create the component file at `components/[ComponentName].tsx`:
- Add `'use client'` directive if the component has interactivity or uses React hooks
- Import necessary dependencies (React, types from `@/data/mock-customers`, etc.)
- Define and export TypeScript interfaces as specified
- Implement component logic following requirements
- Apply Tailwind CSS classes as specified in constraints
- Add accessibility features (ARIA labels, semantic HTML)
- Include JSDoc comments for complex logic
- Handle edge cases (undefined values, invalid inputs, empty states)
- Export component and all required interfaces/types

**Key Implementation Guidelines:**
- Follow Next.js 15 + React 19 patterns
- Use TypeScript strict mode
- Apply Tailwind CSS v4 (no custom CSS files)
- Use `@/*` path alias for imports
- Follow responsive design breakpoints: 320px (mobile), 768px (tablet), 1024px (desktop)
- Implement health score color coding: Red (0-30), Yellow (31-70), Green (71-100)
- Keep components pure and functional where possible
- No over-engineering - implement exactly what's specified

## Step 4: Verify Against Acceptance Criteria

After implementation, systematically verify each acceptance criterion from the spec:
- Create a checklist of all acceptance criteria
- Test each criterion by reviewing the code
- For visual/rendering criteria, explain how the implementation satisfies them
- For TypeScript criteria, verify type definitions are correct
- For edge cases, verify handling is implemented
- For responsive design, verify Tailwind classes support breakpoints
- For accessibility, verify ARIA attributes and semantic HTML

**Verification Methods:**
- Code review against requirements
- TypeScript compilation check using `npm run type-check`
- Review Tailwind classes for responsive design patterns
- Check exported interfaces match spec definitions
- Verify edge case handling in code logic

## Step 5: Iterative Refinement

If any acceptance criteria are not met:
- Identify specific gaps between implementation and spec
- Use the Edit tool to make targeted improvements
- Re-verify the updated implementation
- Repeat until all criteria are satisfied or explain any intentional deviations

Mark the todo as completed when verification passes.

## Step 6: Provide Implementation Summary

After successful implementation, provide:
- Component file location
- List of implemented features
- All acceptance criteria status (pass/fail)
- Any deviations from spec with explanations
- Suggested next steps (integration, testing, refinement)
- Example usage code showing how to import and use the component

## Important Notes

- **DO NOT** run the dev server or browser tests during implementation
- **DO** use `npm run type-check` to verify TypeScript compilation
- **DO** reference existing components in the codebase for patterns
- **DO** use mock data from `@/data/mock-customers` for examples
- **DO** follow the workshop's spec-driven development methodology
- **DO** verify thoroughly before marking as complete
- If the spec is ambiguous or incomplete, ask the user for clarification before implementing
