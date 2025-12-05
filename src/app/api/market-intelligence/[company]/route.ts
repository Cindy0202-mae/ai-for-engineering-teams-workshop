import { NextRequest, NextResponse } from 'next/server'
import { generateMockMarketData, MarketIntelligenceError } from '@/data/mock-market-intelligence'

/**
 * GET /api/market-intelligence/[company]
 * Returns market intelligence data for a given company
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company: companyParam } = await params
    const company = decodeURIComponent(companyParam)

    // Simulate realistic API delay (500-1500ms)
    const delay = 500 + Math.random() * 1000
    await new Promise((resolve) => setTimeout(resolve, delay))

    // Generate mock data
    const data = generateMockMarketData(company)

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    if (error instanceof MarketIntelligenceError) {
      return NextResponse.json(
        { error: error.message, company: error.company },
        { status: error.statusCode }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
