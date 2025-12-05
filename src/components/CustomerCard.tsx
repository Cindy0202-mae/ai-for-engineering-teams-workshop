'use client';

import React from 'react';
import { Customer } from '@/data/mock-customers';

export interface CustomerCardProps {
  customer: Customer;
  onClick?: () => void;
  className?: string;
}

export function CustomerCard({ customer, onClick, className = '' }: CustomerCardProps) {
  const { name, company, healthScore, domains } = customer;

  // Determine health score color based on score ranges
  const getHealthColor = (score: number): string => {
    if (score >= 0 && score <= 30) return 'bg-red-500';
    if (score >= 31 && score <= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const healthColor = getHealthColor(healthScore);

  // Render domain information
  const renderDomains = () => {
    if (!domains || domains.length === 0) return null;

    if (domains.length === 1) {
      return (
        <div className="mt-3 text-sm text-gray-600">
          {domains[0]}
        </div>
      );
    }

    const additionalCount = domains.length - 1;
    return (
      <div className="mt-3 text-sm text-gray-600">
        <span>{domains[0]}</span>
        <span className="ml-2 inline-block rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">
          +{additionalCount}
        </span>
      </div>
    );
  };

  return (
    <div
      className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {name}
          </h3>
          <p className="mt-1 text-sm font-normal text-gray-600">
            {company}
          </p>
        </div>

        <div className="ml-4 flex items-center gap-2 flex-shrink-0">
          <span className="text-sm font-medium text-gray-900">
            {healthScore}
          </span>
          <div
            className={`h-3 w-3 rounded-full ${healthColor}`}
            aria-label={`Health score: ${healthScore}`}
          />
        </div>
      </div>

      {renderDomains()}
    </div>
  );
}

// Export as default for compatibility with page.tsx
export default CustomerCard;
