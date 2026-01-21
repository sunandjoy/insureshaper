'use client'

import { Suggestion } from '@/lib/types'

interface SuggestionPanelProps {
  suggestions: Suggestion[]
}

export default function SuggestionPanel({ suggestions }: SuggestionPanelProps) {
  if (suggestions.length === 0) {
    return (
      <div className="p-4 bg-white rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4">对话建议</h3>
        <div className="text-gray-500 text-sm">
          暂无建议，等待分析结果...
        </div>
      </div>
    )
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'question':
        return '提问'
      case 'clarification':
        return '澄清'
      case 'challenge':
        return '质疑'
      default:
        return '建议'
    }
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold mb-4">
        对话建议 ({suggestions.length})
      </h3>
      
      <div className="space-y-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className={`p-4 rounded-lg border-2 ${getPriorityColor(suggestion.priority)}`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs font-medium px-2 py-1 rounded bg-white bg-opacity-50">
                {getTypeLabel(suggestion.type)}
              </span>
              <span className="text-xs font-medium px-2 py-1 rounded bg-white bg-opacity-50">
                {suggestion.priority === 'high' ? '高优先级' :
                 suggestion.priority === 'medium' ? '中优先级' : '低优先级'}
              </span>
            </div>
            
            <p className="font-medium mb-2">{suggestion.content}</p>
            
            <p className="text-sm opacity-75">
              原因: {suggestion.reason}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
