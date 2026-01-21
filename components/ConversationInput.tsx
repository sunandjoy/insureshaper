'use client'

import { useState } from 'react'
import { Message } from '@/lib/types'

interface ConversationInputProps {
  onSendMessage: (content: string, role: 'user' | 'assistant') => void
  onBatchImport: (messages: Array<{ content: string; role: 'user' | 'assistant' }>) => void
}

export default function ConversationInput({ onSendMessage, onBatchImport }: ConversationInputProps) {
  const [userInput, setUserInput] = useState('')
  const [assistantInput, setAssistantInput] = useState('')
  const [batchMode, setBatchMode] = useState(false)
  const [batchText, setBatchText] = useState('')

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userInput.trim()) {
      onSendMessage(userInput.trim(), 'user')
      setUserInput('')
    }
  }

  const handleAssistantSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (assistantInput.trim()) {
      onSendMessage(assistantInput.trim(), 'assistant')
      setAssistantInput('')
    }
  }

  const parseBatchText = (text: string): Array<{ content: string; role: 'user' | 'assistant' }> => {
    const messages: Array<{ content: string; role: 'user' | 'assistant' }> = []
    const lines = text.split('\n').map(line => line.trim()).filter(line => line)
    
    let currentRole: 'user' | 'assistant' | null = null
    let currentContent: string[] = []

    for (const line of lines) {
      const lowerLine = line.toLowerCase()
      
      if (lowerLine.startsWith('用户:') || lowerLine.startsWith('user:')) {
        if (currentRole && currentContent.length > 0) {
          messages.push({ role: currentRole, content: currentContent.join('\n') })
        }
        currentRole = 'user'
        currentContent = [line.substring(line.indexOf(':') + 1).trim()]
      } else if (lowerLine.startsWith('ai:') || lowerLine.startsWith('保险ai:') || lowerLine.startsWith('assistant:')) {
        if (currentRole && currentContent.length > 0) {
          messages.push({ role: currentRole, content: currentContent.join('\n') })
        }
        currentRole = 'assistant'
        currentContent = [line.substring(line.indexOf(':') + 1).trim()]
      } else if (currentRole) {
        currentContent.push(line)
      }
    }

    if (currentRole && currentContent.length > 0) {
      messages.push({ role: currentRole, content: currentContent.join('\n') })
    }

    return messages
  }

  const handleBatchImport = () => {
    if (batchText.trim()) {
      const messages = parseBatchText(batchText)
      if (messages.length > 0) {
        onBatchImport(messages)
        setBatchText('')
        setBatchMode(false)
      } else {
        alert('无法识别对话格式，请确保使用"用户:"和"AI:"或"保险AI:"作为对话标记')
      }
    }
  }

  if (batchMode) {
    return (
      <div className="space-y-4 p-4 bg-white rounded-lg shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">批量导入对话</h3>
          <button
            onClick={() => setBatchMode(false)}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            返回单条输入
          </button>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">使用说明</h4>
          <p className="text-sm text-blue-800 mb-2">
            请按以下格式粘贴对话内容，每条消息以"用户:"、"AI:"或"保险AI:"开头：
          </p>
          <pre className="text-xs text-blue-700 bg-blue-100 p-2 rounded">
            {`用户: 我想买一份重疾险
AI: 好的，重疾险可以提供重大疾病保障...
用户: 保额多少？
AI: 根据您的需求，建议保额为...`}
          </pre>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            对话内容
          </label>
          <textarea
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder="粘贴对话内容..."
            rows={10}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-y"
          />
        </div>

        <button
          onClick={handleBatchImport}
          className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          导入对话
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">添加对话</h3>
        <button
          onClick={() => setBatchMode(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          批量导入
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          用户输入
        </label>
        <form onSubmit={handleUserSubmit} className="flex gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="输入您的问题..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            发送
          </button>
        </form>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          保险AI回复（模拟）
        </label>
        <form onSubmit={handleAssistantSubmit} className="flex gap-2">
          <input
            type="text"
            value={assistantInput}
            onChange={(e) => setAssistantInput(e.target.value)}
            placeholder="输入AI的回复..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            添加
          </button>
        </form>
      </div>
    </div>
  )
}
