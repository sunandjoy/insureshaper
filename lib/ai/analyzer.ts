import { AnalysisResult, Suggestion, DecisionReport, Message, Conversation } from '../types'

export async function analyzeMessage(message: Message): Promise<AnalysisResult> {
  const factContradictions: string[] = []
  const vagueStatements: string[] = []
  const evasions: string[] = []
  const logicalErrors: string[] = []

  const content = message.content.toLowerCase()

  if (message.role === 'assistant') {
    if (content.includes('可能') || content.includes('大概') || content.includes('也许')) {
      vagueStatements.push('使用了不确定的表述')
    }
    if (content.includes('具体') && content.includes('不清楚')) {
      evasions.push('回避了具体细节')
    }
    if (content.includes('这个') && content.includes('那个')) {
      vagueStatements.push('使用了模糊的指代')
    }
    if (content.includes('但是') && content.includes('不过')) {
      logicalErrors.push('逻辑转折可能存在问题')
    }
    if (content.includes('绝对') || content.includes('肯定')) {
      logicalErrors.push('使用了绝对化表述，需要谨慎对待')
    }
    if (content.includes('因为') && content.includes('所以') && content.includes('不一定')) {
      logicalErrors.push('因果关系可能存在逻辑错误')
    }
  }

  const summary = factContradictions.length > 0 || vagueStatements.length > 0 || evasions.length > 0 || logicalErrors.length > 0
    ? '检测到需要注意的表达方式'
    : '表达清晰，无明显问题'

  return {
    messageId: message.id,
    factContradictions,
    vagueStatements,
    evasions,
    logicalErrors,
    summary,
  }
}

export async function generateSuggestions(
  conversation: Conversation,
  lastAnalysis: AnalysisResult
): Promise<Suggestion[]> {
  const suggestions: Suggestion[] = []
  const lastMessage = conversation.messages[conversation.messages.length - 1]

  if (lastAnalysis.factContradictions.length > 0) {
    suggestions.push({
      id: `sugg-${Date.now()}-1`,
      type: 'challenge',
      content: '能否详细解释一下刚才提到的矛盾之处？',
      priority: 'high',
      reason: '检测到事实矛盾，需要进一步澄清',
    })
  }

  if (lastAnalysis.logicalErrors.length > 0) {
    suggestions.push({
      id: `sugg-${Date.now()}-2`,
      type: 'challenge',
      content: '能否详细解释一下刚才提到的逻辑关系？',
      priority: 'medium',
      reason: '检测到可能的逻辑错误，需要进一步澄清',
    })
  }

  if (lastAnalysis.vagueStatements.length > 0) {
    suggestions.push({
      id: `sugg-${Date.now()}-3`,
      type: 'clarification',
      content: '请用更具体的数据或案例来说明',
      priority: 'medium',
      reason: '表述较为模糊，需要更具体的信息',
    })
  }

  if (lastAnalysis.evasions.length > 0) {
    suggestions.push({
      id: `sugg-${Date.now()}-4`,
      type: 'question',
      content: '您刚才没有直接回答我的问题，能否正面回应？',
      priority: 'high',
      reason: '检测到回避问题的行为',
    })
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: `sugg-${Date.now()}-5`,
      type: 'question',
      content: '能否提供更多关于保障范围的详细信息？',
      priority: 'medium',
      reason: '建议深入了解产品细节',
    })
  }

  return suggestions
}

export async function generateDecisionReport(conversation: Conversation): Promise<DecisionReport> {
  const keyFindings: string[] = []
  const recommendations: string[] = []
  const evidence: string[] = []

  conversation.messages.forEach(msg => {
    if (msg.role === 'assistant') {
      evidence.push(`AI回复: ${msg.content.substring(0, 100)}...`)
    }
  })

  if (conversation.messages.length > 5) {
    keyFindings.push('对话进行了多轮交流，信息较为充分')
  } else {
    keyFindings.push('对话轮次较少，建议继续深入了解')
  }

  recommendations.push('建议仔细阅读保险条款')
  recommendations.push('建议对比多家保险产品')
  recommendations.push('如有疑问，建议咨询专业保险顾问')

  const riskAssessment = conversation.messages.length > 10
    ? '信息较为充分，但仍需谨慎决策'
    : '信息不足，建议继续收集更多信息'

  return {
    conversationId: conversation.id,
    summary: '基于当前对话的分析报告',
    keyFindings,
    recommendations,
    riskAssessment,
    evidence,
    generatedAt: Date.now(),
  }
}
