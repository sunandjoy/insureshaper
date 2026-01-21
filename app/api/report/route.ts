import { NextRequest, NextResponse } from 'next/server'
import { generateDecisionReport } from '@/lib/ai/analyzer'
import { Conversation } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { conversation } = await request.json()
    
    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversation is required' },
        { status: 400 }
      )
    }

    const report = await generateDecisionReport(conversation)
    return NextResponse.json(report)
  } catch (error) {
    return NextResponse.json({ error: 'Report generation failed' }, { status: 500 })
  }
}
