'use client';

import { Suspense } from 'react';
import { CustomerCard } from '@/components/CustomerCard';
import { mockCustomers } from '@/data/mock-customers';

// Customer Card Demo showcasing all features from spec
const CustomerCardDemo = () => {
  // Filter customers by health score categories for comprehensive demo
  const criticalCustomers = mockCustomers.filter(c => c.healthScore <= 30);
  const warningCustomers = mockCustomers.filter(c => c.healthScore > 30 && c.healthScore <= 70);
  const healthyCustomers = mockCustomers.filter(c => c.healthScore > 70);

  return (
    <div className="space-y-6">
      <p className="text-green-600 text-sm font-medium">✅ CustomerCard implemented!</p>

      {/* Healthy Customers (Green: 71-100) */}
      {healthyCustomers.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-green-700 mb-3">Healthy (71-100)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {healthyCustomers.map(customer => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
        </div>
      )}

      {/* Warning Customers (Yellow: 31-70) */}
      {warningCustomers.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-yellow-700 mb-3">Warning (31-70)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {warningCustomers.map(customer => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
        </div>
      )}

      {/* Critical Customers (Red: 0-30) */}
      {criticalCustomers.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-red-700 mb-3">Critical (0-30)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {criticalCustomers.map(customer => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
        </div>
      )}

      {/* Feature Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg text-xs text-gray-600 space-y-1">
        <p className="font-semibold text-gray-800 mb-2">Component Features Demonstrated:</p>
        <p>✓ Health score color coding (Red: 0-30, Yellow: 31-70, Green: 71-100)</p>
        <p>✓ Single domain display (e.g., Smart Ventures)</p>
        <p>✓ Multiple domains with count badge (e.g., Global Solutions +2)</p>
        <p>✓ Responsive grid layout (1 column mobile, 2 tablet, 3 desktop)</p>
        <p>✓ Clean typography and visual hierarchy</p>
      </div>
    </div>
  );
};

const DashboardWidgetDemo = ({ widgetName, exerciseNumber }: { widgetName: string, exerciseNumber: number }) => {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">
      {widgetName}
      <br />
      <span className="text-xs">Exercise {exerciseNumber}</span>
    </div>
  );
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Customer Intelligence Dashboard
        </h1>
        <p className="text-gray-600">
          AI for Engineering Teams Workshop - Your Progress
        </p>
      </header>

      {/* Progress Indicator */}
      <div className="mb-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Workshop Progress</h2>
        <div className="space-y-2 text-sm">
          <p className="text-green-600">✅ Setup Complete - Next.js app is running</p>
          <p className="text-green-600">✅ Exercise 3: CustomerCard component</p>
          <p className="text-gray-400">⏳ Exercise 4: CustomerSelector integration</p>
          <p className="text-gray-400">⏳ Exercise 5: CustomerHealthMonitoring system</p>
          <p className="text-gray-400">⏳ Exercise 6: DashboardOrchestrator (production-ready features)</p>
        </div>
      </div>

      {/* Component Showcase Area */}
      <div className="space-y-8">
        {/* CustomerCard Section */}
        <section className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">CustomerCard Component</h3>
          <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
            <CustomerCardDemo />
          </Suspense>
        </section>

        {/* Dashboard Widgets Section */}
        <section className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Dashboard Widgets</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <DashboardWidgetDemo widgetName="Domain Health Widget" exerciseNumber={5} />
            <DashboardWidgetDemo widgetName="Market Intelligence" exerciseNumber={6} />
            <DashboardWidgetDemo widgetName="Predictive Alerts" exerciseNumber={8} />
          </div>
        </section>

        {/* Getting Started */}
        <section className="bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Ready to Start Building?</h3>
          <p className="text-blue-800 mb-4">
            Follow along with the workshop exercises to see this dashboard come to life with AI-generated components.
          </p>
          <div className="text-sm text-blue-700">
            <p className="mb-1"><strong>Next:</strong> Exercise 1 - Create your first specification</p>
            <p className="mb-1"><strong>Then:</strong> Exercise 3 - Generate your first component</p>
            <p className="text-xs text-blue-600">💡 Tip: Refresh this page after completing exercises to see your progress!</p>
          </div>
        </section>
      </div>
    </div>
  );
}
