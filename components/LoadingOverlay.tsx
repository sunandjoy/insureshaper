'use client'

interface LoadingOverlayProps {
  message?: string
}

export default function LoadingOverlay({ message = '正在分析，请稍候...' }: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full mx-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          </div>
          <div className="text-center">
            <p className="text-lg font-medium text-gray-800">{message}</p>
            <p className="text-sm text-gray-500 mt-2">AI 正在分析对话内容</p>
          </div>
        </div>
      </div>
    </div>
  )
}
