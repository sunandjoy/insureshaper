'use client'

import { useState } from 'react'

interface OCRResultPreviewProps {
  texts: string[]
  onConfirm: (parsedMessages: Array<{ role: 'user' | 'assistant'; content: string }>) => void
  onCancel: () => void
}

export default function OCRResultPreview({ texts, onConfirm, onCancel }: OCRResultPreviewProps) {
  const [parsedMessages, setParsedMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [isEditing, setIsEditing] = useState(false)

  const parseTextsToMessages = () => {
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = []
    let currentRole: 'user' | 'assistant' | null = null
    let currentContent = ''

    texts.forEach((text, index) => {
      const trimmedText = text.trim()
      if (!trimmedText) return

      const userPatterns = ['用户：', '用户:', 'User:', 'user:', '问：', 'Q:']
      const assistantPatterns = ['保险AI：', '保险AI:', 'AI:', 'Assistant:', 'assistant:', '答：', 'A:', '回复：', 'Reply:']

      const isUserLine = userPatterns.some(pattern => trimmedText.startsWith(pattern))
      const isAssistantLine = assistantPatterns.some(pattern => trimmedText.startsWith(pattern))

      if (isUserLine) {
        if (currentContent) {
          messages.push({ role: currentRole || 'assistant', content: currentContent })
        }
        currentRole = 'user'
        currentContent = userPatterns.reduce((acc, pattern) => trimmedText.replace(new RegExp(`^${pattern.replace(':', '\\:')}`), ''), trimmedText)
      } else if (isAssistantLine) {
        if (currentContent) {
          messages.push({ role: currentRole || 'user', content: currentContent })
        }
        currentRole = 'assistant'
        currentContent = assistantPatterns.reduce((acc, pattern) => trimmedText.replace(new RegExp(`^${pattern.replace(':', '\\:')}`), ''), trimmedText)
      } else if (currentRole) {
        currentContent += (currentContent ? '\n' : '') + trimmedText
      } else {
        currentContent = trimmedText
      }

      if (index === texts.length - 1 && currentContent) {
        messages.push({ role: currentRole || 'assistant', content: currentContent })
      }
    })

    console.log('Parsed messages:', messages)
    return messages
  }

  const handleParse = () => {
    const messages = parseTextsToMessages()
    setParsedMessages(messages)
    setIsEditing(true)
  }

  const handleEditMessage = (index: number, content: string) => {
    setParsedMessages(prev => prev.map((msg, i) => 
      i === index ? { ...msg, content } : msg
    ))
  }

  const handleDeleteMessage = (index: number) => {
    setParsedMessages(prev => prev.filter((_, i) => i !== index))
  }

  const handleConfirm = () => {
    onConfirm(parsedMessages)
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">OCR 识别结果</h2>
      <p className="text-gray-600 mb-6">
        系统识别了 {texts.length} 张截图，请确认或编辑对话内容
      </p>

      {!isEditing ? (
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h3 className="font-medium mb-2">识别的原始文本</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {texts.map((text, index) => (
                <div key={index} className="text-sm text-gray-700 bg-white p-2 rounded">
                  {text}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleParse}
              className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              自动解析
            </button>
            <button
              onClick={onCancel}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h3 className="font-medium mb-2">解析后的对话</h3>
            <p className="text-sm text-gray-600 mb-2">
              共 {parsedMessages.length} 条消息
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {parsedMessages.map((message, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-start gap-2 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      message.role === 'user' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {message.role === 'user' ? '用户' : '保险AI'}
                    </span>
                    <textarea
                      value={message.content}
                      onChange={(e) => handleEditMessage(index, e.target.value)}
                      className="flex-1 w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      rows={3}
                    />
                    <button
                      onClick={() => handleDeleteMessage(index)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 012.828.028l7 7a2 2 0 002.828 2.828A2 2 0 011.414 0z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleConfirm}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              确认导入
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              重新解析
            </button>
          </div>
        </div>
      )}
    </div>
  )
}