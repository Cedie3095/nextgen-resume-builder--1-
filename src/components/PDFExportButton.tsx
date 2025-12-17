import React, { useState } from 'react'
import { Download, Share2, FileText } from 'lucide-react'
import { useAuth } from './AuthProvider'
import pdfService from '../services/pdfService'

interface PDFExportButtonProps {
  elementId: string
  filename?: string
  className?: string
}

export default function PDFExportButton({ 
  elementId, 
  filename = 'resume', 
  className = '' 
}: PDFExportButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { hasPremiumAccess } = useAuth()

  const handleDownload = async () => {
    if (!hasPremiumAccess) {
      setError('PDF export is available for premium users only')
      return
    }

    setLoading(true)
    setError('')

    try {
      await pdfService.downloadResume(elementId, filename)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleShare = async () => {
    if (!hasPremiumAccess) {
      setError('Resume sharing is available for premium users only')
      return
    }

    setLoading(true)
    setError('')

    try {
      const shareableUrl = await pdfService.shareResume(elementId)
      
      // Create a temporary link to download
      const link = document.createElement('a')
      link.href = shareableUrl
      link.download = `${filename}.pdf`
      link.click()
      
      // Clean up
      URL.revokeObjectURL(shareableUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to share resume')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`flex gap-2 ${className}`}>
      <button
        onClick={handleDownload}
        disabled={loading || !hasPremiumAccess}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
        ) : (
          <Download className="h-4 w-4" />
        )}
        Download PDF
      </button>

      <button
        onClick={handleShare}
        disabled={loading || !hasPremiumAccess}
        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
        ) : (
          <Share2 className="h-4 w-4" />
        )}
        Share
      </button>

      {!hasPremiumAccess && (
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-md">
          <FileText className="h-4 w-4" />
          <span className="text-sm">Premium feature</span>
        </div>
      )}

      {error && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600">
          {error}
        </div>
      )}
    </div>
  )
}
