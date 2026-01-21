'use client'

import { DecisionReport } from '@/lib/types'

interface ReportViewProps {
  report: DecisionReport | null
  onClose: () => void
}

export default function ReportView({ report, onClose }: ReportViewProps) {
  if (!report) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">决策支持报告</h2>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            关闭
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">报告摘要</h3>
            <p className="text-blue-800">{report.summary}</p>
            <p className="text-sm text-blue-600 mt-2">
              生成时间: {new Date(report.generatedAt).toLocaleString('zh-CN')}
            </p>
          </div>

          <div className="p-4 bg-yellow-50 rounded-lg">
            <h3 className="font-semibold text-yellow-900 mb-3">关键发现</h3>
            <ul className="space-y-2">
              {report.keyFindings.map((finding, index) => (
                <li key={index} className="flex items-start gap-2 text-yellow-800">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-green-900 mb-3">建议</h3>
            <ul className="space-y-2">
              {report.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-2 text-green-800">
                  <span className="text-green-600 mt-1">✓</span>
                  <span>{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-red-50 rounded-lg">
            <h3 className="font-semibold text-red-900 mb-3">风险评估</h3>
            <p className="text-red-800">{report.riskAssessment}</p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-3">证据记录</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {report.evidence.map((evidence, index) => (
                <div
                  key={index}
                  className="p-2 bg-white rounded border border-gray-200 text-sm text-gray-700"
                >
                  {evidence}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            关闭
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            打印报告
          </button>
        </div>
      </div>
    </div>
  )
}
