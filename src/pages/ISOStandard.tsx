import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BookOpen, Shield, Building, Leaf, Heart, Zap, Scale, Globe, Lock, Factory, ChevronDown, ChevronUp, Search, X } from "lucide-react"
import { UnifiedChat } from "@/components/UnifiedChat"
import { useLanguage } from "@/hooks/useLanguage"
import { useTranslation } from "@/hooks/useTranslation"
import { useState, useMemo, useEffect } from "react"

const getPopularStandards = (t: (key: string) => string) => [
  {
    code: "ISO 9001",
    title: t('qualityManagementSystems'),
    description: t('requirementsForQuality'),
    category: t('quality'),
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 14001",
    title: t('environmentalManagement'),
    description: t('environmentalSystemsRequirements'),
    category: t('environment'),
    icon: Building,
    color: "bg-green-500"
  },
  {
    code: "ISO 27001",
    title: t('informationSecurity'),
    description: t('informationSecurityManagement'),
    category: t('security'),
    icon: Shield,
    color: "bg-purple-500"
  },
  {
    code: "ISO 45001",
    title: t('occupationalHealthSafety'),
    description: t('occupationalHealthSafetyManagement'),
    category: t('safety'),
    icon: Shield,
    color: "bg-red-500"
  }
]

// Component for translating popular standard content
function TranslatedPopularStandard({ standard, t }: { standard: any, t: (key: string) => string }) {
  const { translate, currentLanguage } = useTranslation()
  const [translatedTitle, setTranslatedTitle] = useState(standard.title)
  const [translatedDescription, setTranslatedDescription] = useState(standard.description)

  useEffect(() => {
    const translateContent = async () => {
      if (currentLanguage === 'en') {
        setTranslatedTitle(standard.title)
        setTranslatedDescription(standard.description)
        return
      }

      try {
        // Try backend translation first
        const [title, description] = await Promise.all([
          translate(standard.title, 'en', currentLanguage),
          translate(standard.description, 'en', currentLanguage)
        ])
        setTranslatedTitle(title)
        setTranslatedDescription(description)
      } catch (error) {
        console.error('Translation error, using fallback:', error)
        // Fallback: Use the title and description as-is since they're already using t() keys
        setTranslatedTitle(standard.title)
        setTranslatedDescription(standard.description)
      }
    }

    translateContent()
  }, [standard.title, standard.description, currentLanguage, translate])

  return (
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
        <h3 className="font-medium mb-2">{translatedTitle}</h3>
        <p className="text-sm text-muted-foreground">{translatedDescription}</p>
      </CardContent>
    </Card>
  )
}

// Component for translating standard content
function TranslatedStandard({ standard, t }: { standard: any, t: (key: string) => string }) {
  const { translate, currentLanguage } = useTranslation()
  const [translatedTitle, setTranslatedTitle] = useState(standard.title)
  const [translatedDescription, setTranslatedDescription] = useState(standard.description)

  useEffect(() => {
    const translateContent = async () => {
      if (currentLanguage === 'en') {
        setTranslatedTitle(standard.title)
        setTranslatedDescription(standard.description)
        return
      }

      try {
        const [title, description] = await Promise.all([
          translate(standard.title, 'en', currentLanguage),
          translate(standard.description, 'en', currentLanguage)
        ])
        setTranslatedTitle(title)
        setTranslatedDescription(description)
      } catch (error) {
        console.error('Translation error:', error)
        setTranslatedTitle(standard.title)
        setTranslatedDescription(standard.description)
      }
    }

    translateContent()
  }, [standard.title, standard.description, currentLanguage, translate])

  return (
    <Card key={standard.code} className="hover:shadow-medium transition-all duration-200 cursor-pointer group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${standard.color} rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform`}>
              <standard.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg group-hover:text-primary transition-colors">{standard.code}</CardTitle>
              <Badge variant="secondary" className="mt-1">
                {standard.category}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="font-medium mb-2 group-hover:text-primary transition-colors">{translatedTitle}</h3>
        <p className="text-sm text-muted-foreground">
          {translatedDescription.length > 120 ? translatedDescription.substring(0, 120) + '...' : translatedDescription}
        </p>
      </CardContent>
    </Card>
  )
}

export const getAllStandards = (t: (key: string) => string) => [
  // Quality Management
  {
    code: "ISO 9001:2015",
    title: "Quality Management Systems",
    description: "Specifies requirements for a Quality Management System (QMS) to ensure consistent product/service quality, enhance customer satisfaction, and support continual improvement.",
    category: t('quality'),
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 9000",
    title: "Quality Management Systems - Fundamentals and Vocabulary",
    description: "Describes fundamental concepts and principles of quality management",
    category: t('quality'),
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 9004",
    title: "Managing for Sustained Success",
    description: "Guidance to enhance performance through quality management",
    category: t('quality'),
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 13485",
    title: "Medical Devices Quality Management",
    description: "Specifies requirements for a Quality Management System for medical devices, focusing on safety and regulatory compliance.",
    category: t('quality'),
    icon: Shield,
    color: "bg-blue-500"
  },
  
  // Environmental Management
  {
    code: "ISO 14001:2015",
    title: "Environmental Management Systems",
    description: "Sets out the criteria for an Environmental Management System (EMS) to help organizations minimize their environmental impact, comply with regulations, and improve environmental performance.",
    category: t('environment'),
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 14040",
    title: "Life Cycle Assessment - Principles and Framework",
    description: "Principles and framework for life cycle assessment",
    category: t('environment'),
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 14044",
    title: "Life Cycle Assessment - Requirements and Guidelines",
    description: "Requirements and guidelines for life cycle assessment studies",
    category: t('environment'),
    icon: Leaf,
    color: "bg-green-500"
  },
  
  // Information Security
  {
    code: "ISO 27001:2022",
    title: "Information Security Management Systems",
    description: "Specifies requirements for an Information Security Management System (ISMS) to protect sensitive data and manage information security risks.",
    category: t('security'),
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 27002",
    title: "Information Security Controls",
    description: "Provides guidelines and best practices for selecting and implementing information security controls from ISO 27001.",
    category: t('security'),
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO/IEC 27701:2019",
    title: "Privacy Information Management",
    description: "Extends ISO 27001 to include Privacy Information Management (PIMS), helping organizations manage personally identifiable information (PII) and comply with data privacy laws like GDPR.",
    category: t('security'),
    icon: Lock,
    color: "bg-purple-500"
  },
  
  // Health & Safety
  {
    code: "ISO 45001:2018",
    title: "Occupational Health & Safety Management Systems",
    description: "Defines an Occupational Health and Safety Management System (OHSMS) to improve employee safety, reduce workplace risks, and create better working conditions.",
    category: t('safety'),
    icon: Heart,
    color: "bg-red-500"
  },
  {
    code: "ISO 45003",
    title: "Psychological Health and Safety at Work",
    description: "Guidelines for managing psychosocial risks",
    category: t('safety'),
    icon: Heart,
    color: "bg-red-500"
  },
  
  // Energy Management
  {
    code: "ISO 50001",
    title: "Energy Management Systems",
    description: "Specifies requirements for an Energy Management System (EnMS) to improve energy efficiency and reduce energy costs and environmental impact.",
    category: t('energy'),
    icon: Zap,
    color: "bg-yellow-500"
  },
  {
    code: "ISO 50002",
    title: "Energy Audits",
    description: "Requirements with guidance for use on energy audits",
    category: t('energy'),
    icon: Zap,
    color: "bg-yellow-500"
  },
  
  // Risk Management
  {
    code: "ISO 31000:2009",
    title: "Risk Management Guidelines",
    description: "Provides principles and guidelines for risk management, helping organizations identify, assess, and mitigate risks to improve governance and resilience.",
    category: t('risk'),
    icon: Scale,
    color: "bg-orange-500"
  },
  {
    code: "ISO 31010",
    title: "Risk Management - Risk Assessment Techniques",
    description: "Guidance on selection and application of systematic techniques for risk assessment",
    category: t('risk'),
    icon: Scale,
    color: "bg-orange-500"
  },
  
  // IT Service Management
  {
    code: "ISO/IEC 20000-1:2018",
    title: "IT Service Management Systems",
    description: "Specifies requirements for an IT Service Management System (ITSMS) to ensure effective delivery of IT services and continual improvement aligned with business needs.",
    category: t('it'),
    icon: Globe,
    color: "bg-cyan-500"
  },
  
  // Food Safety
  {
    code: "ISO 22000:2018",
    title: "Food Safety Management Systems",
    description: "Specifies requirements for a Food Safety Management System (FSMS) to ensure food is safe throughout the supply chain, from farm to fork.",
    category: t('foodSafety'),
    icon: Shield,
    color: "bg-emerald-500"
  },
  {
    code: "ISO 22716",
    title: "Cosmetics Good Manufacturing Practices",
    description: "Details Good Manufacturing Practices (GMP) for the cosmetic industry, covering production, control, storage, and shipment of products.",
    category: t('foodSafety'),
    icon: Shield,
    color: "bg-emerald-500"
  },
  
  // Business Continuity
  {
    code: "ISO 22301:2012",
    title: "Business Continuity Management Systems",
    description: "Specifies requirements for a Business Continuity Management System (BCMS) to ensure continued operations during disruptive incidents.",
    category: t('continuity'),
    icon: Globe,
    color: "bg-indigo-500"
  },
  {
    code: "ISO 22313",
    title: "Business Continuity Management Systems - Guidance",
    description: "Guidance on the application of ISO 22301",
    category: t('continuity'),
    icon: Globe,
    color: "bg-indigo-500"
  },
  
  // Social Responsibility
  {
    code: "ISO 26000:2010",
    title: "Social Responsibility Guidance",
    description: "Provides guidance on social responsibility, helping organizations operate ethically and sustainably.",
    category: t('social'),
    icon: Heart,
    color: "bg-pink-500"
  },
  
  // Asset Management
  {
    code: "ISO 55001",
    title: "Asset Management Systems",
    description: "Requirements for establishing, implementing, maintaining and continually improving an asset management system",
    category: t('asset'),
    icon: Factory,
    color: "bg-gray-500"
  },
  {
    code: "ISO 41001",
    title: "Facility Management Systems",
    description: "Specifies requirements for a Facility Management System (FMS), supporting effective and efficient management of facility-related activities.",
    category: t('asset'),
    icon: Factory,
    color: "bg-gray-500"
  },
  
  // Healthcare and Medical
  {
    code: "ISO 15189",
    title: "Medical Laboratory Quality",
    description: "Specifies quality and competence requirements for medical laboratories, including lab processes, patient care, and data integrity.",
    category: t('healthcare'),
    icon: Heart,
    color: "bg-red-400"
  },
  {
    code: "ISO 14971:2019",
    title: "Medical Device Risk Management",
    description: "Specifies the application of risk management to medical devices, covering the identification, evaluation, control, and monitoring of risks throughout a product's lifecycle.",
    category: t('healthcare'),
    icon: Heart,
    color: "bg-red-400"
  }
]

// Static export for other components that need the standards list
export const allStandards = [
  {
    code: "ISO 9001:2015",
    title: "Quality Management Systems",
    description: "Specifies requirements for a Quality Management System (QMS) to ensure consistent product/service quality, enhance customer satisfaction, and support continual improvement.",
    category: "Quality",
    icon: Shield,
    color: "bg-blue-500"
  },
  {
    code: "ISO 14001:2015",
    title: "Environmental Management Systems",
    description: "Sets out the criteria for an Environmental Management System (EMS) to help organizations minimize their environmental impact, comply with regulations, and improve environmental performance.",
    category: "Environment",
    icon: Leaf,
    color: "bg-green-500"
  },
  {
    code: "ISO 27001:2022",
    title: "Information Security Management Systems",
    description: "Specifies requirements for an Information Security Management System (ISMS) to protect sensitive data and manage information security risks.",
    category: "Security",
    icon: Lock,
    color: "bg-purple-500"
  },
  {
    code: "ISO 45001:2018",
    title: "Occupational Health & Safety Management Systems",
    description: "Defines an Occupational Health and Safety Management System (OHSMS) to improve employee safety, reduce workplace risks, and create better working conditions.",
    category: "Safety",
    icon: Heart,
    color: "bg-red-500"
  },
  {
    code: "ISO 50001",
    title: "Energy Management Systems",
    description: "Specifies requirements for an Energy Management System (EnMS) to improve energy efficiency and reduce energy costs and environmental impact.",
    category: "Energy",
    icon: Zap,
    color: "bg-yellow-500"
  },
  {
    code: "ISO 31000:2009",
    title: "Risk Management Guidelines",
    description: "Provides principles and guidelines for risk management, helping organizations identify, assess, and mitigate risks to improve governance and resilience.",
    category: "Risk",
    icon: Scale,
    color: "bg-orange-500"
  },
  {
    code: "ISO/IEC 20000-1:2018",
    title: "IT Service Management Systems",
    description: "Specifies requirements for an IT Service Management System (ITSMS) to ensure effective delivery of IT services and continual improvement aligned with business needs.",
    category: "IT",
    icon: Globe,
    color: "bg-cyan-500"
  },
  {
    code: "ISO 22000:2018",
    title: "Food Safety Management Systems",
    description: "Specifies requirements for a Food Safety Management System (FSMS) to ensure food is safe throughout the supply chain, from farm to fork.",
    category: "Food Safety",
    icon: Shield,
    color: "bg-emerald-500"
  }
]

export default function ISOStandard() {
  const { t } = useLanguage()
  const [showAllStandards, setShowAllStandards] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(t('all'))

  // Get translated standards
  const allStandards = useMemo(() => getAllStandards(t), [t])

  // Get unique categories for filtering
  const categories = useMemo(() => {
    const cats = [t('all'), ...new Set(allStandards.map(standard => standard.category))]
    return cats.sort()
  }, [t, allStandards])

  // Filter standards based on search query and category
  const filteredStandards = useMemo(() => {
    let filtered = allStandards
    
    // Filter by category
    if (selectedCategory !== t('all')) {
      filtered = filtered.filter(standard => standard.category === selectedCategory)
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(standard => 
        standard.code.toLowerCase().includes(query) ||
        standard.title.toLowerCase().includes(query) ||
        standard.description.toLowerCase().includes(query) ||
        standard.category.toLowerCase().includes(query)
      )
    }
    
    return filtered
  }, [searchQuery, selectedCategory, t, allStandards])

  const clearSearch = () => {
    setSearchQuery('')
    setSelectedCategory(t('all'))
  }

  return (
    <div className="space-y-6">
      {/* Unified Chat Interface */}
      <UnifiedChat
        agentType="iso-standard"
        agentName={t('isoStandards') + " " + t('guide')}
        agentDescription={t('guideForISOStandards')}
        agentIcon={BookOpen}
        agentColor="bg-blue-500"
      />

      {/* Popular Standards */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">{t('popularISOStandards')}</h2>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowAllStandards(!showAllStandards)}
            className="flex items-center gap-2"
          >
            {showAllStandards ? (
              <>
                <ChevronUp className="w-4 h-4" />
                {t('hideAllStandards')}
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                {t('viewAllStandards')}
              </>
            )}
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getPopularStandards(t).map((standard) => (
            <TranslatedPopularStandard key={standard.code} standard={standard} t={t} />
          ))}
        </div>
      </div>

      {/* All Standards - Expandable Section */}
      {showAllStandards && (
        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">{t('allISOStandards')}</h2>
            <p className="text-muted-foreground">
              {t('comprehensiveCollection')}
            </p>
            
            {/* Search and Filter Section */}
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder={t('searchISOStandards')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                    onClick={() => setSearchQuery('')}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
              
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className="text-xs"
                  >
                    {category}
                  </Button>
                ))}
              </div>
              
              {/* Search Results Info */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {searchQuery || selectedCategory !== t('all') ? (
                    t('showingResults').replace('{count}', filteredStandards.length.toString()).replace('{total}', allStandards.length.toString())
                  ) : (
                    t('showingAllStandards').replace('{total}', allStandards.length.toString())
                  )}
                </p>
                {(searchQuery || selectedCategory !== t('all')) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearSearch}
                    className="text-xs"
                  >
                    {t('clearFilters')}
                  </Button>
                )}
              </div>
            </div>
          </div>
          
          {/* Standards Grid */}
          {filteredStandards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStandards.map((standard) => (
                <TranslatedStandard key={standard.code} standard={standard} t={t} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium mb-2">{t('noStandardsFound')}</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? (
                  t('noStandardsMatch').replace('{query}', searchQuery)
                ) : (
                  t('noStandardsInCategory').replace('{category}', selectedCategory)
                )}
              </p>
              <Button variant="outline" onClick={clearSearch}>
                {t('clearFilters')}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}