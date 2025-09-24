import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Shield, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Users, 
  Target,
  BookOpen,
  Award,
  BarChart3,
  Scale,
  Lock,
  TrendingUp,
  Clock,
  Brain,
  Lightbulb
} from 'lucide-react';

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: 'Advanced' | 'Expert' | 'Master';
  topics: string[];
  competencies: string[];
  icon: React.ReactNode;
}

interface GRCFramework {
  name: string;
  description: string;
  keyComponents: string[];
  implementationTime: string;
  complexity: 'High' | 'Very High' | 'Expert';
  industries: string[];
}

export function GRCTrainingModule() {
  const [activeModule, setActiveModule] = useState<string>('governance');
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());

  const trainingModules: TrainingModule[] = [
    {
      id: 'governance',
      title: 'Advanced Corporate Governance',
      description: 'Strategic governance frameworks, board effectiveness, and stakeholder management for complex organizations',
      duration: '8 hours',
      level: 'Expert',
      topics: [
        'Board Composition and Independence',
        'ESG Integration Strategies',
        'Stakeholder Capitalism Models',
        'Digital Governance Frameworks',
        'Crisis Leadership and Decision-Making'
      ],
      competencies: [
        'Strategic Planning and Oversight',
        'Board Advisory and Consulting',
        'Governance Program Design',
        'Executive Communication',
        'Change Management'
      ],
      icon: <Users className="w-6 h-6" />
    },
    {
      id: 'risk',
      title: 'Enterprise Risk Management Mastery',
      description: 'Advanced risk assessment, quantification, and management strategies for complex business environments',
      duration: '12 hours',
      level: 'Master',
      topics: [
        'Integrated Risk Management Frameworks',
        'Quantitative Risk Modeling',
        'Operational Resilience Planning',
        'Third-Party Risk Orchestration',
        'Emerging Risk Identification'
      ],
      competencies: [
        'Risk Strategy Development',
        'Advanced Analytics and Modeling',
        'Crisis Response Planning',
        'Cross-Functional Collaboration',
        'Technology Risk Assessment'
      ],
      icon: <AlertTriangle className="w-6 h-6" />
    },
    {
      id: 'compliance',
      title: 'Regulatory Compliance Excellence',
      description: 'Multi-jurisdictional compliance management, regulatory change adaptation, and enforcement response',
      duration: '10 hours',
      level: 'Expert',
      topics: [
        'Global Regulatory Landscape Analysis',
        'Compliance Program Effectiveness',
        'Regulatory Technology Integration',
        'Enforcement Action Response',
        'Cross-Border Data Protection'
      ],
      competencies: [
        'Regulatory Interpretation',
        'Compliance Program Design',
        'Legal Risk Assessment',
        'Audit and Investigation Management',
        'Technology Implementation'
      ],
      icon: <Scale className="w-6 h-6" />
    },
    {
      id: 'integration',
      title: 'GRC Integration and Optimization',
      description: 'Unified GRC platforms, process optimization, and organizational transformation strategies',
      duration: '6 hours',
      level: 'Master',
      topics: [
        'Integrated GRC Platform Design',
        'Process Automation and AI',
        'Performance Metrics and KPIs',
        'Cultural Transformation',
        'Continuous Improvement Methodologies'
      ],
      competencies: [
        'Systems Integration',
        'Process Optimization',
        'Performance Management',
        'Change Leadership',
        'Innovation Strategy'
      ],
      icon: <Target className="w-6 h-6" />
    }
  ];

  const grcFrameworks: GRCFramework[] = [
    {
      name: 'COSO Enterprise Risk Management Framework',
      description: 'Comprehensive framework for enterprise risk management integration with strategy and performance',
      keyComponents: [
        'Strategy and Objective Setting',
        'Enhanced Business Context',
        'Cross-Enterprise Risk Assessment',
        'Technology and Data Integration',
        'Enhanced Governance and Culture'
      ],
      implementationTime: '12-18 months',
      complexity: 'Very High',
      industries: ['Financial Services', 'Healthcare', 'Manufacturing', 'Technology']
    },
    {
      name: 'ISO 31000:2018 Risk Management',
      description: 'International standard providing principles, framework and process for managing risk',
      keyComponents: [
        'Risk Management Principles',
        'Organizational Framework',
        'Risk Management Process',
        'Communication and Consultation',
        'Monitoring and Review'
      ],
      implementationTime: '6-12 months',
      complexity: 'High',
      industries: ['All Industries', 'Government', 'Non-Profit', 'Healthcare']
    },
    {
      name: 'FAIR (Factor Analysis of Information Risk)',
      description: 'Quantitative model for understanding, analyzing and quantifying information risk',
      keyComponents: [
        'Loss Event Frequency',
        'Probable Loss Magnitude',
        'Threat Event Frequency',
        'Vulnerability Assessment',
        'Impact Quantification'
      ],
      implementationTime: '8-12 months',
      complexity: 'Expert',
      industries: ['Technology', 'Financial Services', 'Healthcare', 'Government']
    },
    {
      name: 'Three Lines Model (IIA)',
      description: 'Governance and risk management model for effective risk management and control',
      keyComponents: [
        'Management Actions',
        'Internal Audit',
        'Governing Body',
        'Risk Management and Compliance',
        'External Assurance Providers'
      ],
      implementationTime: '4-8 months',
      complexity: 'High',
      industries: ['Financial Services', 'Insurance', 'Healthcare', 'Energy']
    }
  ];

  const expertCertifications = [
    {
      name: 'Certified GRC Professional (GRCP)',
      provider: 'OCEG',
      level: 'Expert',
      duration: '3-6 months preparation',
      domains: ['GRC Strategy', 'Process Design', 'Technology Integration', 'Performance Management']
    },
    {
      name: 'Certified in Risk and Information Systems Control (CRISC)',
      provider: 'ISACA',
      level: 'Advanced',
      duration: '4-6 months preparation',
      domains: ['Risk Identification', 'Risk Assessment', 'Risk Response', 'Risk Monitoring']
    },
    {
      name: 'Professional Risk Manager (PRM)',
      provider: 'PRMIA',
      level: 'Expert',
      duration: '6-12 months preparation',
      domains: ['Risk Management Theory', 'Mathematical Foundations', 'Financial Instruments', 'Risk Models']
    },
    {
      name: 'Certified Compliance & Ethics Professional (CCEP)',
      provider: 'SCCE',
      level: 'Advanced',
      duration: '3-4 months preparation',
      domains: ['Compliance Program Design', 'Ethics Implementation', 'Risk Assessment', 'Communication']
    }
  ];

  const handleModuleComplete = (moduleId: string) => {
    setCompletedModules(prev => new Set([...prev, moduleId]));
  };

  const getCompletionPercentage = () => {
    return Math.round((completedModules.size / trainingModules.length) * 100);
  };

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case 'Advanced': return 'bg-blue-100 text-blue-800';
      case 'Expert': return 'bg-purple-100 text-purple-800';
      case 'Master': return 'bg-gold-100 text-gold-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-4xl font-bold text-gray-900">GRC Excellence Training Program</h1>
        </div>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Advanced training for experienced GRC professionals with 15+ years of expertise. 
          Master cutting-edge frameworks, methodologies, and leadership strategies.
        </p>
        
        {/* Progress Overview */}
        <Card className="max-w-md mx-auto">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-gold-500" />
              Training Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Progress value={getCompletionPercentage()} className="h-3" />
              <div className="flex justify-between text-sm">
                <span>{completedModules.size} of {trainingModules.length} modules completed</span>
                <span className="font-semibold">{getCompletionPercentage()}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="modules" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="modules" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Training Modules
          </TabsTrigger>
          <TabsTrigger value="frameworks" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            GRC Frameworks
          </TabsTrigger>
          <TabsTrigger value="certifications" className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            Certifications
          </TabsTrigger>
          <TabsTrigger value="resources" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Resources
          </TabsTrigger>
        </TabsList>

        {/* Training Modules Tab */}
        <TabsContent value="modules" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {trainingModules.map((module) => (
              <Card key={module.id} className="relative overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {module.icon}
                      <div>
                        <CardTitle className="text-lg">{module.title}</CardTitle>
                        <CardDescription className="mt-1">{module.description}</CardDescription>
                      </div>
                    </div>
                    {completedModules.has(module.id) && (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4">
                    <Badge className={getLevelBadgeColor(module.level)}>{module.level}</Badge>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      {module.duration}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Key Topics</h4>
                    <ul className="space-y-1">
                      {module.topics.map((topic, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Core Competencies</h4>
                    <div className="flex flex-wrap gap-1">
                      {module.competencies.map((competency, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {competency}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full"
                    variant={completedModules.has(module.id) ? "outline" : "default"}
                    onClick={() => handleModuleComplete(module.id)}
                  >
                    {completedModules.has(module.id) ? "Completed" : "Start Module"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* GRC Frameworks Tab */}
        <TabsContent value="frameworks" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {grcFrameworks.map((framework, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{framework.name}</CardTitle>
                  <CardDescription>{framework.description}</CardDescription>
                  
                  <div className="flex items-center gap-4 mt-2">
                    <Badge variant="secondary">
                      {framework.complexity} Complexity
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <TrendingUp className="w-4 h-4" />
                      {framework.implementationTime}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Key Components</h4>
                    <ul className="space-y-1">
                      {framework.keyComponents.map((component, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                          {component}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Applicable Industries</h4>
                    <div className="flex flex-wrap gap-1">
                      {framework.industries.map((industry, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {industry}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Certifications Tab */}
        <TabsContent value="certifications" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {expertCertifications.map((cert, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{cert.name}</CardTitle>
                      <CardDescription>Provided by {cert.provider}</CardDescription>
                    </div>
                    <Award className="w-6 h-6 text-gold-500" />
                  </div>
                  
                  <div className="flex items-center gap-4 mt-2">
                    <Badge className={getLevelBadgeColor(cert.level)}>{cert.level}</Badge>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      {cert.duration}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Knowledge Domains</h4>
                    <div className="space-y-1">
                      {cert.domains.map((domain, idx) => (
                        <div key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-gold-500 rounded-full mt-2 flex-shrink-0" />
                          {domain}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Resources Tab */}
        <TabsContent value="resources" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Industry Publications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• OCEG GRC Capability Model</li>
                  <li>• COSO ERM Framework</li>
                  <li>• IIA Three Lines Model</li>
                  <li>• ISO 31000 Risk Management</li>
                  <li>• NIST Cybersecurity Framework</li>
                  <li>• FAIR Risk Analysis Model</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Research & Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Gartner GRC Magic Quadrant</li>
                  <li>• Deloitte Risk Intelligence</li>
                  <li>• McKinsey Risk Practice</li>
                  <li>• PwC Risk in Review</li>
                  <li>• EY Risk Management</li>
                  <li>• KPMG Audit Committee Institute</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Regulatory Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• SEC Corporate Governance</li>
                  <li>• GDPR Compliance Guidelines</li>
                  <li>• SOX Implementation Guide</li>
                  <li>• PCAOB Auditing Standards</li>
                  <li>• Basel III Capital Framework</li>
                  <li>• COSO Internal Control</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Professional Development Path</CardTitle>
              <CardDescription>
                Recommended progression for senior GRC professionals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-blue-800">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Master Advanced Frameworks</h4>
                    <p className="text-sm text-gray-600">Complete all four training modules and implement frameworks in your organization</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-purple-800">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Obtain Expert Certifications</h4>
                    <p className="text-sm text-gray-600">Pursue GRCP, CRISC, or PRM certifications to validate expertise</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-gold-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-gold-800">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Lead Transformation Initiatives</h4>
                    <p className="text-sm text-gray-600">Drive enterprise-wide GRC transformations and mentor junior professionals</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-green-800">4</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Thought Leadership</h4>
                    <p className="text-sm text-gray-600">Contribute to industry standards, speak at conferences, and publish research</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
