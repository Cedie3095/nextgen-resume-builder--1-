interface SEOData {
  title: string
  description: string
  keywords: string[]
  ogImage?: string
  structuredData?: Record<string, any>
}

interface SitemapEntry {
  url: string
  lastmod: string
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority: number
}

class SEOService {
  private static instance: SEOService

  static getInstance(): SEOService {
    if (!SEOService.instance) {
      SEOService.instance = new SEOService()
    }
    return SEOService.instance
  }

  // Generate SEO-optimized content
  generateResumeSEO(resumeData: any): SEOData {
    const name = resumeData.fullName || 'Professional Resume'
    const title = resumeData.cvTitle || 'Professional CV'
    const skills = resumeData.skills?.slice(0, 5).join(', ') || ''
    const experience = resumeData.experience?.[0]?.position || 'Professional'

    return {
      title: `${name} - ${title} | Professional Resume`,
      description: `${name} - ${experience}. Skills: ${skills}. Professional resume with ${resumeData.experience?.length || 0} years of experience.`,
      keywords: [
        name,
        title,
        experience,
        ...resumeData.skills?.slice(0, 10) || [],
        'resume',
        'CV',
        'professional',
        'career',
        'job application'
      ],
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: name,
        jobTitle: experience,
        knowsAbout: resumeData.skills,
        description: `Professional with expertise in ${skills}`,
        url: window.location.href
      }
    }
  }

  // Generate sitemap
  generateSitemap(entries: SitemapEntry[]): string {
    const siteUrl = (import.meta as any).env?.VITE_APP_URL || 'https://nextgen-resume-builder.com'
    
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(entry => `  <url>
    <loc>${siteUrl}${entry.url}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`).join('\n')}
</urlset>`

    return xml
  }

  // Generate robots.txt
  generateRobotsTxt(): string {
    const siteUrl = (import.meta as any).env?.VITE_APP_URL || 'https://nextgen-resume-builder.com'
    
    return `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /private/
Disallow: /*.json$
Disallow: /*?*

Sitemap: ${siteUrl}/sitemap.xml

# Allow specific bots
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# Block unwanted bots
User-agent: AhrefsBot
Disallow: /

User-agent: MJ12bot
Disallow: /`
  }

  // Analyze page for SEO recommendations
  analyzePageSEO(): {
    score: number
    issues: string[]
    recommendations: string[]
  } {
    const issues: string[] = []
    const recommendations: string[] = []
    let score = 100

    // Check title
    const title = document.title
    if (!title) {
      issues.push('Missing page title')
      score -= 20
    } else if (title.length < 30 || title.length > 60) {
      recommendations.push('Title should be between 30-60 characters')
      score -= 5
    }

    // Check meta description
    const metaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content')
    if (!metaDescription) {
      issues.push('Missing meta description')
      score -= 15
    } else if (metaDescription.length < 120 || metaDescription.length > 160) {
      recommendations.push('Meta description should be between 120-160 characters')
      score -= 5
    }

    // Check H1 tags
    const h1Tags = document.querySelectorAll('h1')
    if (h1Tags.length === 0) {
      issues.push('Missing H1 tag')
      score -= 10
    } else if (h1Tags.length > 1) {
      recommendations.push('Use only one H1 tag per page')
      score -= 5
    }

    // Check image alt tags
    const images = document.querySelectorAll('img')
    const imagesWithoutAlt = Array.from(images).filter(img => !img.getAttribute('alt'))
    if (imagesWithoutAlt.length > 0) {
      recommendations.push(`${imagesWithoutAlt.length} images are missing alt attributes`)
      score -= 5
    }

    // Check internal links
    const internalLinks = document.querySelectorAll('a[href^="/"], a[href^="' + window.location.origin + '"]')
    if (internalLinks.length < 3) {
      recommendations.push('Add more internal links for better navigation')
      score -= 5
    }

    // Check page load time (basic check)
    const loadTime = performance.getEntriesByType('navigation')[0]?.duration || 0
    if (loadTime > 3000) {
      recommendations.push('Page load time is slow (>3s). Optimize images and scripts.')
      score -= 10
    }

    // Check mobile viewport
    const viewport = document.querySelector('meta[name="viewport"]')
    if (!viewport) {
      issues.push('Missing viewport meta tag')
      score -= 10
    }

    // Check structured data
    const structuredData = document.querySelectorAll('script[type="application/ld+json"]')
    if (structuredData.length === 0) {
      recommendations.push('Add structured data for better search engine understanding')
      score -= 5
    }

    return {
      score: Math.max(0, score),
      issues,
      recommendations
    }
  }

  // Generate SEO-friendly URL slug
  generateSlug(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  // Track SEO metrics
  trackSEOMetrics() {
    // Track page views for analytics
    const gtag = (window as any).gtag
    if (gtag) {
      gtag('config', 'GA_MEASUREMENT_ID', {
        page_title: document.title,
        page_location: window.location.href
      })
    }

    // Track Core Web Vitals for SEO
    if ('web-vitals' in window) {
      import('web-vitals').then((webVitals: any) => {
        const sendToAnalytics = (metric: any) => {
          if (gtag) {
            gtag('event', metric.name, {
              value: Math.round(metric.value),
              event_category: 'Web Vitals'
            })
          }
        }

        webVitals.getCLS(sendToAnalytics)
        webVitals.getFID(sendToAnalytics)
        webVitals.getFCP(sendToAnalytics)
        webVitals.getLCP(sendToAnalytics)
        webVitals.getTTFB(sendToAnalytics)
      })
    }
  }

  // Generate breadcrumb structured data
  generateBreadcrumbSchema(breadcrumbs: Array<{ name: string; url: string }>) {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url
      }))
    }
  }

  // Generate FAQ structured data
  generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    }
  }
}

export const seoService = SEOService.getInstance()
export default seoService
