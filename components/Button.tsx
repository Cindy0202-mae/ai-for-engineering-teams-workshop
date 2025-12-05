'use client'

import React from 'react'

/**
 * Button component props interface
 */
export interface ButtonProps {
  /** Button text content */
  label: string
  /** Click event handler */
  onClick: () => void
  /** Visual variant for different use cases */
  variant: 'primary' | 'secondary' | 'danger'
  /** Loading state - displays spinner and disables button */
  loading?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Optional ARIA label override for accessibility */
  ariaLabel?: string
}

/**
 * Button component for the Customer Intelligence Dashboard
 *
 * Provides three visual variants for different action types:
 * - Primary: High-emphasis actions (save, submit)
 * - Secondary: Medium-emphasis actions (cancel, back)
 * - Danger: Destructive actions (delete, remove)
 *
 * Features loading state with spinner and comprehensive accessibility support.
 */
export default function Button({
  label,
  onClick,
  variant,
  loading = false,
  disabled = false,
  ariaLabel,
}: ButtonProps) {
  const isDisabled = disabled || loading

  // Base styles - common to all variants
  const baseStyles = 'max-w-[200px] min-h-[44px] px-4 py-2 rounded-md font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

  // Variant-specific styles
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500 border border-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  }

  const buttonClasses = `${baseStyles} ${variantStyles[variant]}`

  const handleClick = () => {
    if (!isDisabled) {
      onClick()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    // Ensure Enter and Space keys trigger onClick
    if ((e.key === 'Enter' || e.key === ' ') && !isDisabled) {
      e.preventDefault()
      onClick()
    }
  }

  return (
    <button
      type="button"
      className={buttonClasses}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={isDisabled}
      aria-label={ariaLabel || label}
      aria-busy={loading}
      aria-disabled={isDisabled}
    >
      <span className="flex items-center justify-center gap-2">
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        <span>{label}</span>
      </span>
    </button>
  )
}
