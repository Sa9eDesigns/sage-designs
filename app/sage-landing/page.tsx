'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Brain,
  Sparkles,
  Code,
  BarChart3,
  Users,
  Globe,
  Zap,
  Target,
  ArrowRight,
  Play,
  Image,
  FileText,
  PieChart,
  Eye,
  Paperclip,
  Mic,
  Send
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SageLanding() {
  const [message, setMessage] = useState('')

  const quickActions = [
    { icon: Image, label: 'Image', active: false },
    { icon: FileText, label: 'Slides', active: false },
    { icon: Globe, label: 'Webpage', active: false },
    { icon: PieChart, label: 'Spreadsheet', badge: 'NEW', active: false },
    { icon: Eye, label: 'Visualization', active: true },
    { label: 'More', active: false }
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-bold">S</span>
                </div>
                <span className="font-semibold text-xl">SAGE Designs</span>
              </div>
              
              <nav className="hidden md:flex items-center gap-6">
                <a href="#" className="text-gray-300 hover:text-white transition-colors">Intro</a>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">Use cases</a>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">Community</a>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">Benchmarks</a>
              </nav>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="ghost" className="text-gray-300 hover:text-white">
                Sign in
              </Button>
              <Button className="bg-white text-black hover:bg-gray-100">
                Sign up
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Hello
            </h1>
            <p className="text-xl md:text-2xl text-gray-400 mb-12">
              What can I do for you?
            </p>
          </div>

          {/* Chat Interface */}
          <div className="max-w-2xl mx-auto mb-16">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Give SAGE a task to work on..."
                  className="flex-1 bg-gray-800 border-gray-600 text-white placeholder-gray-400 rounded-xl h-12"
                />
                <Button 
                  size="icon"
                  className="bg-gray-700 hover:bg-gray-600 rounded-full h-12 w-12"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <Button variant="ghost" size="sm" className="text-gray-400">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-400">
                  <Image className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-400">
                  <Mic className="h-4 w-4" />
                </Button>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2 justify-center">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant={action.active ? "default" : "outline"}
                    size="sm"
                    className={cn(
                      "relative",
                      action.active 
                        ? "bg-blue-600 hover:bg-blue-700 text-white" 
                        : "border-gray-600 text-gray-300 hover:border-gray-500"
                    )}
                  >
                    {action.icon && <action.icon className="h-4 w-4 mr-2" />}
                    {action.label}
                    {action.badge && (
                      <Badge className="ml-2 bg-green-600 text-white text-xs">
                        {action.badge}
                      </Badge>
                    )}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <FeatureCard
              icon={Brain}
              title="AI-Powered Analysis"
              description="Get intelligent insights about your workspace, code quality, and optimization opportunities."
              color="from-blue-500 to-blue-600"
            />
            <FeatureCard
              icon={Code}
              title="Code Generation"
              description="Generate documentation, templates, and code snippets tailored to your project needs."
              color="from-purple-500 to-purple-600"
            />
            <FeatureCard
              icon={BarChart3}
              title="Smart Organization"
              description="Automatically organize files, suggest better structures, and maintain clean codebases."
              color="from-green-500 to-green-600"
            />
          </div>

          {/* CTA Section */}
          <div className="text-center">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg"
            >
              Explore use cases
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-24">
        <div className="container mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-bold">S</span>
                </div>
                <span className="font-semibold text-xl">SAGE Designs</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered workspace assistant and design platform for modern developers.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Product</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Resources</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2025 SAGE Designs. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  color 
}: {
  icon: any
  title: string
  description: string
  color: string
}) {
  return (
    <div className="text-center p-6">
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${color} flex items-center justify-center mx-auto mb-4`}>
        <Icon className="h-8 w-8 text-white" />
      </div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  )
}
