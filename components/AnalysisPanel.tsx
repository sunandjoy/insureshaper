'use client'

import { AnalysisResult } from '@/lib/types'

interface AnalysisPanelProps {
  analysis: AnalysisResult | null
}

export default function AnalysisPanel({ analysis }: AnalysisPanelProps) {
  if (!analysis) {
    return (
      <div className="p-4 bg-white rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4">对话分析</h3>
        <div className="text-gray-500 text-sm">
          暂无分析结果，等待新的对话...
        </div>
      </div>
    )
  }

  const getDisplayItems = (items: string[]) => {
    if (items.length <= 4) {
      return items
    }
    return items.slice(0, 4)
  }

  const factContradictionsDisplay = getDisplayItems(analysis.factContradictions)
  const vagueStatementsDisplay = getDisplayItems(analysis.vagueStatements)
  const evasionsDisplay = getDisplayItems(analysis.evasions)
  const logicalErrorsDisplay = getDisplayItems(analysis.logicalErrors)

  return (
    <div className="p-4 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">对话分析</h3>
        {(analysis as any).useLLM && (
          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
            AI 分析
          </span>
        )}
      </div>
      
      <div className="space-y-4">
        <div className="p-3 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">总结</h4>
          <p className="text-sm text-blue-800">{analysis.summary}</p>
        </div>

        {analysis.factContradictions.length > 0 && (
          <div className="p-3 bg-red-50 rounded-lg">
            <h4 className="font-medium text-red-900 mb-2">
              事实矛盾 ({analysis.factContradictions.length})
            </h4>
            <ul className="text-sm text-red-800 space-y-1">
              {factContradictionsDisplay.map((error, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-red-600 mt-1">•</span>
                  <span>{error}</span>
                </li>
              ))}
            </ul>
            {analysis.factContradictions.length > 4 && (
              <p className="text-xs text-red-600 mt-2 italic">
                还有 {analysis.factContradictions.length - 4} 个问题未显示
              </p>
            )}
          </div>
        )}

        {analysis.logicalErrors.length > 0 && (
          <div className="p-3 bg-purple-50 rounded-lg">
            <h4 className="font-medium text-purple-900 mb-2">
              逻辑错误 ({analysis.logicalErrors.length})
            </h4>
            <ul className="text-sm text-purple-800 space-y-1">
              {logicalErrorsDisplay.map((error, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span>{error}</span>
                </li>
              ))}
            </ul>
            {analysis.logicalErrors.length > 4 && (
              <p className="text-xs text-purple-600 mt-2 italic">
                还有 {analysis.logicalErrors.length - 4} 个问题未显示
              </p>
            )}
          </div>
        )}

        {analysis.vagueStatements.length > 0 && (
          <div className="p-3 bg-yellow-50 rounded-lg">
            <h4 className="font-medium text-yellow-900 mb-2">
              承诺模糊 ({analysis.vagueStatements.length})
            </h4>
            <ul className="text-sm text-yellow-800 space-y-1">
              {vagueStatementsDisplay.map((statement, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>{statement}</span>
                </li>
              ))}
            </ul>
            {analysis.vagueStatements.length > 4 && (
              <p className="text-xs text-yellow-600 mt-2 italic">
                还有 {analysis.vagueStatements.length - 4} 个问题未显示
              </p>
            )}
          </div>
        )}

        {analysis.evasions.length > 0 && (
          <div className="p-3 bg-orange-50 rounded-lg">
            <h4 className="font-medium text-orange-900 mb-2">
              问题回避 ({analysis.evasions.length})
            </h4>
            <ul className="text-sm text-orange-800 space-y-1">
              {evasionsDisplay.map((evasion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-orange-600 mt-1">•</span>
                  <span>{evasion}</span>
                </li>
              ))}
            </ul>
            {analysis.evasions.length > 4 && (
              <p className="text-xs text-orange-600 mt-2 italic">
                还有 {analysis.evasions.length - 4} 个问题未显示
              </p>
            )}
          </div>
        )}

        {analysis.factContradictions.length === 0 &&
         analysis.vagueStatements.length === 0 &&
         analysis.evasions.length === 0 &&
         analysis.logicalErrors.length === 0 && (
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              ✓ 未检测到明显问题
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
