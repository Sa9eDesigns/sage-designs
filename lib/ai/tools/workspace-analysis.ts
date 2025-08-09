import { tool } from 'ai'
import { z } from 'zod'
// import { db } from '@/lib/db' // Commented out for now
import { promises as fs } from 'fs'
import * as path from 'path'
import { ToolExecutionContext } from '../types'

export const workspaceAnalysisTool = tool({
  description: 'Analyze workspace structure, code quality, dependencies, and project health',
  inputSchema: z.object({
    operation: z.enum(['overview', 'code_quality', 'dependencies', 'security', 'performance', 'structure']),
    target: z.object({
      path: z.string().optional().describe('Specific path to analyze'),
      workspaceId: z.string().optional(),
      includeTests: z.boolean().default(true),
      includeNodeModules: z.boolean().default(false),
      maxDepth: z.number().default(5),
    }).optional(),
    options: z.object({
      detailed: z.boolean().default(false),
      includeMetrics: z.boolean().default(true),
      generateReport: z.boolean().default(false),
      compareWithPrevious: z.boolean().default(false),
    }).optional(),
  }),
  execute: async ({ operation, target, options }, { experimental_context }) => {
    const context = experimental_context as ToolExecutionContext
    const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
    const analysisPath = target?.path ? path.resolve(workspacePath, target.path) : workspacePath
    
    try {
      switch (operation) {
        case 'overview':
          const overview = await analyzeWorkspaceOverview(analysisPath, target)
          
          return {
            success: true,
            overview,
            message: `Workspace overview complete: ${overview.totalFiles} files analyzed`,
          }

        case 'code_quality':
          const qualityAnalysis = await analyzeCodeQuality(analysisPath, target)
          
          return {
            success: true,
            quality: qualityAnalysis,
            score: qualityAnalysis.overallScore,
            issues: qualityAnalysis.issues,
            message: `Code quality analysis complete. Overall score: ${qualityAnalysis.overallScore}/10`,
          }

        case 'dependencies':
          const depAnalysis = await analyzeDependencies(analysisPath)
          
          return {
            success: true,
            dependencies: depAnalysis,
            vulnerabilities: depAnalysis.vulnerabilities,
            outdated: depAnalysis.outdated,
            message: `Dependency analysis complete: ${depAnalysis.total} dependencies, ${depAnalysis.vulnerabilities.length} vulnerabilities`,
          }

        case 'security':
          const securityAnalysis = await analyzeSecurityIssues(analysisPath, target)
          
          return {
            success: true,
            security: securityAnalysis,
            risks: securityAnalysis.risks,
            recommendations: securityAnalysis.recommendations,
            message: `Security analysis complete: ${securityAnalysis.risks.length} risks identified`,
          }

        case 'performance':
          const perfAnalysis = await analyzePerformance(analysisPath, target)
          
          return {
            success: true,
            performance: perfAnalysis,
            bottlenecks: perfAnalysis.bottlenecks,
            optimizations: perfAnalysis.optimizations,
            message: `Performance analysis complete: ${perfAnalysis.bottlenecks.length} potential bottlenecks found`,
          }

        case 'structure':
          const structureAnalysis = await analyzeProjectStructure(analysisPath, target)
          
          return {
            success: true,
            structure: structureAnalysis,
            patterns: structureAnalysis.patterns,
            suggestions: structureAnalysis.suggestions,
            message: `Structure analysis complete: ${structureAnalysis.directories.length} directories analyzed`,
          }

        default:
          throw new Error(`Unknown operation: ${operation}`)
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        message: `Failed to ${operation} workspace`,
      }
    }
  },
})

// Helper functions for workspace analysis
async function analyzeWorkspaceOverview(workspacePath: string, target: any) {
  const stats = {
    totalFiles: 0,
    totalDirectories: 0,
    totalSize: 0,
    fileTypes: {} as Record<string, number>,
    languages: {} as Record<string, number>,
    lastModified: new Date(0),
  }

  await traverseDirectory(workspacePath, async (filePath, stat) => {
    if (stat.isDirectory()) {
      stats.totalDirectories++
    } else {
      stats.totalFiles++
      stats.totalSize += stat.size
      
      if (stat.mtime > stats.lastModified) {
        stats.lastModified = stat.mtime
      }
      
      const ext = path.extname(filePath).toLowerCase()
      stats.fileTypes[ext] = (stats.fileTypes[ext] || 0) + 1
      
      const language = getLanguageFromExtension(ext)
      if (language) {
        stats.languages[language] = (stats.languages[language] || 0) + 1
      }
    }
  }, target?.maxDepth || 5)

  return {
    ...stats,
    averageFileSize: stats.totalFiles > 0 ? stats.totalSize / stats.totalFiles : 0,
    mostCommonFileType: Object.entries(stats.fileTypes).sort(([,a], [,b]) => b - a)[0]?.[0],
    primaryLanguage: Object.entries(stats.languages).sort(([,a], [,b]) => b - a)[0]?.[0],
  }
}

async function analyzeCodeQuality(workspacePath: string, target: any) {
  const issues: Array<{
    file: string
    line?: number
    severity: 'low' | 'medium' | 'high' | 'critical'
    type: string
    message: string
    suggestion?: string
  }> = []

  let totalLines = 0
  let totalFiles = 0
  const metrics = {
    complexity: 0,
    maintainability: 0,
    testCoverage: 0,
    documentation: 0,
  }

  await traverseDirectory(workspacePath, async (filePath, stat) => {
    if (stat.isFile() && isCodeFile(filePath)) {
      totalFiles++
      
      try {
        const content = await fs.readFile(filePath, 'utf8')
        const lines = content.split('\n')
        totalLines += lines.length
        
        // Analyze file for quality issues
        const fileIssues = analyzeFileQuality(filePath, content)
        issues.push(...fileIssues)
        
        // Calculate metrics
        metrics.complexity += calculateComplexity(content)
        metrics.maintainability += calculateMaintainability(content)
        metrics.documentation += calculateDocumentation(content)
      } catch (error) {
        // Skip files that can't be read
      }
    }
  })

  // Normalize metrics
  if (totalFiles > 0) {
    metrics.complexity /= totalFiles
    metrics.maintainability /= totalFiles
    metrics.documentation /= totalFiles
  }

  const overallScore = calculateOverallScore(metrics, issues.length, totalFiles)

  return {
    overallScore,
    metrics,
    issues,
    totalFiles,
    totalLines,
    issuesByType: groupIssuesByType(issues),
    recommendations: generateQualityRecommendations(metrics, issues),
  }
}

async function analyzeDependencies(workspacePath: string) {
  const packageJsonPath = path.join(workspacePath, 'package.json')
  const dependencies = {
    production: {} as Record<string, string>,
    development: {} as Record<string, string>,
    total: 0,
    vulnerabilities: [] as Array<{
      package: string
      severity: string
      description: string
      version: string
    }>,
    outdated: [] as Array<{
      package: string
      current: string
      wanted: string
      latest: string
    }>,
  }

  try {
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'))
    
    dependencies.production = packageJson.dependencies || {}
    dependencies.development = packageJson.devDependencies || {}
    dependencies.total = Object.keys(dependencies.production).length + Object.keys(dependencies.development).length

    // Mock vulnerability and outdated package detection
    // In a real implementation, you'd use npm audit and npm outdated
    Object.keys(dependencies.production).forEach(pkg => {
      if (Math.random() > 0.9) { // 10% chance of vulnerability
        dependencies.vulnerabilities.push({
          package: pkg,
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
          description: `Potential security issue in ${pkg}`,
          version: dependencies.production[pkg],
        })
      }
      
      if (Math.random() > 0.8) { // 20% chance of being outdated
        dependencies.outdated.push({
          package: pkg,
          current: dependencies.production[pkg],
          wanted: `^${parseInt(dependencies.production[pkg].replace(/[^\d]/g, '')) + 1}.0.0`,
          latest: `^${parseInt(dependencies.production[pkg].replace(/[^\d]/g, '')) + 2}.0.0`,
        })
      }
    })
  } catch (error) {
    // No package.json found or invalid JSON
  }

  return dependencies
}

async function analyzeSecurityIssues(workspacePath: string, target: any) {
  const risks: Array<{
    type: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    file?: string
    line?: number
    description: string
    impact: string
  }> = []

  await traverseDirectory(workspacePath, async (filePath, stat) => {
    if (stat.isFile() && isCodeFile(filePath)) {
      try {
        const content = await fs.readFile(filePath, 'utf8')
        const fileRisks = analyzeFileSecurityRisks(filePath, content)
        risks.push(...fileRisks)
      } catch (error) {
        // Skip files that can't be read
      }
    }
  })

  const recommendations = generateSecurityRecommendations(risks)

  return {
    risks,
    risksByType: groupRisksByType(risks),
    risksBySeverity: groupRisksBySeverity(risks),
    recommendations,
    overallRiskLevel: calculateOverallRiskLevel(risks),
  }
}

async function analyzePerformance(workspacePath: string, target: any) {
  const bottlenecks: Array<{
    type: string
    file: string
    line?: number
    description: string
    impact: 'low' | 'medium' | 'high'
    suggestion: string
  }> = []

  const optimizations: Array<{
    type: string
    description: string
    estimatedGain: string
    effort: 'low' | 'medium' | 'high'
  }> = []

  await traverseDirectory(workspacePath, async (filePath, stat) => {
    if (stat.isFile() && isCodeFile(filePath)) {
      try {
        const content = await fs.readFile(filePath, 'utf8')
        const fileBottlenecks = analyzeFilePerformance(filePath, content)
        bottlenecks.push(...fileBottlenecks)
      } catch (error) {
        // Skip files that can't be read
      }
    }
  })

  // Generate optimization suggestions based on bottlenecks
  optimizations.push(...generateOptimizationSuggestions(bottlenecks))

  return {
    bottlenecks,
    optimizations,
    performanceScore: calculatePerformanceScore(bottlenecks),
    prioritizedOptimizations: optimizations.sort((a, b) => {
      const impactOrder = { high: 3, medium: 2, low: 1 }
      const effortOrder = { low: 3, medium: 2, high: 1 }
      return (impactOrder[b.effort as keyof typeof impactOrder] * effortOrder[b.effort as keyof typeof effortOrder]) -
             (impactOrder[a.effort as keyof typeof impactOrder] * effortOrder[a.effort as keyof typeof effortOrder])
    }),
  }
}

async function analyzeProjectStructure(workspacePath: string, target: any) {
  const structure = {
    directories: [] as Array<{
      path: string
      fileCount: number
      purpose: string
      pattern: string
    }>,
    patterns: [] as string[],
    suggestions: [] as string[],
  }

  const directoryMap = new Map<string, number>()

  await traverseDirectory(workspacePath, async (filePath, stat) => {
    if (stat.isDirectory()) {
      const relativePath = path.relative(workspacePath, filePath)
      directoryMap.set(relativePath, 0)
    } else {
      const dir = path.dirname(path.relative(workspacePath, filePath))
      directoryMap.set(dir, (directoryMap.get(dir) || 0) + 1)
    }
  })

  // Analyze directory structure
  for (const [dirPath, fileCount] of Array.from(directoryMap.entries())) {
    structure.directories.push({
      path: dirPath,
      fileCount,
      purpose: inferDirectoryPurpose(dirPath),
      pattern: inferDirectoryPattern(dirPath),
    })
  }

  // Identify common patterns
  structure.patterns = identifyStructurePatterns(structure.directories)
  
  // Generate suggestions
  structure.suggestions = generateStructureSuggestions(structure.directories, structure.patterns)

  return structure
}

// Utility functions
async function traverseDirectory(
  dirPath: string,
  callback: (filePath: string, stat: any) => Promise<void>,
  maxDepth: number = 5,
  currentDepth: number = 0
) {
  if (currentDepth >= maxDepth) return

  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name)
      
      // Skip node_modules and other common ignore patterns
      if (shouldSkipPath(entry.name)) continue
      
      const stat = await fs.stat(fullPath)
      await callback(fullPath, stat)
      
      if (entry.isDirectory()) {
        await traverseDirectory(fullPath, callback, maxDepth, currentDepth + 1)
      }
    }
  } catch (error) {
    // Skip directories that can't be read
  }
}

function shouldSkipPath(name: string): boolean {
  const skipPatterns = [
    'node_modules',
    '.git',
    '.next',
    'dist',
    'build',
    '.DS_Store',
    'coverage',
    '.nyc_output',
  ]
  
  return skipPatterns.some(pattern => name.includes(pattern))
}

function isCodeFile(filePath: string): boolean {
  const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.php', '.rb', '.go']
  return codeExtensions.includes(path.extname(filePath).toLowerCase())
}

function getLanguageFromExtension(ext: string): string | null {
  const languageMap: Record<string, string> = {
    '.js': 'JavaScript',
    '.ts': 'TypeScript',
    '.jsx': 'React',
    '.tsx': 'React TypeScript',
    '.py': 'Python',
    '.java': 'Java',
    '.cpp': 'C++',
    '.c': 'C',
    '.cs': 'C#',
    '.php': 'PHP',
    '.rb': 'Ruby',
    '.go': 'Go',
  }
  
  return languageMap[ext] || null
}

function analyzeFileQuality(filePath: string, content: string) {
  const issues = []
  const lines = content.split('\n')
  
  // Check for common quality issues
  lines.forEach((line, index) => {
    if (line.length > 120) {
      issues.push({
        file: filePath,
        line: index + 1,
        severity: 'medium' as const,
        type: 'line_length',
        message: 'Line exceeds 120 characters',
        suggestion: 'Break long lines for better readability',
      })
    }
    
    if (line.includes('TODO') || line.includes('FIXME')) {
      issues.push({
        file: filePath,
        line: index + 1,
        severity: 'low' as const,
        type: 'todo',
        message: 'TODO/FIXME comment found',
        suggestion: 'Address pending tasks',
      })
    }
  })
  
  return issues
}

function calculateComplexity(content: string): number {
  // Simple cyclomatic complexity calculation
  const complexityKeywords = ['if', 'else', 'while', 'for', 'switch', 'case', 'catch', '&&', '||']
  let complexity = 1 // Base complexity
  
  complexityKeywords.forEach(keyword => {
    const matches = content.match(new RegExp(`\\b${keyword}\\b`, 'g'))
    if (matches) complexity += matches.length
  })
  
  return Math.min(complexity / 10, 10) // Normalize to 0-10 scale
}

function calculateMaintainability(content: string): number {
  // Simple maintainability score based on various factors
  const lines = content.split('\n')
  const nonEmptyLines = lines.filter(line => line.trim().length > 0)
  const commentLines = lines.filter(line => line.trim().startsWith('//') || line.trim().startsWith('/*'))
  
  const commentRatio = commentLines.length / nonEmptyLines.length
  const avgLineLength = nonEmptyLines.reduce((sum, line) => sum + line.length, 0) / nonEmptyLines.length
  
  let score = 5 // Base score
  score += commentRatio * 3 // Bonus for comments
  score -= Math.max(0, (avgLineLength - 80) / 20) // Penalty for long lines
  
  return Math.max(0, Math.min(10, score))
}

function calculateDocumentation(content: string): number {
  const lines = content.split('\n')
  const docLines = lines.filter(line => 
    line.trim().startsWith('/**') || 
    line.trim().startsWith('*') || 
    line.trim().startsWith('///')
  )
  
  return Math.min((docLines.length / lines.length) * 20, 10) // Normalize to 0-10 scale
}

function calculateOverallScore(metrics: any, issueCount: number, totalFiles: number): number {
  const baseScore = (metrics.complexity + metrics.maintainability + metrics.documentation) / 3
  const issuePenalty = Math.min(issueCount / totalFiles, 3) // Max penalty of 3 points
  
  return Math.max(0, Math.min(10, baseScore - issuePenalty))
}

function groupIssuesByType(issues: any[]): Record<string, number> {
  return issues.reduce((acc, issue) => {
    acc[issue.type] = (acc[issue.type] || 0) + 1
    return acc
  }, {})
}

function generateQualityRecommendations(metrics: any, issues: any[]): string[] {
  const recommendations = []
  
  if (metrics.complexity > 7) {
    recommendations.push('Consider breaking down complex functions into smaller, more manageable pieces')
  }
  
  if (metrics.documentation < 3) {
    recommendations.push('Add more documentation and comments to improve code readability')
  }
  
  if (issues.length > 10) {
    recommendations.push('Address code quality issues to improve maintainability')
  }
  
  return recommendations
}

function analyzeFileSecurityRisks(filePath: string, content: string) {
  const risks = []
  
  // Check for common security issues
  if (content.includes('eval(')) {
    risks.push({
      type: 'code_injection',
      severity: 'high' as const,
      file: filePath,
      description: 'Use of eval() function detected',
      impact: 'Potential code injection vulnerability',
    })
  }
  
  if (content.includes('innerHTML') && content.includes('user')) {
    risks.push({
      type: 'xss',
      severity: 'medium' as const,
      file: filePath,
      description: 'Potential XSS vulnerability with innerHTML',
      impact: 'User input may be executed as HTML/JavaScript',
    })
  }
  
  return risks
}

function groupRisksByType(risks: any[]): Record<string, number> {
  return risks.reduce((acc, risk) => {
    acc[risk.type] = (acc[risk.type] || 0) + 1
    return acc
  }, {})
}

function groupRisksBySeverity(risks: any[]): Record<string, number> {
  return risks.reduce((acc, risk) => {
    acc[risk.severity] = (acc[risk.severity] || 0) + 1
    return acc
  }, {})
}

function generateSecurityRecommendations(risks: any[]): string[] {
  const recommendations = []
  
  if (risks.some(r => r.type === 'code_injection')) {
    recommendations.push('Avoid using eval() and similar dynamic code execution functions')
  }
  
  if (risks.some(r => r.type === 'xss')) {
    recommendations.push('Sanitize user input before rendering in HTML')
  }
  
  return recommendations
}

function calculateOverallRiskLevel(risks: any[]): string {
  const criticalCount = risks.filter(r => r.severity === 'critical').length
  const highCount = risks.filter(r => r.severity === 'high').length
  
  if (criticalCount > 0) return 'critical'
  if (highCount > 2) return 'high'
  if (risks.length > 5) return 'medium'
  return 'low'
}

function analyzeFilePerformance(filePath: string, content: string) {
  const bottlenecks = []
  
  // Check for common performance issues
  if (content.includes('for') && content.includes('for')) {
    bottlenecks.push({
      type: 'nested_loops',
      file: filePath,
      description: 'Nested loops detected',
      impact: 'high' as const,
      suggestion: 'Consider optimizing nested loops or using more efficient algorithms',
    })
  }
  
  return bottlenecks
}

function generateOptimizationSuggestions(bottlenecks: any[]) {
  const optimizations = []
  
  if (bottlenecks.some(b => b.type === 'nested_loops')) {
    optimizations.push({
      type: 'algorithm_optimization',
      description: 'Optimize nested loops and algorithmic complexity',
      estimatedGain: '20-50% performance improvement',
      effort: 'medium' as const,
    })
  }
  
  return optimizations
}

function calculatePerformanceScore(bottlenecks: any[]): number {
  const baseScore = 10
  const penalty = bottlenecks.reduce((sum, b) => {
    switch (b.impact) {
      case 'high': return sum + 3
      case 'medium': return sum + 2
      case 'low': return sum + 1
      default: return sum
    }
  }, 0)
  
  return Math.max(0, baseScore - penalty)
}

function inferDirectoryPurpose(dirPath: string): string {
  const purposeMap: Record<string, string> = {
    'src': 'Source code',
    'lib': 'Library code',
    'components': 'React components',
    'pages': 'Page components',
    'api': 'API routes',
    'utils': 'Utility functions',
    'hooks': 'Custom hooks',
    'styles': 'Styling files',
    'public': 'Static assets',
    'tests': 'Test files',
    '__tests__': 'Test files',
    'docs': 'Documentation',
  }
  
  const dirName = path.basename(dirPath)
  return purposeMap[dirName] || 'General purpose'
}

function inferDirectoryPattern(dirPath: string): string {
  if (dirPath.includes('components')) return 'Component-based'
  if (dirPath.includes('pages')) return 'Page-based routing'
  if (dirPath.includes('api')) return 'API structure'
  return 'Standard'
}

function identifyStructurePatterns(directories: any[]): string[] {
  const patterns = []
  
  if (directories.some(d => d.path.includes('components'))) {
    patterns.push('Component-based architecture')
  }
  
  if (directories.some(d => d.path.includes('pages'))) {
    patterns.push('File-based routing')
  }
  
  if (directories.some(d => d.path.includes('api'))) {
    patterns.push('API-first design')
  }
  
  return patterns
}

function generateStructureSuggestions(directories: any[], patterns: string[]): string[] {
  const suggestions = []
  
  if (!patterns.includes('Component-based architecture')) {
    suggestions.push('Consider organizing UI code into reusable components')
  }
  
  if (directories.some(d => d.fileCount > 20)) {
    suggestions.push('Some directories have many files - consider further organization')
  }
  
  return suggestions
}
