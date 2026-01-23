'use client'

import { useState, useRef } from 'react'

interface ScreenshotUploadProps {
  onScreenshotsUploaded: (texts: string[]) => void
}

export default function ScreenshotUpload({ onScreenshotsUploaded }: ScreenshotUploadProps) {
  const [screenshots, setScreenshots] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setScreenshots(prev => [...prev, ...files])
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files || [])
    setScreenshots(prev => [...prev, ...files])
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const removeScreenshot = (index: number) => {
    setScreenshots(prev => prev.filter((_, i) => i !== index))
  }

  const processScreenshots = async () => {
    if (screenshots.length === 0) return

    setIsProcessing(true)
    setProgress(0)

    const texts: string[] = []

    for (let i = 0; i < screenshots.length; i++) {
      const text = await processScreenshot(screenshots[i])
      texts.push(text)
      setProgress(Math.round(((i + 1) / screenshots.length) * 100))
    }

    onScreenshotsUploaded(texts)
    setIsProcessing(false)
    setProgress(0)
    setScreenshots([])
  }

  const processScreenshot = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const image = e.target?.result as string
        try {
          const Tesseract = (await import('tesseract.js')).default
          const result = await Tesseract.recognize(
            image,
            'chi_sim',
            {
              logger: m => console.log(m)
            }
          )
          resolve(result.data.text)
        } catch (error) {
          console.error('OCR error:', error)
          resolve('')
        }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">截图上传</h2>
      <p className="text-gray-600 mb-6">
        上传对话截图，系统会自动识别文字并导入
      </p>

      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 mb-6"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        {screenshots.length === 0 ? (
          <div className="text-center">
            <svg
              className="w-16 h-16 mx-auto mb-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012-2.828 0-5.172l-4.172 4.172a2 2 0 01-2.828 0-5.172V4a2 2 0 012 2.828 5.172l4.172 4.172a2 2 0 015.172 2.828 012-2.828 5.172V20a2 2 0 01-2.828 5.172l-4.172-4.172a2 2 0 00-2.828-5.172V4a2 2 0 012-2.828-5.172l4.172-4.172a2 2 0 015.172 2.828-5.172z"
              />
            </svg>
            <p className="text-gray-600 mb-4">
              拖拽截图到此处，或点击上传
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              选择截图
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {screenshots.map((screenshot, index) => (
              <div key={index} className="relative group">
                <img
                  src={URL.createObjectURL(screenshot)}
                  alt={`Screenshot ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border border-gray-200"
                />
                <button
                  onClick={() => removeScreenshot(index)}
                  className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
                <div className="absolute bottom-2 left-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {screenshots.length > 0 && (
        <div className="flex gap-4">
          <button
            onClick={processScreenshots}
            disabled={isProcessing}
            className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? '处理中...' : '开始识别'}
          </button>
          <button
            onClick={() => setScreenshots([])}
            disabled={isProcessing}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            清空
          </button>
        </div>
      )}

      {isProcessing && (
        <div className="mt-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm text-gray-600">
              正在识别：{progress}%
            </span>
          </div>
          <p className="text-sm text-gray-500">
            请稍候，系统正在识别截图中的文字...
          </p>
        </div>
      )}
    </div>
  )
}