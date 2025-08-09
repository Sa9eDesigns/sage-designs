'use client'

import { 
  Folder, 
  FolderOpen, 
  File, 
  FileText, 
  FileCode, 
  FileImage, 
  FileVideo, 
  FileAudio,
  FileArchive,
  Settings,
  Database,
  Globe,
  Palette,
  Package,
  Lock,
  Key,
  GitBranch,
  Terminal
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { FileIconProps } from './types'

const FILE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  // Code files
  'js': FileCode,
  'jsx': FileCode,
  'ts': FileCode,
  'tsx': FileCode,
  'py': FileCode,
  'java': FileCode,
  'cpp': FileCode,
  'c': FileCode,
  'cs': FileCode,
  'php': FileCode,
  'rb': FileCode,
  'go': FileCode,
  'rs': FileCode,
  'swift': FileCode,
  'kt': FileCode,
  'scala': FileCode,
  'clj': FileCode,
  'hs': FileCode,
  'ml': FileCode,
  'elm': FileCode,
  'dart': FileCode,
  'lua': FileCode,
  'r': FileCode,
  'matlab': FileCode,
  'sql': Database,
  
  // Web files
  'html': Globe,
  'htm': Globe,
  'css': Palette,
  'scss': Palette,
  'sass': Palette,
  'less': Palette,
  'stylus': Palette,
  
  // Text/Document files
  'txt': FileText,
  'md': FileText,
  'markdown': FileText,
  'rst': FileText,
  'rtf': FileText,
  'doc': FileText,
  'docx': FileText,
  'pdf': FileText,
  'tex': FileText,
  'latex': FileText,
  
  // Image files
  'jpg': FileImage,
  'jpeg': FileImage,
  'png': FileImage,
  'gif': FileImage,
  'svg': FileImage,
  'webp': FileImage,
  'bmp': FileImage,
  'ico': FileImage,
  'tiff': FileImage,
  'tif': FileImage,
  
  // Video files
  'mp4': FileVideo,
  'avi': FileVideo,
  'mov': FileVideo,
  'wmv': FileVideo,
  'flv': FileVideo,
  'webm': FileVideo,
  'mkv': FileVideo,
  'm4v': FileVideo,
  
  // Audio files
  'mp3': FileAudio,
  'wav': FileAudio,
  'flac': FileAudio,
  'aac': FileAudio,
  'ogg': FileAudio,
  'wma': FileAudio,
  'm4a': FileAudio,
  
  // Archive files
  'zip': FileArchive,
  'rar': FileArchive,
  '7z': FileArchive,
  'tar': FileArchive,
  'gz': FileArchive,
  'bz2': FileArchive,
  'xz': FileArchive,
  
  // Config files
  'json': Settings,
  'yaml': Settings,
  'yml': Settings,
  'toml': Settings,
  'ini': Settings,
  'cfg': Settings,
  'conf': Settings,
  'config': Settings,
  'env': Settings,
  'properties': Settings,
  
  // Package files
  'package.json': Package,
  'package-lock.json': Package,
  'yarn.lock': Package,
  'pnpm-lock.yaml': Package,
  'composer.json': Package,
  'requirements.txt': Package,
  'pipfile': Package,
  'gemfile': Package,
  'cargo.toml': Package,
  'go.mod': Package,
  
  // Security files
  'key': Key,
  'pem': Key,
  'crt': Lock,
  'cert': Lock,
  'p12': Lock,
  'pfx': Lock,
  
  // Git files
  '.gitignore': GitBranch,
  '.gitattributes': GitBranch,
  '.gitmodules': GitBranch,
  
  // Shell files
  'sh': Terminal,
  'bash': Terminal,
  'zsh': Terminal,
  'fish': Terminal,
  'ps1': Terminal,
  'bat': Terminal,
  'cmd': Terminal,
}

const FOLDER_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  'node_modules': Package,
  '.git': GitBranch,
  '.vscode': Settings,
  '.idea': Settings,
  'dist': Package,
  'build': Package,
  'public': Globe,
  'assets': FileImage,
  'images': FileImage,
  'img': FileImage,
  'icons': FileImage,
  'styles': Palette,
  'css': Palette,
  'scss': Palette,
  'components': FileCode,
  'src': FileCode,
  'lib': FileCode,
  'utils': FileCode,
  'helpers': FileCode,
  'hooks': FileCode,
  'pages': Globe,
  'routes': Globe,
  'api': Database,
  'server': Database,
  'config': Settings,
  'configs': Settings,
  'scripts': Terminal,
  'bin': Terminal,
  'docs': FileText,
  'documentation': FileText,
  'tests': FileCode,
  'test': FileCode,
  '__tests__': FileCode,
  'spec': FileCode,
  'specs': FileCode,
}

export function FileIcon({ fileName, fileType, isExpanded, className }: FileIconProps) {
  if (fileType === 'directory') {
    // Check for special folder names
    const folderName = fileName.toLowerCase()
    const SpecialFolderIcon = FOLDER_ICON_MAP[folderName]
    
    if (SpecialFolderIcon) {
      return <SpecialFolderIcon className={cn('text-blue-500', className)} />
    }
    
    // Default folder icon
    const FolderIcon = isExpanded ? FolderOpen : Folder
    return <FolderIcon className={cn('text-blue-500', className)} />
  }
  
  // File icons
  const extension = fileName.split('.').pop()?.toLowerCase() || ''
  const fullName = fileName.toLowerCase()
  
  // Check for exact filename matches first
  const ExactFileIcon = FILE_ICON_MAP[fullName]
  if (ExactFileIcon) {
    return <ExactFileIcon className={cn('text-muted-foreground', className)} />
  }
  
  // Check for extension matches
  const ExtensionIcon = FILE_ICON_MAP[extension]
  if (ExtensionIcon) {
    return <ExtensionIcon className={cn('text-muted-foreground', className)} />
  }
  
  // Default file icon
  return <File className={cn('text-muted-foreground', className)} />
}

// Helper function to get file type color
export function getFileTypeColor(fileName: string, fileType: 'file' | 'directory'): string {
  if (fileType === 'directory') {
    return 'text-blue-500'
  }
  
  const extension = fileName.split('.').pop()?.toLowerCase() || ''
  
  // Color coding for different file types
  const colorMap: Record<string, string> = {
    // Code files - green
    'js': 'text-green-500',
    'jsx': 'text-green-500',
    'ts': 'text-blue-600',
    'tsx': 'text-blue-600',
    'py': 'text-yellow-500',
    'java': 'text-orange-500',
    'cpp': 'text-blue-500',
    'c': 'text-blue-500',
    'cs': 'text-purple-500',
    'php': 'text-purple-600',
    'rb': 'text-red-500',
    'go': 'text-cyan-500',
    'rs': 'text-orange-600',
    
    // Web files
    'html': 'text-orange-500',
    'css': 'text-blue-500',
    'scss': 'text-pink-500',
    'sass': 'text-pink-500',
    
    // Config files
    'json': 'text-yellow-600',
    'yaml': 'text-purple-500',
    'yml': 'text-purple-500',
    'toml': 'text-orange-500',
    
    // Images
    'jpg': 'text-green-600',
    'jpeg': 'text-green-600',
    'png': 'text-green-600',
    'gif': 'text-green-600',
    'svg': 'text-orange-500',
    
    // Documents
    'md': 'text-blue-600',
    'txt': 'text-gray-500',
    'pdf': 'text-red-500',
  }
  
  return colorMap[extension] || 'text-muted-foreground'
}
