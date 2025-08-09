import { JSDOM } from 'jsdom'
import { Readability } from '@mozilla/readability'
import { WebPageMetadata, WebLink, WebImage, StructuredData } from './types'

export class ContentExtractor {
  extractCleanText(html: string): string {
    const dom = new JSDOM(html)
    const document = dom.window.document

    // Remove script and style elements
    const scripts = document.querySelectorAll('script, style, noscript')
    scripts.forEach(el => el.remove())

    // Get text content and clean it up
    const textContent = document.body?.textContent || ''
    
    return textContent
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/\n\s*\n/g, '\n') // Remove empty lines
      .trim()
  }

  extractMainContent(html: string): string {
    try {
      const dom = new JSDOM(html)
      const document = dom.window.document
      
      // Use Mozilla's Readability to extract main content
      const reader = new Readability(document)
      const article = reader.parse()
      
      if (article) {
        return article.textContent.trim()
      }
      
      // Fallback to basic text extraction
      return this.extractCleanText(html)
    } catch (error) {
      console.error('Error extracting main content:', error)
      return this.extractCleanText(html)
    }
  }

  extractMetadata(html: string): WebPageMetadata {
    const dom = new JSDOM(html)
    const document = dom.window.document

    const getMetaContent = (name: string): string | undefined => {
      const meta = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
      return meta?.getAttribute('content') || undefined
    }

    const getMetaContentByProperty = (property: string): string | undefined => {
      const meta = document.querySelector(`meta[property="${property}"]`)
      return meta?.getAttribute('content') || undefined
    }

    const parseDate = (dateString?: string): Date | undefined => {
      if (!dateString) return undefined
      const date = new Date(dateString)
      return isNaN(date.getTime()) ? undefined : date
    }

    return {
      description: getMetaContent('description'),
      keywords: getMetaContent('keywords')?.split(',').map(k => k.trim()),
      author: getMetaContent('author'),
      publishedDate: parseDate(getMetaContent('article:published_time')),
      modifiedDate: parseDate(getMetaContent('article:modified_time')),
      language: document.documentElement.lang || getMetaContent('language'),
      charset: document.characterSet,
      viewport: getMetaContent('viewport'),
      robots: getMetaContent('robots'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      ogTitle: getMetaContentByProperty('og:title'),
      ogDescription: getMetaContentByProperty('og:description'),
      ogImage: getMetaContentByProperty('og:image'),
      twitterCard: getMetaContent('twitter:card'),
      schema: this.extractSchemaData(document),
    }
  }

  extractLinks(html: string, baseUrl?: string): WebLink[] {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const links: WebLink[] = []

    const anchorElements = document.querySelectorAll('a[href]')
    
    anchorElements.forEach(anchor => {
      const href = anchor.getAttribute('href')
      const text = anchor.textContent?.trim()
      const rel = anchor.getAttribute('rel')
      
      if (href && text) {
        let url = href
        
        // Convert relative URLs to absolute if baseUrl is provided
        if (baseUrl && !href.startsWith('http')) {
          try {
            url = new URL(href, baseUrl).href
          } catch (error) {
            // Skip invalid URLs
            return
          }
        }

        const isExternal = baseUrl ? !url.startsWith(new URL(baseUrl).origin) : href.startsWith('http')
        
        links.push({
          text,
          url,
          type: isExternal ? 'external' : 'internal',
          rel: rel || undefined,
        })
      }
    })

    return links
  }

  extractImages(html: string, baseUrl?: string): WebImage[] {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const images: WebImage[] = []

    const imgElements = document.querySelectorAll('img[src]')
    
    imgElements.forEach(img => {
      const src = img.getAttribute('src')
      const alt = img.getAttribute('alt')
      const title = img.getAttribute('title')
      const width = img.getAttribute('width')
      const height = img.getAttribute('height')
      
      if (src) {
        let url = src
        
        // Convert relative URLs to absolute if baseUrl is provided
        if (baseUrl && !src.startsWith('http') && !src.startsWith('data:')) {
          try {
            url = new URL(src, baseUrl).href
          } catch (error) {
            // Skip invalid URLs
            return
          }
        }

        images.push({
          src: url,
          alt: alt || undefined,
          title: title || undefined,
          width: width ? parseInt(width) : undefined,
          height: height ? parseInt(height) : undefined,
        })
      }
    })

    return images
  }

  extractStructuredData(html: string): StructuredData[] {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const structuredData: StructuredData[] = []

    // Extract JSON-LD structured data
    const jsonLdElements = document.querySelectorAll('script[type="application/ld+json"]')
    
    jsonLdElements.forEach(script => {
      try {
        const data = JSON.parse(script.textContent || '')
        structuredData.push({
          type: 'json-ld',
          data,
        })
      } catch (error) {
        console.error('Error parsing JSON-LD:', error)
      }
    })

    // Extract microdata
    const microdataElements = document.querySelectorAll('[itemscope]')
    
    microdataElements.forEach(element => {
      try {
        const data = this.extractMicrodataFromElement(element as Element)
        if (data) {
          structuredData.push({
            type: 'microdata',
            data,
          })
        }
      } catch (error) {
        console.error('Error extracting microdata:', error)
      }
    })

    return structuredData
  }

  private extractSchemaData(document: Document): any[] {
    const schemas: any[] = []
    
    // Extract JSON-LD schemas
    const jsonLdElements = document.querySelectorAll('script[type="application/ld+json"]')
    
    jsonLdElements.forEach(script => {
      try {
        const data = JSON.parse(script.textContent || '')
        schemas.push(data)
      } catch (error) {
        // Ignore invalid JSON
      }
    })

    return schemas
  }

  private extractMicrodataFromElement(element: Element): any {
    const data: any = {}
    
    const itemType = element.getAttribute('itemtype')
    if (itemType) {
      data['@type'] = itemType
    }

    const properties = element.querySelectorAll('[itemprop]')
    
    properties.forEach(prop => {
      const propName = prop.getAttribute('itemprop')
      if (!propName) return

      let value: any

      if (prop.hasAttribute('itemscope')) {
        // Nested microdata
        value = this.extractMicrodataFromElement(prop)
      } else if (prop.tagName === 'META') {
        value = prop.getAttribute('content')
      } else if (prop.tagName === 'TIME') {
        value = prop.getAttribute('datetime') || prop.textContent
      } else if (prop.tagName === 'A' || prop.tagName === 'LINK') {
        value = prop.getAttribute('href')
      } else if (prop.tagName === 'IMG') {
        value = prop.getAttribute('src')
      } else {
        value = prop.textContent?.trim()
      }

      if (value !== undefined && value !== '') {
        if (data[propName]) {
          // Handle multiple values
          if (Array.isArray(data[propName])) {
            data[propName].push(value)
          } else {
            data[propName] = [data[propName], value]
          }
        } else {
          data[propName] = value
        }
      }
    })

    return Object.keys(data).length > 0 ? data : null
  }

  extractTableData(html: string): Array<Record<string, string>> {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const tables: Array<Record<string, string>> = []

    const tableElements = document.querySelectorAll('table')
    
    tableElements.forEach(table => {
      const rows = table.querySelectorAll('tr')
      if (rows.length === 0) return

      // Get headers from first row or thead
      const headerRow = table.querySelector('thead tr') || rows[0]
      const headers: string[] = []
      
      headerRow.querySelectorAll('th, td').forEach(cell => {
        headers.push(cell.textContent?.trim() || '')
      })

      if (headers.length === 0) return

      // Extract data rows
      const dataRows = table.querySelector('thead') ? 
        table.querySelectorAll('tbody tr') : 
        Array.from(rows).slice(1)

      dataRows.forEach(row => {
        const cells = row.querySelectorAll('td, th')
        const rowData: Record<string, string> = {}

        cells.forEach((cell, index) => {
          if (headers[index]) {
            rowData[headers[index]] = cell.textContent?.trim() || ''
          }
        })

        if (Object.keys(rowData).length > 0) {
          tables.push(rowData)
        }
      })
    })

    return tables
  }

  extractFormData(html: string): Array<{
    action?: string
    method?: string
    fields: Array<{
      name: string
      type: string
      label?: string
      required?: boolean
      options?: string[]
    }>
  }> {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const forms: any[] = []

    const formElements = document.querySelectorAll('form')
    
    formElements.forEach(form => {
      const formData = {
        action: form.getAttribute('action') || undefined,
        method: form.getAttribute('method') || 'GET',
        fields: [] as any[],
      }

      const inputs = form.querySelectorAll('input, select, textarea')
      
      inputs.forEach(input => {
        const name = input.getAttribute('name')
        const type = input.getAttribute('type') || input.tagName.toLowerCase()
        
        if (name) {
          const field: any = {
            name,
            type,
            required: input.hasAttribute('required'),
          }

          // Get label
          const label = form.querySelector(`label[for="${input.id}"]`) ||
                       input.closest('label')
          if (label) {
            field.label = label.textContent?.trim()
          }

          // Get options for select elements
          if (input.tagName === 'SELECT') {
            const options = input.querySelectorAll('option')
            field.options = Array.from(options).map(option => 
              option.textContent?.trim() || ''
            ).filter(Boolean)
          }

          formData.fields.push(field)
        }
      })

      if (formData.fields.length > 0) {
        forms.push(formData)
      }
    })

    return forms
  }
}
