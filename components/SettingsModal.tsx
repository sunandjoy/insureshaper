'use client'

import { useState, useEffect } from 'react'
import { AppConfig } from '@/lib/types'
import { getConfig, saveConfig, hasApiKey } from '@/lib/config'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  onConfigChange: (config: AppConfig) => void
}

export default function SettingsModal({ isOpen, onClose, onConfigChange }: SettingsModalProps) {
  const [config, setConfig] = useState<AppConfig>({
    apiKey: '',
    apiProvider: 'deepseek',
    apiEndpoint: '',
    modelName: '',
  })
  const [showApiKey, setShowApiKey] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [isTesting, setIsTesting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const savedConfig = getConfig()
      setConfig(savedConfig)
      setTestResult(null)
    }
  }, [isOpen])

  const handleSave = () => {
    saveConfig(config)
    onConfigChange(config)
    onClose()
  }

  const handleTest = async () => {
    setIsTesting(true)
    setTestResult(null)

    try {
      const endpoint = config.apiEndpoint || 
        (config.apiProvider === 'deepseek' ? 'https://api.deepseek.com/v1/chat/completions' : 
         config.apiProvider === 'openai' ? 'https://api.openai.com/v1/chat/completions' : '')
      
      const modelName = config.modelName || 
        (config.apiProvider === 'deepseek' ? 'deepseek-chat' : 
         config.apiProvider === 'openai' ? 'gpt-4' : '')

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10,
        }),
      })

      if (response.ok) {
        setTestResult({ success: true, message: 'API 连接成功！' })
      } else {
        const errorData = await response.json().catch(() => ({}))
        setTestResult({ 
          success: false, 
          message: `API 连接失败: ${response.status} - ${JSON.stringify(errorData)}` 
        })
      }
    } catch (error) {
      setTestResult({ 
        success: false, 
        message: `连接错误: ${error instanceof Error ? error.message : '未知错误'}` 
      })
    } finally {
      setIsTesting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">设置</h2>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            关闭
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API 提供商
            </label>
            <select
              value={config.apiProvider}
              onChange={(e) => setConfig({ ...config, apiProvider: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="deepseek">DeepSeek</option>
              <option value="openai">OpenAI</option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key
            </label>
            <div className="flex gap-2">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={config.apiKey}
                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                placeholder="输入您的 API Key"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                {showApiKey ? '隐藏' : '显示'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              您的 API Key 将安全地存储在浏览器的本地存储中
            </p>
          </div>

          {config.apiProvider === 'custom' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API 端点
                </label>
                <input
                  type="text"
                  value={config.apiEndpoint}
                  onChange={(e) => setConfig({ ...config, apiEndpoint: e.target.value })}
                  placeholder="https://api.example.com/v1/chat/completions"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  模型名称
                </label>
                <input
                  type="text"
                  value={config.modelName}
                  onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
                  placeholder="model-name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </>
          )}

          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">如何获取 API Key</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>DeepSeek:</strong> 访问 https://platform.deepseek.com/ 获取</li>
              <li>• <strong>OpenAI:</strong> 访问 https://platform.openai.com/api-keys 获取</li>
            </ul>
          </div>

          {testResult && (
            <div className={`p-4 rounded-lg ${testResult.success ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className={`text-sm ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                {testResult.message}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleTest}
              disabled={!config.apiKey || isTesting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isTesting ? '测试中...' : '测试连接'}
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
