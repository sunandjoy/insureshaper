import { Conversation, Message, AppConfig, LLMAnalysisResponse, Suggestion } from '../types'

const DEFAULT_ENDPOINTS = {
  deepseek: 'https://api.deepseek.com/v1/chat/completions',
  openai: 'https://api.openai.com/v1/chat/completions',
  custom: '',
}

const DEFAULT_MODELS = {
  deepseek: 'deepseek-chat',
  openai: 'gpt-4',
  custom: '',
}

export async function analyzeWithLLM(
  conversation: Conversation,
  lastMessage: Message,
  config: AppConfig
): Promise<LLMAnalysisResponse> {
  if (!config.apiKey) {
    throw new Error('API key is required')
  }

  const endpoint = config.apiEndpoint || DEFAULT_ENDPOINTS[config.apiProvider]
  const modelName = config.modelName || DEFAULT_MODELS[config.apiProvider]

  const systemPrompt = `你是一个严谨的对话逻辑分析助手，负责实时分析用户与保险AI的对话。请紧盯以下方面：

1. 【事实矛盾】：如年龄、收入、健康状况、保费、保额、日期等关键数据前后不一致。
2. 【承诺模糊】：如出现"通常可以"、"一般情况下能"、"大概需要"等不明确表述。
3. 【问题回避】：用户提出的直接问题（特别是带有"是否"、"能否"、"具体多少"的问句）没有得到明确回答。
4. 【逻辑错误】：比如因果关系倒置、以偏概全、偷换概念等逻辑错误。

【分析要求】
- 只分析保险AI的回复，不分析用户的输入
- 必须引用原文中的具体内容作为证据
- 每个问题都要有明确的依据，不能凭空猜测
- 总结要简洁明了，指出最关键的问题

【建议生成】
- 针对事实矛盾：质疑建议（type: "challenge"），要求澄清矛盾点
- 针对承诺模糊：澄清建议（type: "clarification"），要求具体数据
- 针对问题回避：提问建议（type: "question"），要求正面回答
- 针对逻辑错误，质疑建议（type: "challenge"），要求澄清逻辑错误或瑕疵点
- 优先级设置：事实矛盾和问题回避为"high"，其他为"medium"

【输出格式】
请严格按照以下JSON格式返回结果，不要添加任何其他文字：
{
  "factContradictions": ["具体的事实矛盾描述1，包含原文引用", "具体的事实矛盾描述2，包含原文引用"],
  "vagueStatements": ["具体的模糊表述1，包含原文引用", "具体的模糊表述2，包含原文引用"],
  "evasions": ["具体的问题回避描述1，包含原文引用", "具体的问题回避描述2，包含原文引用"],
  "logicalErrors": ["具体的逻辑错误描述1，包含原文引用", "具体的逻辑错误描述2，包含原文引用"],
  "summary": "简洁的总结，指出最关键的1-2个问题",
  "suggestions": [
    {
      "type": "question|clarification|challenge",
      "content": "具体的建议内容",
      "priority": "high|medium|low",
      "reason": "基于什么问题提出的建议"
    }
  ]
}

【重要提醒】
- 必须返回纯JSON格式，不要包含markdown标记
- 每个问题都要引用原文作为依据，格式为："原文：[引用内容] 问题：[问题描述]"
- 如果没有检测到问题，对应数组为空即可
- 建议要具体、可操作，不要泛泛而谈`

  const conversationHistory = conversation.messages
    .slice(-15)
    .map(msg => `${msg.role === 'user' ? '用户' : '保险AI'}: ${msg.content}`)
    .join('\n\n')

  const userPrompt = `请分析以下对话中保险AI的最新回复：

【对话历史】
${conversationHistory}

【最新回复（保险AI）】
${lastMessage.content}

请严格按照上述要求进行分析，返回JSON格式的分析结果。`

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: 3000,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`API request failed: ${response.status} - ${JSON.stringify(errorData)}`)
    }
    
    const data = await response.json()
    const content = data.choices[0]?.message?.content || '{}'
    
    console.log('Raw LLM response:', content)
    
    let parsedResponse: any
    
    try {
      parsedResponse = JSON.parse(content)
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return {
        factContradictions: [],
        vagueStatements: [],
        evasions: [],
        logicalErrors: [],
        summary: '解析失败，请重试',
        suggestions: [],
      }
    }
    
    console.log('Parsed response:', parsedResponse)
    
    const suggestionsWithIds = (parsedResponse.suggestions || []).map((suggestion: any, index: number) => ({
      ...suggestion,
      id: `suggestion-${Date.now()}-${index}`,
    }))
    
    return {
      factContradictions: parsedResponse.factContradictions || [],
      vagueStatements: parsedResponse.vagueStatements || [],
      evasions: parsedResponse.evasions || [],
      logicalErrors: parsedResponse.logicalErrors || [],
      summary: parsedResponse.summary || '分析完成',
      suggestions: suggestionsWithIds,
    }
  } catch (error) {
    console.error('LLM analysis error:', error)
    throw error
  }
}
