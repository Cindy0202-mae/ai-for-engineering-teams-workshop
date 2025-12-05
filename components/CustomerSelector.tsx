'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { Customer } from '@/data/mock-customers'
import CustomerCard from './CustomerCard'

/**
 * Props interface for CustomerSelector component
 */
export interface CustomerSelectorProps {
  /** Array of customer objects to display */
  customers: Customer[]
  /** Currently selected customer ID (controlled component pattern) */
  selectedCustomerId?: string
  /** Callback when a customer is selected */
  onCustomerSelect: (customer: Customer) => void
  /** Loading state while fetching customer data */
  loading?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * CustomerSelector Component
 *
 * Main customer selection interface for the Customer Intelligence Dashboard.
 * Enables users to browse, search, and select customers for detailed analysis.
 *
 * Features:
 * - Real-time search by customer name or company
 * - Responsive grid layout (1/2/3 columns)
 * - Keyboard navigation support
 * - Visual selection state
 * - Loading and empty states
 *
 * @example
 * ```tsx
 * <CustomerSelector
 *   customers={mockCustomers}
 *   selectedCustomerId={selectedId}
 *   onCustomerSelect={(customer) => setSelectedId(customer.id)}
 * />
 * ```
 */
export default function CustomerSelector({
  customers,
  selectedCustomerId,
  onCustomerSelect,
  loading = false,
  className = '',
}: CustomerSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('')

  // Memoized filtered customers based on search query
  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) {
      return customers
    }

    const query = searchQuery.toLowerCase()
    return customers.filter((customer) => {
      const nameMatch = customer.name.toLowerCase().includes(query)
      const companyMatch = customer.company.toLowerCase().includes(query)
      return nameMatch || companyMatch
    })
  }, [customers, searchQuery])

  // Handle customer selection
  const handleCustomerSelect = useCallback((customer: Customer) => {
    onCustomerSelect(customer)
  }, [onCustomerSelect])

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  // Clear search input
  const handleClearSearch = () => {
    setSearchQuery('')
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow default behavior for input field
  }

  // Loading state
  if (loading) {
    return (
      <div className={`w-full ${className}`}>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <svg
              className="animate-spin h-8 w-8 text-blue-600"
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
            <p className="text-sm text-gray-600">Loading customers...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`w-full ${className}`}>
      {/* Search Input */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
            placeholder="Search customers..."
            className="w-full px-4 py-3 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Search customers by name or company"
          />
          {/* Search Icon */}
          <svg
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {/* Clear Button */}
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
        {searchQuery && (
          <p className="mt-2 text-sm text-gray-600">
            Found {filteredCustomers.length} {filteredCustomers.length === 1 ? 'customer' : 'customers'}
          </p>
        )}
      </div>

      {/* Customer Grid */}
      {filteredCustomers.length > 0 ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-2"
          role="list"
          aria-label="Customer list"
        >
          {filteredCustomers.map((customer) => {
            const isSelected = customer.id === selectedCustomerId
            return (
              <div
                key={customer.id}
                role="listitem"
                className={`
                  transition-all duration-200
                  ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2 rounded-lg' : ''}
                `}
              >
                <CustomerCard
                  customer={customer}
                  onClick={handleCustomerSelect}
                  className={`h-full ${isSelected ? 'border-blue-500' : ''}`}
                />
              </div>
            )
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <svg
            className="w-16 h-16 text-gray-300 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {searchQuery ? 'No customers found' : 'No customers available'}
          </h3>
          <p className="text-sm text-gray-600 text-center max-w-sm">
            {searchQuery
              ? `No customers match "${searchQuery}". Try a different search term.`
              : 'There are no customers to display at this time.'}
          </p>
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Clear Search
            </button>
          )}
        </div>
      )}
    </div>
  )
}
