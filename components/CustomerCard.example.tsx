/**
 * CustomerCard Component Usage Examples
 *
 * This file demonstrates how to use the CustomerCard component
 * with various customer data scenarios.
 */

import CustomerCard from './CustomerCard';
import { mockCustomers } from '@/data/mock-customers';

/**
 * Example 1: Basic usage with a healthy customer
 */
export function HealthyCustomerExample() {
  const healthyCustomer = mockCustomers[0]; // Health score: 85

  return (
    <CustomerCard
      customer={healthyCustomer}
      onClick={(customer) => console.log('Selected:', customer.name)}
    />
  );
}

/**
 * Example 2: Warning state customer (yellow indicator)
 */
export function WarningCustomerExample() {
  const warningCustomer = mockCustomers[1]; // Health score: 45

  return (
    <CustomerCard
      customer={warningCustomer}
      onClick={(customer) => console.log('Selected:', customer.name)}
    />
  );
}

/**
 * Example 3: Critical state customer (red indicator)
 */
export function CriticalCustomerExample() {
  const criticalCustomer = mockCustomers[2]; // Health score: 15

  return (
    <CustomerCard
      customer={criticalCustomer}
      onClick={(customer) => console.log('Selected:', customer.name)}
    />
  );
}

/**
 * Example 4: Grid layout with multiple customers
 */
export function CustomerGridExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {mockCustomers.map((customer) => (
        <CustomerCard
          key={customer.id}
          customer={customer}
          onClick={(customer) => {
            console.log('Viewing customer:', customer.name);
            // Navigate to customer detail page
          }}
        />
      ))}
    </div>
  );
}

/**
 * Example 5: Non-clickable card (display only)
 */
export function DisplayOnlyExample() {
  return (
    <CustomerCard
      customer={mockCustomers[0]}
      // No onClick handler = no hover effects or cursor pointer
    />
  );
}

/**
 * Example 6: Customer with single domain
 */
export function SingleDomainExample() {
  const singleDomainCustomer = mockCustomers[1]; // 1 domain

  return (
    <CustomerCard
      customer={singleDomainCustomer}
      onClick={(customer) => console.log('Selected:', customer.name)}
    />
  );
}

/**
 * Example 7: Customer with multiple domains
 */
export function MultiplDomainsExample() {
  const multiDomainCustomer = mockCustomers[2]; // 3 domains

  return (
    <CustomerCard
      customer={multiDomainCustomer}
      onClick={(customer) => console.log('Selected:', customer.name)}
    />
  );
}

/**
 * Example 8: Responsive layout demonstration
 */
export function ResponsiveExample() {
  return (
    <div className="w-full">
      {/* Mobile: Single column */}
      {/* Tablet: 2 columns */}
      {/* Desktop: 3 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {mockCustomers.slice(0, 6).map((customer) => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            onClick={(customer) => console.log('Selected:', customer.name)}
          />
        ))}
      </div>
    </div>
  );
}
