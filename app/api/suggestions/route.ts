import { NextRequest, NextResponse } from 'next/server'
import { generateSuggestions } from '@/lib/ai/analyzer'
import { Conversation, AnalysisResult } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { conversation, lastAnalysis, suggestions: llmSuggestions } = await request.json()
    
    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversation is required' },
        { status: 400 }
      )
    }

    if (llmSuggestions && Array.isArray(llmSuggestions) && llmSuggestions.length > 0) {
      return NextResponse.json(llmSuggestions)
    }

    if (!lastAnalysis) {
      return NextResponse.json(
        { error: 'lastAnalysis is required when not using LLM' },
        { status: 400 }
      )
    }

    const suggestions = await generateSuggestions(conversation, lastAnalysis)
    return NextResponse.json(suggestions)
  } catch (error) {
    console.error('Suggestion generation error:', error)
    return NextResponse.json({ error: 'Suggestion generation failed' }, { status: 500 })
  }
}
