export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export interface AnalysisResult {
  messageId: string
  factContradictions: string[]
  vagueStatements: string[]
  evasions: string[]
  logicalErrors: string[]
  summary: string
  suggestions?: Suggestion[]
}

export interface Suggestion {
  id: string
  type: 'question' | 'clarification' | 'challenge'
  content: string
  priority: 'high' | 'medium' | 'low'
  reason: string
}

export interface DecisionReport {
  conversationId: string
  summary: string
  keyFindings: string[]
  recommendations: string[]
  riskAssessment: string
  evidence: string[]
  generatedAt: number
}

export interface AppConfig {
  apiKey: string
  apiProvider: 'deepseek' | 'openai' | 'custom'
  apiEndpoint?: string
  modelName?: string
}

export interface LLMAnalysisRequest {
  conversation: Conversation
  lastMessage: Message
  config: AppConfig
}

export interface LLMAnalysisResponse {
  factContradictions: string[]
  logicalErrors: string[]
  vagueStatements: string[]
  evasions: string[]
  summary: string
  suggestions: Suggestion[]
}
