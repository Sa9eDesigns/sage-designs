import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Brain, 
  Code, 
  Zap, 
  Shield, 
  Users, 
  Globe,
  ArrowLeft,
  CheckCircle,
  Terminal,
  FileText,
  MessageSquare,
  Search,
  GitBranch,
  Palette,
  Smartphone,
  Cloud,
  Lock,
  Workflow
} from 'lucide-react'
import Link from 'next/link'

export default function FeaturesPage() {
  const features = [
    {
      category: 'AI-Powered Development',
      icon: Brain,
      color: 'text-purple-500',
      items: [
        {
          icon: Brain,
          title: 'Intelligent Code Assistant',
          description: 'Get AI-powered suggestions, code completion, and explanations as you work.',
          benefits: ['Context-aware suggestions', 'Multi-language support', 'Real-time assistance'],
        },
        {
          icon: MessageSquare,
          title: 'Natural Language Programming',
          description: 'Describe what you want to build and let AI generate the code for you.',
          benefits: ['Plain English to code', 'Complex logic generation', 'Documentation creation'],
        },
        {
          icon: Search,
          title: 'Smart Code Search',
          description: 'Find code patterns, functions, and solutions across your entire codebase.',
          benefits: ['Semantic search', 'Pattern matching', 'Cross-project search'],
        },
      ],
    },
    {
      category: 'Development Tools',
      icon: Code,
      color: 'text-blue-500',
      items: [
        {
          icon: Code,
          title: 'Advanced Code Editor',
          description: 'Full-featured editor with syntax highlighting, IntelliSense, and debugging.',
          benefits: ['Multi-language support', 'Live collaboration', 'Integrated debugging'],
        },
        {
          icon: Terminal,
          title: 'Integrated Terminal',
          description: 'Run commands, scripts, and manage your development environment seamlessly.',
          benefits: ['Multiple terminals', 'Command history', 'Environment management'],
        },
        {
          icon: GitBranch,
          title: 'Version Control',
          description: 'Built-in Git integration with visual diff, merge tools, and branch management.',
          benefits: ['Visual Git interface', 'Conflict resolution', 'Branch visualization'],
        },
      ],
    },
    {
      category: 'Collaboration',
      icon: Users,
      color: 'text-green-500',
      items: [
        {
          icon: Users,
          title: 'Real-time Collaboration',
          description: 'Work together with your team in real-time with live cursors and edits.',
          benefits: ['Live editing', 'Team presence', 'Conflict-free collaboration'],
        },
        {
          icon: MessageSquare,
          title: 'Integrated Chat',
          description: 'Communicate with your team and AI assistant without leaving your workspace.',
          benefits: ['Team messaging', 'AI assistance', 'Code discussions'],
        },
        {
          icon: FileText,
          title: 'Shared Knowledge Base',
          description: 'Create and maintain documentation, notes, and project knowledge together.',
          benefits: ['Collaborative docs', 'Version history', 'Rich formatting'],
        },
      ],
    },
    {
      category: 'Productivity',
      icon: Zap,
      color: 'text-yellow-500',
      items: [
        {
          icon: Workflow,
          title: 'Workflow Automation',
          description: 'Automate repetitive tasks and streamline your development process.',
          benefits: ['Custom workflows', 'Task automation', 'CI/CD integration'],
        },
        {
          icon: Search,
          title: 'Universal Search',
          description: 'Search across files, chats, documentation, and web resources instantly.',
          benefits: ['Global search', 'Smart filters', 'Quick navigation'],
        },
        {
          icon: Palette,
          title: 'Customizable Interface',
          description: 'Personalize your workspace with themes, layouts, and custom shortcuts.',
          benefits: ['Multiple themes', 'Layout options', 'Keyboard shortcuts'],
        },
      ],
    },
    {
      category: 'Security & Performance',
      icon: Shield,
      color: 'text-red-500',
      items: [
        {
          icon: Shield,
          title: 'Enterprise Security',
          description: 'Bank-level security with encryption, access controls, and audit logs.',
          benefits: ['End-to-end encryption', 'Role-based access', 'Audit trails'],
        },
        {
          icon: Cloud,
          title: 'Cloud Infrastructure',
          description: 'Scalable cloud infrastructure that grows with your team and projects.',
          benefits: ['Auto-scaling', 'Global CDN', '99.9% uptime'],
        },
        {
          icon: Smartphone,
          title: 'Cross-Platform Access',
          description: 'Access your workspace from any device with our responsive web interface.',
          benefits: ['Mobile responsive', 'Offline support', 'Sync across devices'],
        },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Powerful Features for Modern Development
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Discover all the tools and capabilities that make SAGE Designs the ultimate 
            workspace for developers and teams.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/auth/signup">
                Start Free Trial
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/about">
                Learn More
              </Link>
            </Button>
          </div>
        </div>

        {/* Features Sections */}
        <div className="space-y-16">
          {features.map((category, categoryIndex) => (
            <section key={categoryIndex}>
              <div className="text-center mb-12">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className={`p-3 rounded-full bg-muted ${category.color}`}>
                    <category.icon className="h-8 w-8" />
                  </div>
                  <h2 className="text-3xl font-bold">{category.category}</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.items.map((feature, featureIndex) => (
                  <Card key={featureIndex} className="h-full hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded-lg bg-muted ${category.color}`}>
                          <feature.icon className="h-5 w-5" />
                        </div>
                        <CardTitle className="text-lg">{feature.title}</CardTitle>
                      </div>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {feature.benefits.map((benefit, benefitIndex) => (
                          <div key={benefitIndex} className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm">{benefit}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Integration Section */}
        <section className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Seamless Integrations</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect with your favorite tools and services to create the perfect development workflow.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[
              'GitHub', 'GitLab', 'Bitbucket', 'Docker', 'Kubernetes', 'AWS',
              'Vercel', 'Netlify', 'Slack', 'Discord', 'Jira', 'Notion'
            ].map((integration, index) => (
              <Card key={index} className="p-4 text-center hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-muted rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <span className="text-xs font-medium">{integration.slice(0, 2)}</span>
                </div>
                <p className="text-sm font-medium">{integration}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="mt-20 text-center">
          <Card className="p-12 bg-gradient-to-r from-primary/10 to-primary/5">
            <CardContent className="space-y-6">
              <h2 className="text-3xl font-bold">Ready to Transform Your Development Workflow?</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Join thousands of developers who are already building better software with SAGE Designs.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/auth/signup">
                    Get Started for Free
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/about">
                    Schedule Demo
                  </Link>
                </Button>
              </div>
              <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  14-day free trial
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  No credit card required
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Cancel anytime
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
