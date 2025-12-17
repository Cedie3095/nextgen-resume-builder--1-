import React, { useEffect, useState } from 'react'
import { Activity, AlertTriangle, CheckCircle, TrendingUp, BarChart3 } from 'lucide-react'
import performanceService from '../services/performanceService'

interface PerformanceData {
  score: number
  metrics: {
    cls: number | null
    fid: number | null
    fcp: number | null
    lcp: number | null
    ttfb: number | null
  }
  recommendations: string[]
}

export default function PerformanceMonitor() {
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Update performance data every 5 seconds
    const interval = setInterval(() => {
      const metrics = performanceService.getMetrics()
      const score = performanceService.getPerformanceScore()
      const recommendations = performanceService.getRecommendations()

      setPerformanceData({
        score,
        metrics,
        recommendations
      })
    }, 5000)

    // Initial load
    const metrics = performanceService.getMetrics()
    const score = performanceService.getPerformanceScore()
    const recommendations = performanceService.getRecommendations()

    setPerformanceData({
      score,
      metrics,
      recommendations
    })

    return () => clearInterval(interval)
  }, [])

  if (!performanceData || !isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-40"
        title="Show Performance Monitor"
      >
        <Activity className="h-5 w-5" />
      </button>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreIcon = (score: number) => {
    if (score >= 90) return <CheckCircle className="h-5 w-5" />
    if (score >= 70) return <TrendingUp className="h-5 w-5" />
    return <AlertTriangle className="h-5 w-5" />
  }

  const formatMetric = (value: number | null, type: string) => {
    if (value === null) return 'N/A'
    
    switch (type) {
      case 'cls':
        return value.toFixed(3)
      case 'fid':
      case 'fcp':
      case 'lcp':
      case 'ttfb':
        return `${value.toFixed(0)}ms`
      default:
        return value.toString()
    }
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-xl border border-gray-200 p-4 w-80 z-50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Performance Monitor</h3>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>

      {/* Performance Score */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Score</span>
          <div className={`flex items-center gap-1 ${getScoreColor(performanceData.score)}`}>
            {getScoreIcon(performanceData.score)}
            <span className="font-bold">{performanceData.score}</span>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              performanceData.score >= 90 ? 'bg-green-500' :
              performanceData.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${performanceData.score}%` }}
          />
        </div>
      </div>

      {/* Core Web Vitals */}
      <div className="space-y-2 mb-4">
        <h4 className="text-sm font-medium text-gray-700">Core Web Vitals</h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600">CLS:</span>
            <span className="font-mono">{formatMetric(performanceData.metrics.cls, 'cls')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">FID:</span>
            <span className="font-mono">{formatMetric(performanceData.metrics.fid, 'fid')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">FCP:</span>
            <span className="font-mono">{formatMetric(performanceData.metrics.fcp, 'fcp')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">LCP:</span>
            <span className="font-mono">{formatMetric(performanceData.metrics.lcp, 'lcp')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">TTFB:</span>
            <span className="font-mono">{formatMetric(performanceData.metrics.ttfb, 'ttfb')}</span>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {performanceData.recommendations.length > 0 && (
        <div className="border-t pt-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h4>
          <ul className="space-y-1">
            {performanceData.recommendations.map((rec, index) => (
              <li key={index} className="text-xs text-gray-600 flex items-start gap-1">
                <AlertTriangle className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Custom Metrics */}
      <div className="border-t pt-3 mt-3">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Custom Metrics</h4>
        <div className="text-xs text-gray-600">
          {Object.entries(performanceService.getCustomMetrics()).map(([key, value]) => (
            <div key={key} className="flex justify-between">
              <span className="truncate mr-2">{key}:</span>
              <span className="font-mono">{typeof value === 'number' ? value.toFixed(2) : value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
