'use client';

import React from 'react';

// Type definitions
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

/**
 * Determines the health level based on score value
 * @param score - Health score (0-100)
 * @returns 'critical' (0-30), 'warning' (31-70), or 'healthy' (71-100)
 */
export function getHealthLevel(score: number): HealthLevel {
  // Handle invalid inputs
  if (typeof score !== 'number' || isNaN(score)) {
    return 'warning'; // neutral state for invalid inputs
  }

  // Clamp score to valid range
  const clampedScore = Math.max(0, Math.min(100, score));

  if (clampedScore <= 30) return 'critical';
  if (clampedScore <= 70) return 'warning';
  return 'healthy';
}

/**
 * Gets the appropriate Tailwind color classes for a health score
 * @param score - Health score (0-100)
 * @returns Tailwind CSS classes for background and text color
 */
export function getHealthColor(score: number): string {
  const level = getHealthLevel(score);

  switch (level) {
    case 'critical':
      return 'bg-red-500 text-white';
    case 'warning':
      return 'bg-yellow-500 text-black';
    case 'healthy':
      return 'bg-green-500 text-white';
    default:
      return 'bg-gray-300 text-black';
  }
}

/**
 * Gets the human-readable health level label
 */
function getHealthLevelLabel(level: HealthLevel): string {
  switch (level) {
    case 'critical':
      return 'Critical';
    case 'warning':
      return 'Warning';
    case 'healthy':
      return 'Healthy';
  }
}

/**
 * HealthIndicator Component
 * Displays health score values (0-100) with color-coded visual indicators
 */
export function HealthIndicator({
  score,
  variant = 'badge',
  size = 'md',
  label,
  showScore = true,
  className = '',
  ariaLabel,
}: HealthIndicatorProps): React.JSX.Element {
  // Validate and normalize score
  const isValidScore = typeof score === 'number' && !isNaN(score);
  const normalizedScore = isValidScore ? Math.max(0, Math.min(100, score)) : 0;
  const healthLevel = getHealthLevel(normalizedScore);
  const colorClasses = getHealthColor(normalizedScore);

  // Generate default ARIA label
  const defaultAriaLabel = `Health score: ${normalizedScore} - ${getHealthLevelLabel(healthLevel)}`;
  const finalAriaLabel = ariaLabel || defaultAriaLabel;

  // Badge variant
  if (variant === 'badge') {
    // Size-specific classes
    const sizeClasses = {
      sm: 'px-3 py-1 text-xs',
      md: 'px-4 py-1.5 text-sm',
      lg: 'px-5 py-2 text-base',
    }[size];

    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {label && (
          <span className="font-medium text-gray-700">{label}</span>
        )}
        <span
          className={`inline-flex items-center justify-center rounded-full font-semibold ${colorClasses} ${sizeClasses}`}
          role="status"
          aria-label={finalAriaLabel}
        >
          {showScore ? normalizedScore : ''}
        </span>
      </div>
    );
  }

  // Bar variant
  if (variant === 'bar') {
    // Size-specific classes
    const heightClasses = {
      sm: 'h-2',
      md: 'h-3',
      lg: 'h-4',
    }[size];

    const textSizeClasses = {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
    }[size];

    // Calculate percentage width
    const percentage = normalizedScore;

    return (
      <div className={`flex flex-col gap-1 ${className}`}>
        {(label || showScore) && (
          <div className="flex items-center justify-between">
            {label && (
              <span className={`font-medium text-gray-700 ${textSizeClasses}`}>
                {label}
              </span>
            )}
            {showScore && (
              <span className={`font-semibold text-gray-900 ${textSizeClasses}`}>
                {normalizedScore}
              </span>
            )}
          </div>
        )}
        <div
          className={`w-full bg-gray-200 rounded-full overflow-hidden ${heightClasses}`}
          role="progressbar"
          aria-valuenow={normalizedScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={finalAriaLabel}
        >
          <div
            className={`${colorClasses} ${heightClasses} rounded-full transition-all duration-300 ease-in-out`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }

  // Fallback (should never reach here due to TypeScript)
  return <div />;
}
