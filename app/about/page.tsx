import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Github,
  Twitter,
  Mail
} from 'lucide-react'
import Link from 'next/link'

export default function AboutPage() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Assistant',
      description: 'Advanced AI that understands your code, helps with development tasks, and provides intelligent suggestions.',
    },
    {
      icon: Code,
      title: 'Code Generation',
      description: 'Generate, review, and refactor code across multiple programming languages with AI assistance.',
    },
    {
      icon: Zap,
      title: 'Workflow Automation',
      description: 'Automate repetitive tasks, manage projects, and streamline your development workflow.',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your code and data are protected with enterprise-grade security and privacy measures.',
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Work together with your team in shared workspaces with real-time collaboration features.',
    },
    {
      icon: Globe,
      title: 'Web Integration',
      description: 'Browse the web, search for information, and integrate external resources seamlessly.',
    },
  ]

  const team = [
    {
      name: 'Alex Chen',
      role: 'Founder & CEO',
      bio: 'Former AI researcher at Google, passionate about making AI accessible to developers.',
    },
    {
      name: 'Sarah Johnson',
      role: 'CTO',
      bio: 'Full-stack engineer with 10+ years experience building developer tools.',
    },
    {
      name: 'Michael Rodriguez',
      role: 'Head of AI',
      bio: 'PhD in Machine Learning, specializing in large language models and code generation.',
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
          <div className="flex items-center justify-center gap-3 mb-6">
            <Brain className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold">SAGE Designs</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            The intelligent workspace assistant that transforms how developers work. 
            Powered by advanced AI to boost productivity, automate workflows, and enhance collaboration.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Badge variant="secondary" className="text-sm">
              🚀 Version 1.0
            </Badge>
            <Badge variant="outline" className="text-sm">
              ⭐ Open Source
            </Badge>
          </div>
        </div>

        {/* Features Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="h-full">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Mission Section */}
        <section className="mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-center">Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
                We believe that AI should empower developers, not replace them. Our mission is to create 
                intelligent tools that enhance human creativity and productivity, making software development 
                more enjoyable, efficient, and accessible to everyone.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Team Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Meet the Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {team.map((member, index) => (
              <Card key={index}>
                <CardHeader className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/60 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{member.name}</CardTitle>
                  <Badge variant="secondary">{member.role}</Badge>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Technology Section */}
        <section className="mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-center">Built with Modern Technology</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-4">
                  <h3 className="font-semibold mb-2">Frontend</h3>
                  <p className="text-sm text-muted-foreground">Next.js, React, TypeScript</p>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">AI Models</h3>
                  <p className="text-sm text-muted-foreground">Gemini, GPT-4, Claude</p>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">Database</h3>
                  <p className="text-sm text-muted-foreground">PostgreSQL, Prisma</p>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">Infrastructure</h3>
                  <p className="text-sm text-muted-foreground">Vercel, Docker</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Contact Section */}
        <section className="text-center">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Get in Touch</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Have questions, feedback, or want to contribute? We'd love to hear from you!
              </p>
              <div className="flex items-center justify-center gap-4">
                <Button variant="outline" asChild>
                  <a href="mailto:hello@sagedesigns.ai">
                    <Mail className="h-4 w-4 mr-2" />
                    Email Us
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://github.com/Sa9eDesigns" target="_blank" rel="noopener noreferrer">
                    <Github className="h-4 w-4 mr-2" />
                    GitHub
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://twitter.com/Sa9eDesigns" target="_blank" rel="noopener noreferrer">
                    <Twitter className="h-4 w-4 mr-2" />
                    Twitter
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
