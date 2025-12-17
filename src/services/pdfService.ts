import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { CVData } from '../../types'

export interface PDFOptions {
  format?: 'a4' | 'letter'
  orientation?: 'portrait' | 'landscape'
  quality?: number
  filename?: string
  margin?: number
}

class PDFService {
  async generatePDFFromElement(element: HTMLElement, options: PDFOptions = {}): Promise<void> {
    const {
      format = 'a4',
      orientation = 'portrait',
      quality = 2,
      filename = 'resume',
      margin = 10
    } = options

    try {
      // Show loading state
      this.showLoadingState()

      // Create canvas from HTML element
      const canvas = await html2canvas(element, {
        scale: quality,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      })

      // Get canvas dimensions
      const imgData = canvas.toDataURL('image/png')
      const imgWidth = canvas.width
      const imgHeight = canvas.height

      // Calculate PDF dimensions
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format
      })

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()

      // Calculate image dimensions to fit PDF
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      const imgY = margin

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)

      // Save PDF
      pdf.save(`${filename}.pdf`)

      // Hide loading state
      this.hideLoadingState()

    } catch (error) {
      console.error('Error generating PDF:', error)
      this.hideLoadingState()
      throw new Error('Failed to generate PDF')
    }
  }

  async generatePDFFromData(cvData: CVData, options: PDFOptions = {}): Promise<void> {
    const {
      format = 'a4',
      orientation = 'portrait',
      filename = 'resume'
    } = options

    try {
      // Show loading state
      this.showLoadingState()

      // Create temporary container for CV data
      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.top = '-9999px'
      container.style.width = '210mm' // A4 width
      container.style.padding = '20mm'
      container.style.backgroundColor = '#ffffff'
      container.style.fontFamily = cvData.fontFamily || 'Inter'
      
      // Generate HTML content from CV data
      container.innerHTML = this.generateCVHTML(cvData)
      
      document.body.appendChild(container)

      // Generate PDF from the container
      await this.generatePDFFromElement(container, options)

      // Clean up
      document.body.removeChild(container)

    } catch (error) {
      console.error('Error generating PDF from data:', error)
      this.hideLoadingState()
      throw new Error('Failed to generate PDF from data')
    }
  }

  private generateCVHTML(cvData: CVData): string {
    return `
      <div style="font-family: ${cvData.fontFamily || 'Inter'}; color: #333;">
        <!-- Header Section -->
        <header style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid ${cvData.themeColor}; padding-bottom: 20px;">
          <h1 style="font-size: ${cvData.fullNameSize || '32px'}; margin: 0; color: ${cvData.themeColor};">
            ${cvData.fullName}
          </h1>
          ${cvData.cvTitle ? `<h2 style="font-size: ${cvData.cvTitleSize || '16px'}; margin: 5px 0; color: #666;">${cvData.cvTitle}</h2>` : ''}
          <div style="font-size: ${cvData.contactInfoSize || '12px'}; margin-top: 10px;">
            ${cvData.mobile ? `<span>${cvData.mobile}</span>` : ''}
            ${cvData.email ? `<span> | ${cvData.email}</span>` : ''}
            ${cvData.location ? `<span> | ${cvData.location}</span>` : ''}
          </div>
        </header>

        <!-- Objective/Mission/Goal Section -->
        ${(cvData.objective || cvData.mission || cvData.goal) ? `
        <section style="margin-bottom: 20px;">
          ${cvData.objective ? `<p><strong>Objective:</strong> ${cvData.objective}</p>` : ''}
          ${cvData.mission ? `<p><strong>Mission:</strong> ${cvData.mission}</p>` : ''}
          ${cvData.goal ? `<p><strong>Goal:</strong> ${cvData.goal}</p>` : ''}
        </section>
        ` : ''}

        <!-- Experience Section -->
        ${cvData.experience.length > 0 ? `
        <section style="margin-bottom: 20px;">
          <h2 style="color: ${cvData.themeColor}; border-bottom: 1px solid ${cvData.themeColor}; padding-bottom: 5px;">
            ${cvData.experienceTitle || 'Work Experience'}
          </h2>
          ${cvData.experience.map(exp => `
            <div style="margin-bottom: 15px;">
              <h3 style="margin: 0; font-size: 16px;">${exp.position} at ${exp.company}</h3>
              <p style="margin: 2px 0; font-size: 14px; color: #666;">
                ${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}
              </p>
              <p style="margin: 5px 0; font-size: 14px;">${exp.description}</p>
            </div>
          `).join('')}
        </section>
        ` : ''}

        <!-- Education Section -->
        ${cvData.education.length > 0 ? `
        <section style="margin-bottom: 20px;">
          <h2 style="color: ${cvData.themeColor}; border-bottom: 1px solid ${cvData.themeColor}; padding-bottom: 5px;">
            ${cvData.educationTitle || 'Education'}
          </h2>
          ${cvData.education.map(edu => `
            <div style="margin-bottom: 10px;">
              <h3 style="margin: 0; font-size: 16px;">${edu.degree} at ${edu.school}</h3>
              <p style="margin: 2px 0; font-size: 14px; color: #666;">${edu.year}</p>
              <p style="margin: 5px 0; font-size: 14px;">${edu.description}</p>
            </div>
          `).join('')}
        </section>
        ` : ''}

        <!-- Skills Section -->
        ${cvData.skills.length > 0 ? `
        <section style="margin-bottom: 20px;">
          <h2 style="color: ${cvData.themeColor}; border-bottom: 1px solid ${cvData.themeColor}; padding-bottom: 5px;">
            ${cvData.skillsTitle || 'Skills'}
          </h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${cvData.skills.map(skill => `
              <span style="background: ${cvData.themeColor}20; color: ${cvData.themeColor}; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
                ${skill}
              </span>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Tools Section -->
        ${cvData.toolsEnabled && cvData.toolsList.length > 0 ? `
        <section style="margin-bottom: 20px;">
          <h2 style="color: ${cvData.themeColor}; border-bottom: 1px solid ${cvData.themeColor}; padding-bottom: 5px;">
            ${cvData.toolsTitle || 'Software Proficiency'}
          </h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${cvData.toolsList.map(tool => `
              <span style="background: #f0f0f0; color: #333; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
                ${tool}
              </span>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Trainings Section -->
        ${cvData.trainings.length > 0 ? `
        <section style="margin-bottom: 20px;">
          <h2 style="color: ${cvData.themeColor}; border-bottom: 1px solid ${cvData.themeColor}; padding-bottom: 5px;">
            Trainings & Certifications
          </h2>
          ${cvData.trainings.map(training => `
            <div style="margin-bottom: 10px;">
              <h3 style="margin: 0; font-size: 16px;">${training.name}</h3>
              <p style="margin: 2px 0; font-size: 14px; color: #666;">${training.provider} - ${training.year}</p>
              <p style="margin: 5px 0; font-size: 14px;">${training.description}</p>
            </div>
          `).join('')}
        </section>
        ` : ''}

        <!-- References Section -->
        ${cvData.referencesEnabled && cvData.references.length > 0 ? `
        <section style="margin-bottom: 20px;">
          <h2 style="color: ${cvData.themeColor}; border-bottom: 1px solid ${cvData.themeColor}; padding-bottom: 5px;">
            ${cvData.referencesTitle || 'References'}
          </h2>
          ${cvData.references.map(ref => `
            <div style="margin-bottom: 10px;">
              <h3 style="margin: 0; font-size: 16px;">${ref.name}</h3>
              <p style="margin: 2px 0; font-size: 14px; color: #666;">${ref.position} at ${ref.company}</p>
              <p style="margin: 2px 0; font-size: 14px; color: #666;">${ref.contact}</p>
            </div>
          `).join('')}
        </section>
        ` : ''}

        <!-- Footer -->
        ${cvData.footerQuote ? `
        <footer style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; font-size: ${cvData.footerTextSize || '12px'}; color: #666;">
          <p>"${cvData.footerQuote}"</p>
        </footer>
        ` : ''}
      </div>
    `
  }

  private showLoadingState(): void {
    const loadingEl = document.createElement('div')
    loadingEl.id = 'pdf-loading-overlay'
    loadingEl.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      color: white;
      font-size: 18px;
    `
    loadingEl.innerHTML = `
      <div style="text-align: center;">
        <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 10px;"></div>
        <p>Generating PDF...</p>
      </div>
      <style>
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    `
    document.body.appendChild(loadingEl)
  }

  private hideLoadingState(): void {
    const loadingEl = document.getElementById('pdf-loading-overlay')
    if (loadingEl) {
      document.body.removeChild(loadingEl)
    }
  }

  async downloadResume(elementId: string, filename?: string): Promise<void> {
    const element = document.getElementById(elementId)
    if (!element) {
      throw new Error(`Element with id "${elementId}" not found`)
    }

    await this.generatePDFFromElement(element, { filename: filename || 'resume' })
  }

  async shareResume(elementId: string): Promise<string> {
    const element = document.getElementById(elementId)
    if (!element) {
      throw new Error(`Element with id "${elementId}" not found`)
    }

    // Generate PDF as blob
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    })

    const pdf = new jsPDF()
    const imgData = canvas.toDataURL('image/png')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = canvas.width
    const imgHeight = canvas.height
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
    const imgX = (pdfWidth - imgWidth * ratio) / 2
    const imgY = 10

    pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)

    // Convert to blob
    const pdfBlob = pdf.output('blob')
    
    // Create shareable link (in a real app, you'd upload to cloud storage)
    return URL.createObjectURL(pdfBlob)
  }
}

export const pdfService = new PDFService()
export default pdfService
