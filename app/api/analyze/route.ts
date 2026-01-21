import { NextRequest, NextResponse } from 'next/server'
import { analyzeMessage } from '@/lib/ai/analyzer'
import { analyzeWithLLM } from '@/lib/ai/llmAnalyzer'
import { Conversation, AppConfig } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { message, conversation, config } = await request.json()
    
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    if (config && config.apiKey && conversation) {
      try {
        const llmAnalysis = await analyzeWithLLM(conversation, message, config)
        return NextResponse.json({
          ...llmAnalysis,
          messageId: message.id,
          useLLM: true,
        })
      } catch (llmError) {
        console.error('LLM analysis failed, falling back to basic analysis:', llmError)
        const basicAnalysis = await analyzeMessage(message)
        return NextResponse.json({
          ...basicAnalysis,
          useLLM: false,
          fallbackReason: 'LLM analysis failed',
        })
      }
    }

    const analysis = await analyzeMessage(message)
    return NextResponse.json({
      ...analysis,
      useLLM: false,
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
