import React from 'react'
import { Helmet } from 'react-helmet-async'

interface StructuredDataProps {
  type: 'WebApplication' | 'Organization' | 'Product' | 'Service' | 'Article'
  data: Record<string, any>
}

export default function StructuredData({ type, data }: StructuredDataProps) {
  const getStructuredData = () => {
    switch (type) {
      case 'WebApplication':
        return {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: data.name || 'NextGen Resume Builder',
          description: data.description || 'AI-powered resume builder for professionals',
          url: data.url || 'https://nextgen-resume-builder.com',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web Browser',
          offers: data.offers || {
            '@type': 'Offer',
            price: '0.00',
            priceCurrency: 'USD',
            description: 'Free resume builder with premium features'
          },
          featureList: data.features || [
            'AI-powered resume generation',
            'Multiple professional templates',
            'Real-time editing',
            'PDF export',
            'ATS optimization'
          ],
          screenshot: data.screenshot || 'https://nextgen-resume-builder.com/screenshot.png',
          softwareVersion: data.version || '1.0.0',
          aggregateRating: data.rating && {
            '@type': 'AggregateRating',
            ratingValue: data.rating.value,
            reviewCount: data.rating.count,
            bestRating: '5',
            worstRating: '1'
          }
        }

      case 'Organization':
        return {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: data.name || 'NextGen Resume Builder',
          url: data.url || 'https://nextgen-resume-builder.com',
          logo: data.logo || 'https://nextgen-resume-builder.com/logo.png',
          description: data.description || 'Professional resume building platform',
          contactPoint: data.contact && {
            '@type': 'ContactPoint',
            telephone: data.contact.phone,
            contactType: 'customer service',
            availableLanguage: ['English']
          },
          sameAs: data.socialLinks || [
            'https://twitter.com/nextgenresume',
            'https://linkedin.com/company/nextgen-resume-builder',
            'https://facebook.com/nextgenresume'
          ]
        }

      case 'Product':
        return {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: data.name || 'Premium Resume Builder',
          description: data.description || 'Advanced resume building with AI assistance',
          brand: {
            '@type': 'Brand',
            name: 'NextGen Resume Builder'
          },
          offers: data.offers || {
            '@type': 'Offer',
            price: '9.99',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            seller: {
              '@type': 'Organization',
              name: 'NextGen Resume Builder'
            }
          },
          review: data.reviews?.map((review: any) => ({
            '@type': 'Review',
            author: {
              '@type': 'Person',
              name: review.author
            },
            reviewRating: {
              '@type': 'Rating',
              ratingValue: review.rating,
              bestRating: '5'
            },
            reviewBody: review.content
          })),
          aggregateRating: data.rating && {
            '@type': 'AggregateRating',
            ratingValue: data.rating.value,
            reviewCount: data.rating.count
          }
        }

      case 'Service':
        return {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: data.name || 'Resume Building Service',
          description: data.description || 'Professional resume creation and optimization',
          provider: {
            '@type': 'Organization',
            name: 'NextGen Resume Builder'
          },
          serviceType: 'Professional Services',
          areaServed: 'Worldwide',
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Resume Services',
            itemListElement: data.services?.map((service: any) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: service.name,
                description: service.description
              },
              price: service.price,
              priceCurrency: 'USD'
            }))
          }
        }

      case 'Article':
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: data.headline,
          description: data.description,
          image: data.image,
          author: {
            '@type': 'Person',
            name: data.author || 'NextGen Team'
          },
          publisher: {
            '@type': 'Organization',
            name: 'NextGen Resume Builder',
            logo: {
              '@type': 'ImageObject',
              url: 'https://nextgen-resume-builder.com/logo.png'
            }
          },
          datePublished: data.datePublished,
          dateModified: data.dateModified,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': data.url
          }
        }

      default:
        return {}
    }
  }

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(getStructuredData())}
      </script>
    </Helmet>
  )
}
