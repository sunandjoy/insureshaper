'use client'

import { useState, useEffect } from 'react'
import { Conversation, Message, AnalysisResult, Suggestion, DecisionReport, AppConfig } from '@/lib/types'
import { saveConversation, getConversations } from '@/lib/storage'
import { getConfig, hasApiKey } from '@/lib/config'
import ConversationInput from '@/components/ConversationInput'
import MessageList from '@/components/MessageList'
import AnalysisPanel from '@/components/AnalysisPanel'
import SuggestionPanel from '@/components/SuggestionPanel'
import ReportView from '@/components/ReportView'
import SettingsModal from '@/components/SettingsModal'
import LoadingOverlay from '@/components/LoadingOverlay'
import PWAInstallPrompt from '@/components/PWAInstallPrompt'
import ScreenshotUpload from '@/components/ScreenshotUpload'
import OCRResultPreview from '@/components/OCRResultPreview'

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [report, setReport] = useState<DecisionReport | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showScreenshotUpload, setShowScreenshotUpload] = useState(false)
  const [ocrTexts, setOcrTexts] = useState<string[]>([])
  const [config, setConfig] = useState<AppConfig>({ apiKey: '', apiProvider: 'deepseek' })
  const [useLLM, setUseLLM] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  useEffect(() => {
    const savedConversations = getConversations()
    setConversations(savedConversations)
    const savedConfig = getConfig()
    setConfig(savedConfig)
    setUseLLM(hasApiKey())
  }, [])

  const createNewConversation = () => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: `对话 ${new Date().toLocaleString('zh-CN')}`,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    setCurrentConversation(newConversation)
    setAnalysis(null)
    setSuggestions([])
    setReport(null)
  }

  const handleScreenshotsUploaded = (texts: string[]) => {
    setShowScreenshotUpload(false)
    setOcrTexts(texts)
  }

  const handleOCRConfirm = async (parsedMessages: Array<{ role: 'user' | 'assistant'; content: string }>) => {
    if (!currentConversation) {
      createNewConversation()
      return
    }

    const newMessages: Message[] = parsedMessages.map((msg, index) => ({
      id: `${Date.now()}-${index}`,
      role: msg.role,
      content: msg.content,
      timestamp: Date.now() + index * 1000,
    }))

    const updatedConversation = {
      ...currentConversation,
      messages: [...currentConversation.messages, ...newMessages],
      updatedAt: Date.now(),
    }

    setCurrentConversation(updatedConversation)
    saveConversation(updatedConversation)

    if (newMessages.some(m => m.role === 'assistant')) {
      setIsAnalyzing(true)
      try {
        const lastAssistantMessage = newMessages.filter(m => m.role === 'assistant').pop()

        if (lastAssistantMessage) {
          const analysisResponse = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              message: lastAssistantMessage,
              conversation: updatedConversation,
              config: useLLM ? config : null,
            }),
          })

          const analysisData = await analysisResponse.json()
          setAnalysis(analysisData)

          const suggestionsResponse = await fetch('/api/suggestions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              conversation: updatedConversation,
              lastAnalysis: analysisData,
              suggestions: analysisData.suggestions,
            }),
          })

          const suggestionsData = await suggestionsResponse.json()
          setSuggestions(suggestionsData)
        }
      } catch (error) {
        console.error('Analysis failed:', error)
      } finally {
        setIsAnalyzing(false)
      }
    }
  }

  const handleSendMessage = async (content: string, role: 'user' | 'assistant') => {
    if (!currentConversation) {
      createNewConversation()
      return
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: Date.now(),
    }

    const updatedConversation = {
      ...currentConversation,
      messages: [...currentConversation.messages, newMessage],
      updatedAt: Date.now(),
    }

    setCurrentConversation(updatedConversation)
    saveConversation(updatedConversation)

    if (role === 'assistant') {
      setIsAnalyzing(true)
      try {
        const analysisResponse = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            message: newMessage,
            conversation: updatedConversation,
            config: useLLM ? config : null,
          }),
        })

        const analysisData = await analysisResponse.json()
        setAnalysis(analysisData)

        const suggestionsResponse = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation: updatedConversation,
            lastAnalysis: analysisData,
            suggestions: analysisData.suggestions,
          }),
        })

        const suggestionsData = await suggestionsResponse.json()
        setSuggestions(suggestionsData)
      } catch (error) {
        console.error('Analysis failed:', error)
      } finally {
        setIsAnalyzing(false)
      }
    }
  }

  const handleBatchImport = async (messages: Array<{ content: string; role: 'user' | 'assistant' }>) => {
    if (!currentConversation) {
      createNewConversation()
    }

    if (!currentConversation) return

    const newMessages: Message[] = messages.map((msg, index) => ({
      id: `${Date.now()}-${index}`,
      role: msg.role,
      content: msg.content,
      timestamp: Date.now() + index * 1000,
    }))

    const updatedConversation = {
      ...currentConversation,
      messages: [...currentConversation.messages, ...newMessages],
      updatedAt: Date.now(),
    }

    setCurrentConversation(updatedConversation)
    saveConversation(updatedConversation)

    const lastAssistantMessage = newMessages.filter(m => m.role === 'assistant').pop()
    
    if (lastAssistantMessage) {
      setIsAnalyzing(true)
      try {
        const analysisResponse = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            message: lastAssistantMessage,
            conversation: updatedConversation,
            config: useLLM ? config : null,
          }),
        })

        const analysisData = await analysisResponse.json()
        setAnalysis(analysisData)

        const suggestionsResponse = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation: updatedConversation,
            lastAnalysis: analysisData,
            suggestions: analysisData.suggestions,
          }),
        })

        const suggestionsData = await suggestionsResponse.json()
        setSuggestions(suggestionsData)
      } catch (error) {
        console.error('Analysis failed:', error)
      } finally {
        setIsAnalyzing(false)
      }
    }
  }

  const handleGenerateReport = async () => {
    if (!currentConversation || currentConversation.messages.length === 0) return

    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: currentConversation }),
      })

      const reportData = await response.json()
      setReport(reportData)
    } catch (error) {
      console.error('Report generation failed:', error)
    }
  }

  const handleSelectConversation = (conversation: Conversation) => {
    setCurrentConversation(conversation)
    setAnalysis(null)
    setSuggestions([])
    setReport(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary-600">整小保</h1>
              <p className="text-sm text-gray-600">智能对话分析助手V2</p>
            </div>
            <div className="flex gap-3 items-center">
              {useLLM && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium flex flex-col items-center leading-tight">
                  <span>AI分析</span>
                  <span>已启用</span>
                </span>
              )}
              <button
                onClick={() => setShowSettings(true)}
                className="px-4 py-2 sm:py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors active:scale-95 touch-manipulation"
              >
                设置
              </button>
              <button
                onClick={createNewConversation}
                className="px-4 py-2 sm:py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors active:scale-95 touch-manipulation"
              >
                新建对话
              </button>
              <button
                onClick={() => setShowScreenshotUpload(true)}
                className="px-4 py-2 sm:py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors active:scale-95 touch-manipulation"
              >
                截图上传
              </button>
              {currentConversation && currentConversation.messages.length > 0 && (
                <button
                  onClick={handleGenerateReport}
                  className="px-4 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors active:scale-95 touch-manipulation"
                >
                  生成报告
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">对话记录</h2>
              <MessageList messages={currentConversation?.messages || []} />
            </div>

            <ConversationInput onSendMessage={handleSendMessage} onBatchImport={handleBatchImport} />
          </div>

          <div className="space-y-6">
            <AnalysisPanel analysis={analysis} />
            <SuggestionPanel suggestions={suggestions} />
          </div>
        </div>

        {conversations.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">历史对话</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    currentConversation?.id === conversation.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <h3 className="font-medium mb-2">{conversation.title}</h3>
                  <p className="text-sm text-gray-600">
                    {conversation.messages.length} 条消息
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(conversation.updatedAt).toLocaleString('zh-CN')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {report && <ReportView report={report} onClose={() => setReport(null)} />}
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        onConfigChange={(newConfig) => {
          setConfig(newConfig)
          setUseLLM(hasApiKey())
        }}
      />
      {isAnalyzing && <LoadingOverlay />}
      <PWAInstallPrompt />
      {showScreenshotUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <ScreenshotUpload
              onScreenshotsUploaded={handleScreenshotsUploaded}
            />
          </div>
        </div>
      )}
      {ocrTexts.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <OCRResultPreview
              texts={ocrTexts}
              onConfirm={handleOCRConfirm}
              onCancel={() => setOcrTexts([])}
            />
          </div>
        </div>
      )}
    </div>
  )
}
