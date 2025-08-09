// SAGE Designs SEO Configuration
import type { Metadata } from 'next';

export const defaultSEO: Metadata = {
  title: {
    default: 'SAGE Designs - AI-Powered Workspace Assistant',
    template: '%s | SAGE Designs'
  },
  description: 'Advanced AI-powered workspace assistant and design platform for code generation, task management, research, and creative workflows',
  keywords: [
    'AI assistant',
    'workspace management',
    'code generation',
    'design platform',
    'task management',
    'creative workflows',
    'SAGE Designs',
    'productivity tools'
  ],
  authors: [{ name: 'SAGE Designs Team' }],
  creator: 'SAGE Designs',
  publisher: 'SAGE Designs',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://sagedesigns.ai',
    siteName: 'SAGE Designs',
    title: 'SAGE Designs - AI-Powered Workspace Assistant',
    description: 'Advanced AI-powered workspace assistant and design platform for modern developers and creators',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SAGE Designs - AI-Powered Workspace Assistant',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Sa9eDesigns',
    creator: '@Sa9eDesigns',
    title: 'SAGE Designs - AI-Powered Workspace Assistant',
    description: 'Advanced AI-powered workspace assistant and design platform',
    images: ['/twitter-image.png'],
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
  },
};

export const pageMetadata = {
  home: {
    title: 'SAGE Designs - AI-Powered Workspace Assistant',
    description: 'Transform your development workflow with SAGE, your intelligent AI assistant for code generation, task automation, and creative problem-solving.',
  },
  workspace: {
    title: 'Workspace - SAGE Designs',
    description: 'Your intelligent workspace powered by SAGE AI assistant. Manage projects, generate code, and streamline your workflow.',
  },
  dashboard: {
    title: 'Dashboard - SAGE Designs',
    description: 'Overview of your projects, tasks, and AI-powered insights with SAGE Designs dashboard.',
  },
  demo: {
    title: 'SAGE AI Demo - Experience the Future of Workspace Assistance',
    description: 'Try SAGE AI assistant in action. Experience intelligent code generation, task management, and creative problem-solving.',
  },
};