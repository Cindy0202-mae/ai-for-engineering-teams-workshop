'use client';

import { Customer } from '@/data/mock-customers';

/**
 * Props interface for the CustomerCard component
 */
export interface CustomerCardProps {
  /** Customer object containing all customer information */
  customer: Customer;
  /** Optional click handler for card interaction */
  onClick?: (customer: Customer) => void;
  /** Optional CSS class name for additional styling */
  className?: string;
}

/**
 * Determines the appropriate color classes for a health score
 * Red (0-30): Critical health
 * Yellow (31-70): Warning/Moderate health
 * Green (71-100): Healthy
 */
const getHealthScoreColor = (score: number): string => {
  if (score >= 71) return 'text-green-600 bg-green-100';
  if (score >= 31) return 'text-yellow-600 bg-yellow-100';
  return 'text-red-600 bg-red-100';
};

/**
 * Sanitizes text content to prevent XSS attacks
 * Escapes HTML special characters
 */
const sanitizeText = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

/**
 * CustomerCard Component
 *
 * Displays customer information including name, company, email, health score, and domains.
 * Features color-coded health indicators and responsive design for mobile and desktop.
 *
 * @example
 * ```tsx
 * <CustomerCard
 *   customer={mockCustomers[0]}
 *   onClick={(customer) => console.log('Selected:', customer.name)}
 * />
 * ```
 */
export default function CustomerCard({
  customer,
  onClick,
  className = ''
}: CustomerCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(customer);
    }
  };

  const healthScoreColor = getHealthScoreColor(customer.healthScore);
  const domainCount = customer.domains?.length || 0;

  return (
    <div
      onClick={handleClick}
      className={`
        bg-white border border-gray-200 rounded-lg p-4
        min-h-[120px] max-w-[400px] w-full
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-lg hover:border-gray-300' : ''}
        ${className}
      `}
      role={onClick ? 'button' : 'article'}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-label={`Customer card for ${customer.name} at ${customer.company}`}
    >
      {/* Header: Name and Health Score */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h3
            className="text-lg font-semibold text-gray-900 truncate"
            dangerouslySetInnerHTML={{ __html: sanitizeText(customer.name) }}
          />
          <p
            className="text-sm font-medium text-gray-600 truncate"
            dangerouslySetInnerHTML={{ __html: sanitizeText(customer.company) }}
          />
        </div>

        {/* Health Score Badge */}
        <div
          className={`
            flex-shrink-0 px-3 py-1 rounded-full font-semibold text-sm
            ${healthScoreColor}
          `}
          aria-label={`Health score: ${customer.healthScore} out of 100`}
        >
          {customer.healthScore}
        </div>
      </div>

      {/* Email */}
      {customer.email && (
        <p className="text-sm text-gray-500 mb-3 truncate">
          {customer.email}
        </p>
      )}

      {/* Domains Section */}
      {domainCount > 0 && (
        <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
          <svg
            className="w-4 h-4 text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
            />
          </svg>

          <div className="flex-1 min-w-0">
            {domainCount === 1 ? (
              <span className="text-sm text-gray-600 truncate block">
                {customer.domains![0]}
              </span>
            ) : (
              <span className="text-sm text-gray-600">
                {domainCount} domains
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
