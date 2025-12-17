import { getCLS, getFID, getFCP, getLCP, getTTFB, Metric } from 'web-vitals'

interface PerformanceMetrics {
  cls: number | null
  fid: number | null
  fcp: number | null
  lcp: number | null
  ttfb: number | null
  timestamp: number
}

interface PerformanceReport {
  url: string
  userAgent: string
  metrics: PerformanceMetrics
  customMetrics?: Record<string, number>
}

class PerformanceService {
  private metrics: Partial<PerformanceMetrics> = {}
  private customMetrics: Record<string, number> = {}
  private reportingEndpoint?: string

  constructor() {
    this.init()
  }

  private init() {
    // Collect Core Web Vitals
    this.collectCoreWebVitals()
    
    // Set up custom performance monitoring
    this.setupCustomMonitoring()
    
    // Report metrics periodically
    this.scheduleReporting()
  }

  private collectCoreWebVitals() {
    const handleMetric = (metric: Metric) => {
      this.metrics[metric.name.toLowerCase() as keyof PerformanceMetrics] = metric.value
      this.metrics.timestamp = Date.now()
    }

    getCLS(handleMetric)
    getFID(handleMetric)
    getFCP(handleMetric)
    getLCP(handleMetric)
    getTTFB(handleMetric)
  }

  private setupCustomMonitoring() {
    // Monitor page load time
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      if (navigation) {
        this.customMetrics.pageLoadTime = navigation.loadEventEnd - navigation.fetchStart
        this.customMetrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.fetchStart
        this.customMetrics.firstPaint = performance.getEntriesByType('paint')[0]?.startTime || 0
      }
    })

    // Monitor API calls
    this.monitorAPICalls()
    
    // Monitor user interactions
    this.monitorUserInteractions()
  }

  private monitorAPICalls() {
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      const start = performance.now()
      const url = args[0] as string
      
      try {
        const response = await originalFetch(...args)
        const end = performance.now()
        
        this.customMetrics[`api_${url.replace(/[^a-zA-Z0-9]/g, '_')}`] = end - start
        
        return response
      } catch (error) {
        const end = performance.now()
        this.customMetrics[`api_${url.replace(/[^a-zA-Z0-9]/g, '_')}_error`] = end - start
        throw error
      }
    }
  }

  private monitorUserInteractions() {
    let interactionCount = 0
    const interactionThreshold = 10

    const handleInteraction = () => {
      interactionCount++
      this.customMetrics.userInteractions = interactionCount
      
      if (interactionCount === interactionThreshold) {
        this.customMetrics.firstTenInteractionsTime = performance.now()
      }
    }

    // Monitor clicks
    document.addEventListener('click', handleInteraction, { passive: true })
    
    // Monitor key presses
    document.addEventListener('keydown', handleInteraction, { passive: true })
  }

  private scheduleReporting() {
    // Report metrics every 30 seconds
    setInterval(() => {
      this.reportMetrics()
    }, 30000)

    // Report metrics when page is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.reportMetrics()
      }
    })
  }

  private async reportMetrics() {
    if (!this.hasMetrics()) return

    const report: PerformanceReport = {
      url: window.location.href,
      userAgent: navigator.userAgent,
      metrics: this.metrics as PerformanceMetrics,
      customMetrics: this.customMetrics
    }

    try {
      // Send to analytics backend
      if (this.reportingEndpoint) {
        await fetch(this.reportingEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(report)
        })
      }

      // Also send to console for development
      if (process.env.NODE_ENV === 'development') {
        console.log('Performance Metrics:', report)
      }

      // Store in localStorage for offline analysis
      this.storeMetrics(report)

    } catch (error) {
      console.error('Failed to report performance metrics:', error)
    }
  }

  private storeMetrics(report: PerformanceReport) {
    const stored = localStorage.getItem('performance_metrics')
    const metrics = stored ? JSON.parse(stored) : []
    metrics.push(report)
    
    // Keep only last 100 reports
    if (metrics.length > 100) {
      metrics.splice(0, metrics.length - 100)
    }
    
    localStorage.setItem('performance_metrics', JSON.stringify(metrics))
  }

  private hasMetrics(): boolean {
    return Object.keys(this.metrics).length > 0
  }

  // Public methods
  setReportingEndpoint(endpoint: string) {
    this.reportingEndpoint = endpoint
  }

  trackCustomMetric(name: string, value: number) {
    this.customMetrics[name] = value
  }

  getMetrics(): PerformanceMetrics {
    return this.metrics as PerformanceMetrics
  }

  getCustomMetrics(): Record<string, number> {
    return this.customMetrics
  }

  // Performance recommendations
  getRecommendations(): string[] {
    const recommendations: string[] = []
    const metrics = this.metrics

    if (metrics.cls && metrics.cls > 0.1) {
      recommendations.push('CLS is high. Consider optimizing layout shifts.')
    }

    if (metrics.fid && metrics.fid > 100) {
      recommendations.push('FID is high. Optimize JavaScript execution time.')
    }

    if (metrics.fcp && metrics.fcp > 1.8) {
      recommendations.push('FCP is slow. Optimize initial page load.')
    }

    if (metrics.lcp && metrics.lcp > 2.5) {
      recommendations.push('LCP is slow. Optimize largest content element.')
    }

    if (metrics.ttfb && metrics.ttfb > 800) {
      recommendations.push('TTFB is high. Optimize server response time.')
    }

    return recommendations
  }

  // Performance score calculation
  getPerformanceScore(): number {
    const metrics = this.metrics
    let score = 100

    if (metrics.cls && metrics.cls > 0.1) score -= 20
    if (metrics.fid && metrics.fid > 100) score -= 20
    if (metrics.fcp && metrics.fcp > 1.8) score -= 20
    if (metrics.lcp && metrics.lcp > 2.5) score -= 20
    if (metrics.ttfb && metrics.ttfb > 800) score -= 20

    return Math.max(0, score)
  }
}

export const performanceService = new PerformanceService()
export default performanceService
