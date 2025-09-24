import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Shield, Building, Leaf, Heart, Zap, Scale, Globe, Lock, Factory, ChevronDown, ChevronUp } from "lucide-react"
import { UnifiedChat } from "@/components/UnifiedChat"
import { useState } from "react"

const popularStandards = [
  {
    code: "ISO 9001",
    title: "Quality Management Systems",
    description: "Requirements for quality management systems",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 14001",
    title: "Environmental Management",
    description: "Environmental management systems requirements",
    category: "Environment",
    icon: Building,
    color: "bg-green-500"
  },
  {
    code: "ISO 27001",
    title: "Information Security",
    description: "Information security management systems",
    category: "Security",
    icon: Shield,
    color: "bg-purple-500"
  },
  {
    code: "ISO 45001",
    title: "Occupational Health & Safety",
    description: "Occupational health and safety management systems",
    category: "Safety",
    icon: Shield,
    color: "bg-red-500"
  }
]

const allStandards = [
  // Quality Management
  {
    code: "ISO 9001:2015",
    title: "Quality Management Systems",
    description: "Specifies requirements for a Quality Management System (QMS) to ensure consistent product/service quality, enhance customer satisfaction, and support continual improvement.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 9000",
    title: "Quality Management Systems - Fundamentals and Vocabulary",
    description: "Describes fundamental concepts and principles of quality management",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 9004",
    title: "Managing for Sustained Success",
    description: "Guidance to enhance performance through quality management",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10005:2018",
    title: "Quality Plans",
    description: "Provides guidelines for establishing quality plans to ensure products and processes meet quality requirements.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10006:2003",
    title: "Quality Management in Projects",
    description: "Provides guidance on applying quality management in projects, including planning, assurance, and control techniques.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10001:2007",
    title: "Customer Satisfaction Codes of Conduct",
    description: "Focuses on customer satisfaction by guiding organizations to create codes of conduct that enhance customer trust and loyalty.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10002:2018",
    title: "Customer Complaint Handling",
    description: "Offers guidelines for handling customer complaints in a manner that promotes satisfaction and continual improvement.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10003:2007",
    title: "Customer Dispute Resolution",
    description: "Provides guidance for resolving disputes over complaints externally when they cannot be resolved internally.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10004:2008",
    title: "Customer Satisfaction Monitoring",
    description: "Guides organizations on monitoring and measuring customer satisfaction to improve service quality.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10015",
    title: "Quality Management in Training",
    description: "Focuses on quality management in training, ensuring effective planning and evaluation of employee training programs.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 13485",
    title: "Medical Devices Quality Management",
    description: "Specifies requirements for a Quality Management System for medical devices, focusing on safety and regulatory compliance.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO/TS 9002:2016",
    title: "ISO 9001 Implementation Guidance",
    description: "Provides practical guidance for applying ISO 9001:2015, offering examples and explanations to support implementation.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO IATF 16949:2016",
    title: "Automotive Quality Management",
    description: "Specifies the quality management system requirements for the design and manufacturing of automotive-related products, integrating with ISO 9001.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "AS 9100",
    title: "Aerospace Quality Management",
    description: "Specifies quality management system requirements for aviation, space, and defense organizations to ensure safety, reliability, and compliance.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 90003:2018",
    title: "Software Quality Management",
    description: "Offers guidance for applying ISO 9001:2015 to software development, maintenance, and support services.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 10012:2003",
    title: "Measurement Management Systems",
    description: "Specifies requirements for measurement management systems to ensure metrological confirmation and measurement accuracy.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },

  // Environmental Management
  {
    code: "ISO 14001:2015",
    title: "Environmental Management Systems",
    description: "Sets out the criteria for an Environmental Management System (EMS) to help organizations minimize their environmental impact, comply with regulations, and improve environmental performance.",
    category: "Environment",
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 14040",
    title: "Life Cycle Assessment - Principles and Framework",
    description: "Principles and framework for life cycle assessment",
    category: "Environment",
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 14044",
    title: "Life Cycle Assessment - Requirements and Guidelines",
    description: "Requirements and guidelines for life cycle assessment studies",
    category: "Environment",
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 14064-1:2018",
    title: "Greenhouse Gas Emissions",
    description: "Provides specifications for quantifying and reporting greenhouse gas emissions and removals to support environmental performance tracking.",
    category: "Environment",
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 14065:2020",
    title: "Environmental Information Validation",
    description: "Specifies requirements for bodies validating and verifying environmental information, such as greenhouse gas emissions.",
    category: "Environment",
    icon: Leaf,
    color: "bg-green-500"
  },

  // Information Security
  {
    code: "ISO 27001:2022",
    title: "Information Security Management Systems",
    description: "Specifies requirements for an Information Security Management System (ISMS) to protect sensitive data and manage information security risks.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27002",
    title: "Information Security Controls",
    description: "Provides guidelines and best practices for selecting and implementing information security controls from ISO 27001.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27039",
    title: "Intrusion Detection and Prevention Systems",
    description: "Offers guidance on security techniques for intrusion detection and prevention systems (IDPS) to detect and respond to IT threats.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27015",
    title: "Financial Services Information Security",
    description: "Focuses on information security management for financial services, addressing sector-specific risks and regulatory needs.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27032",
    title: "Cybersecurity Guidelines",
    description: "Provides guidance on cybersecurity, including protection of online interactions, information sharing, and critical infrastructure.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO/IEC 27701:2019",
    title: "Privacy Information Management",
    description: "Extends ISO 27001 to include Privacy Information Management (PIMS), helping organizations manage personally identifiable information (PII) and comply with data privacy laws like GDPR.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27017:2015",
    title: "Cloud Security Controls",
    description: "Provides guidelines for information security controls specifically tailored for cloud services and their providers.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27018",
    title: "Cloud Privacy Protection",
    description: "Provides guidelines for the protection of personal data in cloud computing environments under ISO/IEC 27001, focusing on public cloud services.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },

  // Health & Safety
  {
    code: "ISO 45001:2018",
    title: "Occupational Health & Safety Management Systems",
    description: "Defines an Occupational Health and Safety Management System (OHSMS) to improve employee safety, reduce workplace risks, and create better working conditions.",
    category: "Safety",
    icon: Heart,
    color: "bg-red-500"
  },
  {
    code: "ISO 45003",
    title: "Psychological Health and Safety at Work",
    description: "Guidelines for managing psychosocial risks",
    category: "Safety",
    icon: Heart,
    color: "bg-red-500"
  },
  {
    code: "ISO 18001 / OHSAS",
    title: "Occupational Health and Safety Assessment",
    description: "Outlines requirements for Occupational Health and Safety Assessment Series, a predecessor to ISO 45001, aimed at reducing workplace risks and enhancing employee safety.",
    category: "Safety",
    icon: Heart,
    color: "bg-red-500"
  },
  {
    code: "IOS 45038:40:00.000",
    title: "COVID-19 Workplace Safety",
    description: "Offers general guidelines for safe working during the COVID-19 pandemic to maintain occupational health and safety.",
    category: "Safety",
    icon: Heart,
    color: "bg-red-500"
  },

  // Energy Management
  {
    code: "ISO 50001",
    title: "Energy Management Systems",
    description: "Specifies requirements for an Energy Management System (EnMS) to improve energy efficiency and reduce energy costs and environmental impact.",
    category: "Energy",
    icon: Zap,
    color: "bg-yellow-500"
  },
  {
    code: "ISO 50002",
    title: "Energy Audits",
    description: "Requirements with guidance for use on energy audits",
    category: "Energy",
    icon: Zap,
    color: "bg-yellow-500"
  },
  {
    code: "ISO 50003",
    title: "Energy Management Systems Auditing",
    description: "Requirements for bodies providing audit and certification of energy management systems",
    category: "Energy",
    icon: Zap,
    color: "bg-yellow-500"
  },

  // Risk Management
  {
    code: "ISO 31000:2009",
    title: "Risk Management Guidelines",
    description: "Provides principles and guidelines for risk management, helping organizations identify, assess, and mitigate risks to improve governance and resilience.",
    category: "Risk",
    icon: Scale,
    color: "bg-orange-500"
  },
  {
    code: "ISO 31010",
    title: "Risk Management - Risk Assessment Techniques",
    description: "Guidance on selection and application of systematic techniques for risk assessment",
    category: "Risk",
    icon: Scale,
    color: "bg-orange-500"
  },

  // IT Service Management
  {
    code: "ISO/IEC 20000-1:2018",
    title: "IT Service Management Systems",
    description: "Specifies requirements for an IT Service Management System (ITSMS) to ensure effective delivery of IT services and continual improvement aligned with business needs.",
    category: "IT",
    icon: Globe,
    color: "bg-cyan-500"
  },

  // Food Safety
  {
    code: "ISO 22000:2018",
    title: "Food Safety Management Systems",
    description: "Specifies requirements for a Food Safety Management System (FSMS) to ensure food is safe throughout the supply chain, from farm to fork.",
    category: "Food Safety",
    icon: Shield,
    color: "bg-emerald-500"
  },
  {
    code: "ISO 22716",
    title: "Cosmetics Good Manufacturing Practices",
    description: "Details Good Manufacturing Practices (GMP) for the cosmetic industry, covering production, control, storage, and shipment of products.",
    category: "Food Safety",
    icon: Shield,
    color: "bg-emerald-500"
  },

  // Research and Testing
  {
    code: "ISO 20252:2019",
    title: "Market Research Standards",
    description: "Sets requirements for market, opinion, and social research, ensuring quality and transparency in research processes.",
    category: "Research",
    icon: BookOpen,
    color: "bg-indigo-500"
  },
  {
    code: "ISO 17088:2012",
    title: "Compostable Plastics",
    description: "Defines criteria for plastics that are compostable, ensuring they break down safely in composting environments.",
    category: "Research",
    icon: BookOpen,
    color: "bg-indigo-500"
  },
  {
    code: "ISO 17024",
    title: "Personnel Certification",
    description: "Sets requirements for certifying individuals, ensuring competence, impartiality, and consistent certification processes.",
    category: "Research",
    icon: BookOpen,
    color: "bg-indigo-500"
  },
  {
    code: "ISO 17025",
    title: "Testing and Calibration Laboratories",
    description: "Specifies general requirements for the competence of testing and calibration laboratories, ensuring reliable and accurate results.",
    category: "Research",
    icon: BookOpen,
    color: "bg-indigo-500"
  },

  // Business Continuity
  {
    code: "ISO 22301:2012",
    title: "Business Continuity Management Systems",
    description: "Specifies requirements for a Business Continuity Management System (BCMS) to ensure continued operations during disruptive incidents.",
    category: "Continuity",
    icon: Globe,
    color: "bg-indigo-500"
  },
  {
    code: "ISO 22313",
    title: "Business Continuity Management Systems - Guidance",
    description: "Guidance on the application of ISO 22301",
    category: "Continuity",
    icon: Globe,
    color: "bg-indigo-500"
  },
  {
    code: "ISO 22320:2018",
    title: "Emergency Management",
    description: "Specifies guidelines for emergency management and incident response, focusing on command, coordination, and communication.",
    category: "Continuity",
    icon: Globe,
    color: "bg-indigo-500"
  },

  // Social Responsibility
  {
    code: "ISO 26000:2010",
    title: "Social Responsibility Guidance",
    description: "Provides guidance on social responsibility, helping organizations operate ethically and sustainably.",
    category: "Social",
    icon: Heart,
    color: "bg-pink-500"
  },
  {
    code: "ISO SA 8000",
    title: "Social Accountability",
    description: "A widely recognized social certification standard, addressing issues like child labor, forced labor, health and safety, and collective bargaining rights.",
    category: "Social",
    icon: Heart,
    color: "bg-pink-500"
  },

  // Human Resources
  {
    code: "ISO 30414:2018",
    title: "Human Capital Reporting",
    description: "Offers guidelines for internal and external human capital reporting, helping organizations assess workforce-related data and improve HR strategies.",
    category: "HR",
    icon: Building,
    color: "bg-slate-500"
  },
  {
    code: "ISO 30406:2017",
    title: "Sustainable Employability Management",
    description: "Provides guidance on sustainable employability management within HR practices, supporting long-term career development and workforce planning.",
    category: "HR",
    icon: Building,
    color: "bg-slate-500"
  },
  {
    code: "ISO 10667",
    title: "Assessment Services",
    description: "Covers procedures and methods for assessing people in work and organizational settings, including requirements for service providers and assessment methods.",
    category: "HR",
    icon: Building,
    color: "bg-slate-500"
  },

  // Compliance
  {
    code: "ISO 37001:2016",
    title: "Anti-Bribery Management Systems",
    description: "Specifies requirements for an anti-bribery management system, including policies, procedures, and controls designed to prevent, detect, and respond to bribery.",
    category: "Compliance",
    icon: Scale,
    color: "bg-slate-500"
  },
  {
    code: "ISO 37500:2014",
    title: "Outsourcing Guidance",
    description: "Provides guidance on outsourcing processes to establish clear agreements and improve supplier performance.",
    category: "Compliance",
    icon: Scale,
    color: "bg-slate-500"
  },

  // Artificial Intelligence
  {
    code: "ISO 42001:2023",
    title: "AI Management Systems",
    description: "Defines requirements for managing the lifecycle and governance of Artificial Intelligence (AI) systems to ensure ethical, responsible use.",
    category: "AI",
    icon: Lock,
    color: "bg-violet-500"
  },
  {
    code: "ISO/IEC 22989:2022",
    title: "AI Terminology and Concepts",
    description: "Standardizes artificial intelligence terminology and foundational concepts to support development, communication, and regulatory understanding of AI systems.",
    category: "AI",
    icon: Lock,
    color: "bg-violet-500"
  },

  // Education and Training
  {
    code: "ISO 29993:2017",
    title: "Learning Services",
    description: "Specifies requirements for learning services provided outside formal education, including vocational and in-company training.",
    category: "Education",
    icon: BookOpen,
    color: "bg-amber-500"
  },
  {
    code: "ISO 29990:2010",
    title: "Learning Service Providers",
    description: "Specifies basic requirements for providers of learning services in non-formal education and training to promote consistent and quality educational outcomes.",
    category: "Education",
    icon: BookOpen,
    color: "bg-amber-500"
  },
  {
    code: "ISO 21001",
    title: "Educational Organizations Management",
    description: "Specifies a management system for educational organizations, aiming to improve learning processes and meet the needs of learners and other beneficiaries.",
    category: "Education",
    icon: BookOpen,
    color: "bg-amber-500"
  },

  // Asset Management
  {
    code: "ISO 55001",
    title: "Asset Management Systems",
    description: "Requirements for establishing, implementing, maintaining and continually improving an asset management system",
    category: "Asset",
    icon: Factory,
    color: "bg-gray-500"
  },
  {
    code: "ISO 55002",
    title: "Asset Management - Guidelines",
    description: "Guidelines for the application of ISO 55001",
    category: "Asset",
    icon: Factory,
    color: "bg-gray-500"
  },
  {
    code: "ISO 41001",
    title: "Facility Management Systems",
    description: "Specifies requirements for a Facility Management System (FMS), supporting effective and efficient management of facility-related activities.",
    category: "Asset",
    icon: Factory,
    color: "bg-gray-500"
  },

  // Healthcare and Medical
  {
    code: "ISO 15189",
    title: "Medical Laboratory Quality",
    description: "Specifies quality and competence requirements for medical laboratories, including lab processes, patient care, and data integrity.",
    category: "Healthcare",
    icon: Heart,
    color: "bg-red-400"
  },
  {
    code: "ISO 14971:2019",
    title: "Medical Device Risk Management",
    description: "Specifies the application of risk management to medical devices, covering the identification, evaluation, control, and monitoring of risks throughout a product's lifecycle.",
    category: "Healthcare",
    icon: Heart,
    color: "bg-red-400"
  },
  {
    code: "ISO 13482:2014",
    title: "Personal Care Robots Safety",
    description: "Specifies safety requirements for personal care robots, including robots designed to support daily living tasks.",
    category: "Healthcare",
    icon: Heart,
    color: "bg-red-400"
  },
  {
    code: "ISO 15378",
    title: "Primary Packaging for Medicinal Products",
    description: "Specifies requirements for primary packaging materials for medicinal products, integrating ISO 9001 principles with Good Manufacturing Practices (GMP).",
    category: "Healthcare",
    icon: Heart,
    color: "bg-red-400"
  },

  // Event Management
  {
    code: "ISO 20121",
    title: "Sustainable Event Management",
    description: "Provides a management system framework for organizing sustainable events, addressing environmental, social, and economic impacts.",
    category: "Events",
    icon: Globe,
    color: "bg-green-600"
  },

  // Security Operations
  {
    code: "ISO 18788:2015",
    title: "Security Operations Management",
    description: "Provides a framework for security operations management for private security companies, emphasizing accountability, respect for human rights, and legal compliance.",
    category: "Security Ops",
    icon: Shield,
    color: "bg-gray-600"
  },
  {
    code: "ISO 28001",
    title: "Supply Chain Security",
    description: "Specifies security management systems for ensuring supply chain security and risk management.",
    category: "Security Ops",
    icon: Shield,
    color: "bg-gray-600"
  },
  {
    code: "ISO 28004",
    title: "Supply Chain Security Implementation",
    description: "Provides guidelines for the implementation of ISO 28000 security management systems for the supply chain.",
    category: "Security Ops",
    icon: Shield,
    color: "bg-gray-600"
  },

  // Translation and Language Services
  {
    code: "ISO 17100:2015",
    title: "Translation Services",
    description: "Defines requirements for translation service providers to ensure high-quality language translation, including qualifications, technical resources, and quality assurance.",
    category: "Language",
    icon: Globe,
    color: "bg-purple-400"
  },

  // Automotive Safety
  {
    code: "ISO 26262-1:2011",
    title: "Automotive Functional Safety",
    description: "Applies to automotive functional safety, detailing the entire safety lifecycle of electrical and electronic systems in vehicles.",
    category: "Automotive",
    icon: Shield,
    color: "bg-orange-600"
  },

  // Accessibility
  {
    code: "ISO 9999:2016",
    title: "Assistive Products Classification",
    description: "Establishes a classification and terminology for assistive products for persons with disabilities, supporting inventory and service planning.",
    category: "Accessibility",
    icon: Heart,
    color: "bg-blue-400"
  }
]

export default function ISOStandard() {
  const [showAllStandards, setShowAllStandards] = useState(false)
  return (
    <div className="space-y-6">
      {/* Unified Chat Interface */}
      <UnifiedChat
        agentType="iso-standard"
        agentName="ISO Standards Guide"
        agentDescription="Get expert guidance on ISO standards and their applications"
        agentIcon={BookOpen}
        agentColor="bg-blue-500"
      />

      {/* Popular Standards */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">Popular ISO Standards</h2>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowAllStandards(!showAllStandards)}
            className="flex items-center gap-2"
          >
            {showAllStandards ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Hide All Standards
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                View All Standards
              </>
            )}
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {popularStandards.map((standard) => (
            <Card key={standard.code} className="hover:shadow-medium transition-all duration-200 cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${standard.color} rounded-lg flex items-center justify-center`}>
                      <standard.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{standard.code}</CardTitle>
                      <Badge variant="secondary" className="mt-1">
                        {standard.category}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-medium mb-2">{standard.title}</h3>
                <p className="text-sm text-muted-foreground">{standard.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* All Standards - Expandable Section */}
      {showAllStandards && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">All ISO Standards</h2>
          <p className="text-muted-foreground">
            Comprehensive collection of ISO standards across all categories
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allStandards.map((standard) => (
              <Card key={standard.code} className="hover:shadow-medium transition-all duration-200 cursor-pointer">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 ${standard.color} rounded-lg flex items-center justify-center`}>
                        <standard.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{standard.code}</CardTitle>
                        <Badge variant="secondary" className="mt-1">
                          {standard.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <h3 className="font-medium mb-2">{standard.title}</h3>
                  <p className="text-sm text-muted-foreground">{standard.description.length > 120 ? standard.description.substring(0, 120) + '...' : standard.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}