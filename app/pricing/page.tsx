import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Brain, 
  ArrowLeft,
  CheckCircle,
  X,
  Star,
  Users,
  Zap,
  Shield,
  Headphones
} from 'lucide-react'
import Link from 'next/link'

export default function PricingPage() {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for individual developers getting started',
      badge: null,
      features: [
        { name: '1 workspace', included: true },
        { name: 'Basic AI assistant', included: true },
        { name: '5 GB storage', included: true },
        { name: 'Community support', included: true },
        { name: 'Basic code editor', included: true },
        { name: 'Terminal access', included: true },
        { name: 'Advanced AI models', included: false },
        { name: 'Team collaboration', included: false },
        { name: 'Priority support', included: false },
        { name: 'Custom integrations', included: false },
      ],
      cta: 'Get Started',
      ctaVariant: 'outline' as const,
      popular: false,
    },
    {
      name: 'Pro',
      price: '$19',
      period: 'per month',
      description: 'For professional developers who need more power',
      badge: 'Most Popular',
      features: [
        { name: 'Unlimited workspaces', included: true },
        { name: 'Advanced AI assistant', included: true },
        { name: '100 GB storage', included: true },
        { name: 'Email support', included: true },
        { name: 'Advanced code editor', included: true },
        { name: 'Multiple terminals', included: true },
        { name: 'GPT-4 & Claude access', included: true },
        { name: 'Real-time collaboration', included: true },
        { name: 'Priority support', included: true },
        { name: 'API access', included: true },
      ],
      cta: 'Start Free Trial',
      ctaVariant: 'default' as const,
      popular: true,
    },
    {
      name: 'Team',
      price: '$49',
      period: 'per month',
      description: 'For teams that need advanced collaboration features',
      badge: null,
      features: [
        { name: 'Everything in Pro', included: true },
        { name: 'Up to 10 team members', included: true },
        { name: '500 GB shared storage', included: true },
        { name: 'Team management', included: true },
        { name: 'Advanced permissions', included: true },
        { name: 'Team analytics', included: true },
        { name: 'Custom AI training', included: true },
        { name: 'SSO integration', included: true },
        { name: 'Dedicated support', included: true },
        { name: 'Custom integrations', included: true },
      ],
      cta: 'Start Free Trial',
      ctaVariant: 'outline' as const,
      popular: false,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: 'contact us',
      description: 'For large organizations with specific requirements',
      badge: null,
      features: [
        { name: 'Everything in Team', included: true },
        { name: 'Unlimited team members', included: true },
        { name: 'Unlimited storage', included: true },
        { name: 'On-premise deployment', included: true },
        { name: 'Custom AI models', included: true },
        { name: 'Advanced security', included: true },
        { name: 'Compliance support', included: true },
        { name: 'Custom integrations', included: true },
        { name: '24/7 phone support', included: true },
        { name: 'Dedicated success manager', included: true },
      ],
      cta: 'Contact Sales',
      ctaVariant: 'outline' as const,
      popular: false,
    },
  ]

  const faqs = [
    {
      question: 'Can I change my plan at any time?',
      answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we\'ll prorate any billing differences.',
    },
    {
      question: 'What happens to my data if I cancel?',
      answer: 'Your data remains accessible for 30 days after cancellation. You can export all your data during this period. After 30 days, data is permanently deleted.',
    },
    {
      question: 'Do you offer discounts for students or nonprofits?',
      answer: 'Yes! We offer 50% discounts for students and qualified nonprofit organizations. Contact us with verification documents to apply.',
    },
    {
      question: 'Is there a free trial for paid plans?',
      answer: 'Yes, all paid plans come with a 14-day free trial. No credit card required to start your trial.',
    },
    {
      question: 'What AI models do you support?',
      answer: 'We support GPT-4, Claude 3, Gemini Pro, and other leading AI models. Pro and higher plans get access to the latest models as they become available.',
    },
    {
      question: 'Can I use SAGE Designs offline?',
      answer: 'Basic editing and file management work offline. AI features and real-time collaboration require an internet connection.',
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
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
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Choose the perfect plan for your needs. Start free and upgrade as you grow.
          </p>
          <div className="flex items-center justify-center gap-4 mb-8">
            <Badge variant="secondary" className="text-sm">
              ✨ 14-day free trial on all paid plans
            </Badge>
            <Badge variant="outline" className="text-sm">
              🚫 No setup fees
            </Badge>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative h-full ${plan.popular ? 'border-primary shadow-lg scale-105' : ''}`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    <Star className="h-3 w-3 mr-1" />
                    {plan.badge}
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.period !== 'contact us' && (
                    <span className="text-muted-foreground">/{plan.period}</span>
                  )}
                </div>
                <CardDescription className="mt-2">
                  {plan.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <Button 
                  className="w-full" 
                  variant={plan.ctaVariant}
                  asChild
                >
                  <Link href={plan.name === 'Enterprise' ? '/contact' : '/auth/signup'}>
                    {plan.cta}
                  </Link>
                </Button>
                
                <div className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center gap-3">
                      {feature.included ? (
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <X className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                      <span className={`text-sm ${!feature.included ? 'text-muted-foreground' : ''}`}>
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Comparison */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Why Choose SAGE Designs?</h2>
            <p className="text-xl text-muted-foreground">
              Built for developers, by developers
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="text-center">
                <Brain className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>AI-First Approach</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center">
                  Every feature is designed with AI assistance in mind, making you more productive from day one.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="text-center">
                <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Team Collaboration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center">
                  Real-time collaboration features that keep your team in sync and productive.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="text-center">
                <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Enterprise Security</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center">
                  Bank-level security with SOC 2 compliance and enterprise-grade data protection.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to know about our pricing and plans
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center">
          <Card className="p-12 bg-gradient-to-r from-primary/10 to-primary/5">
            <CardContent className="space-y-6">
              <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Join thousands of developers who are already building better software with SAGE Designs.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/auth/signup">
                    Start Free Trial
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/contact">
                    Contact Sales
                  </Link>
                </Button>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Headphones className="h-4 w-4" />
                <span>Need help choosing? Our team is here to help.</span>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
