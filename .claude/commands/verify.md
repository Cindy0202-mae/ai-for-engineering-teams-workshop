---
description: Verify a component implementation against requirements and best practices
argument-hint: <component-file-path>
allowed-tools: Read, Glob, Grep, Bash(npm run type-check:*)
model: claude-sonnet-4-5-20250929
---

Verify a component implementation against its requirements and best practices.

**Component Path:** $ARGUMENTS

Run comprehensive verification checks on the component:

## Step 1: Locate Component and Spec

- Read the component file from the provided path (e.g., `components/CustomerCard.tsx`)
- Infer the spec file path from component name (e.g., `CustomerCard.tsx` → `specs/customer-card-spec.md`)
- If spec file exists, load acceptance criteria; otherwise, perform general verification
- If component doesn't exist, inform the user and exit

## Step 2: TypeScript Type Checking

Verify TypeScript correctness:
- Run `npm run type-check` to check for compilation errors
- Review component for proper type definitions:
  - Props interface is defined and exported
  - All props are properly typed
  - No `any` types used (unless explicitly required)
  - Return type is JSX.Element or similar
  - Imported types are correct (e.g., Customer from `@/data/mock-customers`)
- Check for missing exports (component, props interface, utility functions)
- Verify strict mode compliance (no implicit any, proper null checks)

**Report Format:**
```
✓ TypeScript Compilation: PASS / FAIL
  - Errors: [list any compilation errors]
  - Missing exports: [list any missing exports]
  - Type issues: [list any type safety issues]
```

## Step 3: Code Quality Review

Review component implementation quality:
- **Client Component Directive:** Verify `'use client'` is present if component uses hooks or interactivity
- **Imports:** Check all imports are valid and use `@/*` path alias where appropriate
- **Props Validation:** Verify props are validated/defaulted for optional values
- **Edge Case Handling:** Check for undefined/null/empty state handling
- **Error Boundaries:** Verify graceful error handling for invalid inputs
- **Performance:** Look for unnecessary re-renders, missing memoization for expensive operations

**Report Format:**
```
✓ Client Directive: PRESENT / MISSING / NOT NEEDED
✓ Import Paths: CORRECT / ISSUES FOUND
✓ Props Validation: ADEQUATE / NEEDS IMPROVEMENT
✓ Edge Cases: HANDLED / INCOMPLETE
```

## Step 4: Styling Verification

Verify Tailwind CSS implementation:
- **Tailwind Classes:** Confirm only Tailwind classes used (no custom CSS files)
- **Responsive Design:** Check for responsive breakpoints (sm:, md:, lg:) where needed
- **Color Coding:** Verify health score colors match spec:
  - Red (bg-red-500): scores 0-30
  - Yellow (bg-yellow-500): scores 31-70
  - Green (bg-green-500): scores 71-100
- **Design System:** Check consistency with spacing scale, typography, and component patterns
- **Accessibility:** Verify color contrast ratios (4.5:1 minimum for WCAG AA)

**Report Format:**
```
✓ Tailwind CSS Only: YES / CUSTOM CSS FOUND
✓ Responsive Classes: PRESENT / MISSING
✓ Health Score Colors: CORRECT / INCORRECT
✓ Design Consistency: GOOD / NEEDS IMPROVEMENT
```

## Step 5: Mock Data Integration Test

Verify component works with mock data:
- Read mock customers data from `src/data/mock-customers.ts`
- Simulate rendering component with different mock customer scenarios:
  - Customer with high health score (85+) - should show green
  - Customer with medium health score (31-70) - should show yellow
  - Customer with low health score (0-30) - should show red
  - Customer with missing optional fields (no domains, no email)
  - Customer at boundary values (30, 31, 70, 71)
- Verify component handles all scenarios without errors
- Check that all required data fields are consumed correctly

**Report Format:**
```
✓ Mock Data Integration: PASS / FAIL
  - High score rendering: [evaluation]
  - Medium score rendering: [evaluation]
  - Low score rendering: [evaluation]
  - Missing fields: [evaluation]
  - Boundary cases: [evaluation]
```

## Step 6: Responsive Design Check

Verify responsive behavior at different breakpoints:
- **Mobile (320px+):** Check for:
  - No horizontal scroll
  - Readable text sizes
  - Adequate touch targets (44x44px minimum)
  - Stacked/vertical layouts where appropriate
- **Tablet (768px+):** Check for:
  - Optimized card/component widths
  - Proper use of available space
  - Balanced layouts
- **Desktop (1024px+):** Check for:
  - Full feature display
  - Maximum width constraints to prevent oversized components
  - Proper horizontal layouts

Review Tailwind responsive classes (sm:, md:, lg:) in the component code.

**Report Format:**
```
✓ Mobile (320px+): OPTIMIZED / NEEDS WORK
✓ Tablet (768px+): OPTIMIZED / NEEDS WORK
✓ Desktop (1024px+): OPTIMIZED / NEEDS WORK
  - Issues: [list any responsive design issues]
```

## Step 7: Accessibility Verification

Check accessibility features:
- **Semantic HTML:** Verify appropriate HTML elements used
- **ARIA Labels:** Check for aria-label, aria-labelledby where needed
- **ARIA States:** Verify aria-busy, aria-disabled for dynamic states
- **Keyboard Navigation:** Verify focusable elements have visible focus indicators
- **Screen Reader Support:** Check that content is accessible to screen readers
- **Color Contrast:** Verify text has sufficient contrast (4.5:1 ratio)
- **Alternative Text:** Verify non-text content has text alternatives

**Report Format:**
```
✓ Semantic HTML: GOOD / NEEDS IMPROVEMENT
✓ ARIA Attributes: PRESENT / MISSING / INCOMPLETE
✓ Keyboard Support: ADEQUATE / NEEDS WORK
✓ Screen Reader Friendly: YES / NEEDS IMPROVEMENT
✓ Color Contrast: WCAG AA COMPLIANT / FAILS
```

## Step 8: Acceptance Criteria Verification

If spec file exists, verify against its acceptance criteria:
- Load acceptance criteria checklist from spec
- Systematically check each criterion
- Mark each as PASS, FAIL, or N/A (not applicable)
- Provide specific evidence or code references for each check
- Identify any failing criteria with specific improvement suggestions

**Report Format:**
```
Acceptance Criteria: X/Y PASSING

Visual Rendering:
  ✓ [criterion 1]: PASS
  ✗ [criterion 2]: FAIL - [specific issue]

Functional Behavior:
  ✓ [criterion 3]: PASS
  ...
```

## Step 9: Final Verification Summary

Provide comprehensive pass/fail summary:

```
============================================
VERIFICATION SUMMARY: [Component Name]
============================================

TypeScript:           ✓ PASS / ✗ FAIL
Code Quality:         ✓ PASS / ✗ FAIL
Styling:              ✓ PASS / ✗ FAIL
Mock Data:            ✓ PASS / ✗ FAIL
Responsive Design:    ✓ PASS / ✗ FAIL
Accessibility:        ✓ PASS / ✗ FAIL
Acceptance Criteria:  ✓ PASS / ✗ FAIL (X/Y passing)

Overall Status: PASS / FAIL

Critical Issues:
- [list critical issues that must be fixed]

Recommendations:
- [list improvement suggestions]

Next Steps:
- [suggest specific actions to address failures]
```

## Step 10: Provide Actionable Feedback

If verification fails:
- List specific code locations that need changes (file:line)
- Provide concrete improvement suggestions
- Offer to fix issues if user requests
- Prioritize critical issues over nice-to-haves

If verification passes:
- Congratulate and confirm component is ready
- Suggest integration steps or next components to build
- Recommend any optional enhancements

## Important Notes

- **DO** run `npm run type-check` to verify TypeScript compilation
- **DO** be thorough and systematic in verification
- **DO** provide specific, actionable feedback with code references
- **DO** differentiate between critical issues and improvements
- **DO NOT** run the dev server or browser-based tests
- **DO NOT** modify the component during verification (only report findings)
- If verification reveals significant issues, offer to help fix them
