/**
 * Translation dictionaries for UI elements
 * This provides static translations for common UI elements
 * For dynamic content, use the NLLB translation service
 */

export type Language = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'zh' | 'ja' | 'ko' | 'ar' | 'hi' | 'sw' | 'tn'

export interface TranslationDictionary {
  // Common UI elements
  hello: string
  welcome: string
  loading: string
  error: string
  success: string
  cancel: string
  save: string
  delete: string
  edit: string
  close: string
  submit: string
  search: string
  
  // Navigation
  dashboard: string
  documents: string
  chat: string
  settings: string
  profile: string
  logout: string
  
  // Chat interface
  newChat: string
  sendMessage: string
  typing: string
  thinking: string
  
  // Document generation
  generateDocument: string
  documentTitle: string
  documentType: string
  industry: string
  standard: string
  
  // ISO Standards
  isoStandards: string
  qualityManagement: string
  environmentalManagement: string
  informationSecurity: string
  occupationalSafety: string
  
  // Language settings
  languageSettings: string
  interfaceLanguage: string
  aiLanguage: string
  chooseLanguage: string
  
  // Messages
  howCanIHelp: string
  askMeAnything: string
  processingRequest: string
  generatingResponse: string
  
  // Additional UI elements
  help: string
  online: string
  manageSubscription: string
  accessRestricted: string
  training: string
  
  // Page content
  popularISOStandards: string
  hideAllStandards: string
  allISOStandards: string
  comprehensiveCollection: string
  quality: string
  environment: string
  security: string
  safety: string
  qualityManagementSystems: string
  informationSecuritySystems: string
  occupationalHealthSafety: string
  requirementsForQuality: string
  environmentalSystemsRequirements: string
  informationSecurityManagement: string
  occupationalHealthSafetyManagement: string
  
  // Agent descriptions
  guideForISOStandards: string
  createISODocuments: string
  prepareForAudits: string
  isoTrainingModules: string
  documentStorageChat: string
  viewPlansAndBilling: string
  
  // Common actions
  create: string
  view: string
  manage: string
  prepare: string
  guide: string
  
  // New UI strings for ISO page
  viewAllStandards: string
  searchISOStandards: string
  clearFilters: string
  showingResults: string
  showingAllStandards: string
  noStandardsFound: string
  noStandardsMatch: string
  noStandardsInCategory: string
  all: string
  
  // Category names
  quality: string
  environment: string
  security: string
  safety: string
  energy: string
  risk: string
  it: string
  foodSafety: string
  research: string
  continuity: string
  social: string
  hr: string
  compliance: string
  ai: string
  education: string
  asset: string
  healthcare: string
  events: string
  securityOps: string
  language: string
  automotive: string
  accessibility: string
  
  // Errors
  connectionError: string
  translationError: string
  serverError: string
  
  // Index page translations
  welcomeToCIVA: string
  aiPoweredISOCompliance: string
  comprehensiveAIPlatform: string
  getStarted: string
  exploreTraining: string
  explore: string
  signOut: string
  redirectingToDashboard: string
  aiPoweredAgents: string
  fiveSpecializedAgents: string
  whyChooseCIVA: string
  builtForModernOrganizations: string
  aiPoweredIntelligence: string
  advancedAIAgents: string
  comprehensiveDocumentation: string
  generateManageMaintain: string
  continuousLearning: string
  stayUpdatedLatestStandards: string
  readyToTransform: string
  joinThousandsOrganizations: string
  startYourJourney: string
  
  // Agent features
  standardRecommendations: string
  complianceGuidance: string
  bestPractices: string
  autoGeneration: string
  customizableTemplates: string
  professionalFormatting: string
  dynamicQuestions: string
  instantFeedback: string
  progressTracking: string
  interactiveContent: string
  certificationPaths: string
  progressAnalytics: string
  smartSearch: string
  aiAssistant: string
  documentManagement: string
  
  // Stats labels
  aiAgents: string
  documentTemplates: string
  trainingModules: string
  
  // Auth page translations
  yourAIPoweredISO: string
  signIn: string
  signUp: string
  enterCredentials: string
  createAccount: string
  signUpToStart: string
  email: string
  password: string
  confirmPassword: string
  yourPassword: string
  createPassword: string
  confirmYourPassword: string
  signingIn: string
  creatingAccount: string
  forgotPassword: string
  backToHome: string
  passwordMismatch: string
  passwordsDoNotMatch: string
  passwordTooShort: string
  passwordMinLength: string
  accountCreated: string
  canNowSignIn: string
  signUpFailed: string
  welcomeBack: string
  successfullySignedIn: string
  signInFailed: string
  
  // Admin page translations
  superAdminDashboard: string
  manageUsersMonitorSystem: string
  totalUsers: string
  activeUsers: string
  superAdmins: string
  ragChunks: string
  userManagement: string
  viewManageAllUsers: string
  searchUsersByEmail: string
  allRoles: string
  superAdmin: string
  user: string
  allStatus: string
  active: string
  suspended: string
  inactive: string
  role: string
  status: string
  lastLogin: string
  actions: string
  never: string
  noUsersFound: string
  
  // Subscription page translations
  manageYourSubscription: string
  chooseYourPlan: string
  addRemoveAgents: string
  selectAIAgentsYouNeed: string
  daysLeftInTrial: string
  currentSubscription: string
  selectAIAgents: string
  pricingSummary: string
  subtotal: string
  bundleDiscount: string
  total: string
  month: string
  updateSubscription: string
  subscribeNow: string
  processing: string
  whatsIncluded: string
  unlimitedDocumentGeneration: string
  prioritySupport: string
  regularUpdates: string
  dataSecurityPrivacy: string
  cancelAnytime: string
  
  // Settings dialog translations
  customizeExperience: string
  editProfile: string
  updatePersonalInfo: string
  firstName: string
  lastName: string
  enterFirstName: string
  enterLastName: string
  emailCannotBeChanged: string
  saving: string
  saveProfile: string
  choosePreferredLanguage: string
  
  // Training page
  aiTrainingQuiz: string
  testYourKnowledge: string
}
export const translations: Record<Language, TranslationDictionary> = {
  en: {
    // Common UI elements
    hello: "Hello",
    welcome: "Welcome",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    close: "Close",
    submit: "Submit",
    search: "Search",
    
    // Navigation
    dashboard: "Dashboard",
    documents: "Documents",
    chat: "Chat",
    settings: "Settings",
    profile: "Profile",
    logout: "Logout",
    
    // Chat interface
    newChat: "New Chat",
    sendMessage: "Send Message",
    typing: "Typing...",
    thinking: "Thinking...",
    
    // Document generation
    generateDocument: "Generate Document",
    documentTitle: "Document Title",
    documentType: "Document Type",
    industry: "Industry",
    standard: "Standard",
    
    // ISO Standards
    isoStandards: "ISO Standards",
    qualityManagement: "Quality Management Systems",
    environmentalManagement: "Environmental Management",
    informationSecurity: "Information Security",
    occupationalSafety: "Occupational Health & Safety",
    
    // Language settings
    languageSettings: "Language Settings",
    interfaceLanguage: "Interface Language",
    aiLanguage: "AI Language",
    chooseLanguage: "Choose your preferred language for the interface and AI-generated content",
    
    // Messages
    howCanIHelp: "How can I assist you today with ISO standards or compliance-related questions?",
    askMeAnything: "I'm here to help with your questions. Please ask me anything!",
    processingRequest: "Processing your request...",
    generatingResponse: "Generating response...",
    
    // Additional UI elements
    help: "Help",
    online: "Online",
    manageSubscription: "Manage Subscription",
    accessRestricted: "Access Restricted",
    training: "Training",
    
    // Page content
    popularISOStandards: "Popular ISO Standards",
    hideAllStandards: "Hide All Standards",
    allISOStandards: "All ISO Standards",
    comprehensiveCollection: "Comprehensive collection of ISO standards across all categories",
    quality: "Quality",
    environment: "Environment",
    security: "Security",
    safety: "Safety",
    qualityManagementSystems: "Quality Management Systems",
    informationSecuritySystems: "Information Security",
    occupationalHealthSafety: "Occupational Health & Safety",
    requirementsForQuality: "Requirements for quality management systems",
    environmentalSystemsRequirements: "Environmental management systems requirements",
    informationSecurityManagement: "Information security management systems",
    occupationalHealthSafetyManagement: "Occupational health and safety management systems",
    
    // Agent descriptions
    guideForISOStandards: "Guide for ISO standards and their applications",
    createISODocuments: "Create ISO standard documents",
    prepareForAudits: "Prepare for internal and external audits",
    isoTrainingModules: "ISO standards training modules",
    documentStorageChat: "Document storage and AI-powered chat",
    viewPlansAndBilling: "View plans & billing",
    
    // Common actions
    create: "Create",
    view: "View",
    manage: "Manage",
    prepare: "Prepare",
    guide: "Guide",
    
    // New UI strings for ISO page
    viewAllStandards: "View All Standards",
    searchISOStandards: "Search ISO standards...",
    clearFilters: "Clear filters",
    showingResults: "Showing {count} of {total} standards",
    showingAllStandards: "Showing all {total} standards",
    noStandardsFound: "No standards found",
    noStandardsMatch: "No standards match your search for \"{query}\"",
    noStandardsInCategory: "No standards found in the \"{category}\" category",
    all: "All",
    
    // Errors
    connectionError: "Connection error. Please check your internet connection.",
    translationError: "Translation failed. Using original language.",
    serverError: "Server error. Please try again later.",
    
    // Category names
    quality: "Quality",
    environment: "Environment", 
    security: "Security",
    safety: "Safety",
    energy: "Energy",
    risk: "Risk",
    it: "IT",
    foodSafety: "Food Safety",
    research: "Research",
    continuity: "Continuity",
    social: "Social",
    hr: "HR",
    compliance: "Compliance",
    ai: "AI",
    education: "Education",
    asset: "Asset",
    healthcare: "Healthcare",
    events: "Events",
    securityOps: "Security Ops",
    language: "Language",
    automotive: "Automotive",
    accessibility: "Accessibility",
    
    // Index page translations
    welcomeToCIVA: "Welcome to CIVA",
    aiPoweredISOCompliance: "AI-Powered ISO Compliance Platform",
    comprehensiveAIPlatform: "Your comprehensive AI-powered platform for ISO standards compliance, documentation, training, and audit preparation",
    getStarted: "Get Started",
    exploreTraining: "Explore Training",
    explore: "Explore",
    signOut: "Sign Out",
    redirectingToDashboard: "Redirecting to dashboard...",
    aiPoweredAgents: "AI-Powered Agents",
    fiveSpecializedAgents: "Five specialized AI agents designed to streamline your ISO compliance journey",
    whyChooseCIVA: "Why Choose CIVA?",
    builtForModernOrganizations: "Built for modern organizations seeking efficient ISO compliance",
    aiPoweredIntelligence: "AI-Powered Intelligence",
    advancedAIAgents: "Advanced AI agents that understand ISO standards and provide intelligent recommendations",
    comprehensiveDocumentation: "Comprehensive Documentation",
    generateManageMaintain: "Generate, manage, and maintain all your ISO documentation in one centralized platform",
    continuousLearning: "Continuous Learning",
    stayUpdatedLatestStandards: "Stay updated with the latest standards through our comprehensive training modules",
    readyToTransform: "Ready to Transform Your ISO Compliance?",
    joinThousandsOrganizations: "Join thousands of organizations already using CIVA for their ISO management",
    startYourJourney: "Start Your Journey",
    
    // Agent features
    standardRecommendations: "Standard recommendations",
    complianceGuidance: "Compliance guidance",
    bestPractices: "Best practices",
    autoGeneration: "Auto-generation",
    customizableTemplates: "Customizable templates",
    professionalFormatting: "Professional formatting",
    dynamicQuestions: "Dynamic questions",
    instantFeedback: "Instant feedback",
    progressTracking: "Progress tracking",
    interactiveContent: "Interactive content",
    certificationPaths: "Certification paths",
    progressAnalytics: "Progress analytics",
    smartSearch: "Smart search",
    aiAssistant: "AI assistant",
    documentManagement: "Document management",
    
    // Stats labels
    aiAgents: "AI Agents",
    documentTemplates: "Document Templates",
    trainingModules: "Training Modules",
    
    // Auth page translations
    yourAIPoweredISO: "Your AI-Powered ISO Compliance Platform",
    signIn: "Sign In",
    signUp: "Sign Up",
    enterCredentials: "Enter your credentials to access your account",
    createAccount: "Create Account",
    signUpToStart: "Sign up to start your ISO compliance journey",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    yourPassword: "Your password",
    createPassword: "Create a password",
    confirmYourPassword: "Confirm your password",
    signingIn: "Signing in...",
    creatingAccount: "Creating account...",
    forgotPassword: "Forgot password?",
    backToHome: "Back to Home",
    passwordMismatch: "Password mismatch",
    passwordsDoNotMatch: "Passwords do not match",
    passwordTooShort: "Password too short",
    passwordMinLength: "Password must be at least 6 characters",
    accountCreated: "Account created successfully!",
    canNowSignIn: "You can now sign in with your credentials",
    signUpFailed: "Sign up failed",
    welcomeBack: "Welcome back!",
    successfullySignedIn: "You have successfully signed in",
    signInFailed: "Sign in failed",
    
    // Admin page translations
    superAdminDashboard: "Super Admin Dashboard",
    manageUsersMonitorSystem: "Manage users and monitor system performance",
    totalUsers: "Total Users",
    activeUsers: "Active Users",
    superAdmins: "Super Admins",
    ragChunks: "RAG Chunks",
    userManagement: "User Management",
    viewManageAllUsers: "View and manage all users in the system",
    searchUsersByEmail: "Search users by email...",
    allRoles: "All Roles",
    superAdmin: "Super Admin",
    user: "User",
    allStatus: "All Status",
    active: "Active",
    suspended: "Suspended",
    inactive: "Inactive",
    role: "Role",
    status: "Status",
    lastLogin: "Last Login",
    actions: "Actions",
    never: "Never",
    noUsersFound: "No users found",
    
    // Subscription page translations
    manageYourSubscription: "Manage Your Subscription",
    chooseYourPlan: "Choose Your Plan",
    addRemoveAgents: "Add or remove AI agents from your subscription",
    selectAIAgentsYouNeed: "Select the AI agents you need for your organization",
    daysLeftInTrial: "days left in trial",
    currentSubscription: "Current Subscription",
    selectAIAgents: "Select AI Agents",
    pricingSummary: "Pricing Summary",
    subtotal: "Subtotal",
    bundleDiscount: "Bundle Discount",
    total: "Total",
    month: "month",
    updateSubscription: "Update Subscription",
    subscribeNow: "Subscribe Now",
    processing: "Processing...",
    whatsIncluded: "What's Included",
    unlimitedDocumentGeneration: "Unlimited document generation",
    prioritySupport: "Priority support",
    regularUpdates: "Regular updates",
    dataSecurityPrivacy: "Data security & privacy",
    cancelAnytime: "Cancel anytime",
    
    // Settings dialog translations
    customizeExperience: "Customize your experience",
    editProfile: "Edit Profile",
    updatePersonalInfo: "Update your personal information",
    firstName: "First Name",
    lastName: "Last Name",
    enterFirstName: "Enter your first name",
    enterLastName: "Enter your last name",
    emailCannotBeChanged: "Email cannot be changed",
    saving: "Saving...",
    saveProfile: "Save Profile",
    choosePreferredLanguage: "Choose your preferred language",
    
    // Training page
    aiTrainingQuiz: "AI Training Quiz",
    testYourKnowledge: "Test your knowledge with AI-powered quizzes"
  },
  
  hi: {
    // Common UI elements
    hello: "नमस्ते",
    welcome: "स्वागत है",
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    success: "सफलता",
    cancel: "रद्द करें",
    save: "सहेजें",
    delete: "हटाएं",
    edit: "संपादित करें",
    close: "बंद करें",
    submit: "जमा करें",
    search: "खोजें",
    
    // Navigation
    dashboard: "डैशबोर्ड",
    documents: "दस्तावेज़",
    chat: "चैट",
    settings: "सेटिंग्स",
    profile: "प्रोफ़ाइल",
    logout: "लॉगआउट",
    
    // Chat interface
    newChat: "नई चैट",
    sendMessage: "संदेश भेजें",
    typing: "टाइप कर रहे हैं...",
    thinking: "सोच रहे हैं...",
    
    // Document generation
    generateDocument: "दस्तावेज़ बनाएं",
    documentTitle: "दस्तावेज़ शीर्षक",
    documentType: "दस्तावेज़ प्रकार",
    industry: "उद्योग",
    standard: "मानक",
    
    // ISO Standards
    isoStandards: "ISO मानक",
    qualityManagement: "गुणवत्ता प्रबंधन प्रणाली",
    environmentalManagement: "पर्यावरण प्रबंधन",
    informationSecurity: "सूचना सुरक्षा",
    occupationalSafety: "व्यावसायिक स्वास्थ्य और सुरक्षा",
    
    // Language settings
    languageSettings: "भाषा सेटिंग्स",
    interfaceLanguage: "इंटरफ़ेस भाषा",
    aiLanguage: "AI भाषा",
    chooseLanguage: "इंटरफ़ेस और AI-जनरेटेड सामग्री के लिए अपनी पसंदीदा भाषा चुनें",
    
    // Messages
    howCanIHelp: "आज मैं ISO मानकों या अनुपालन संबंधी प्रश्नों में आपकी कैसे सहायता कर सकता हूं?",
    askMeAnything: "मैं आपके प्रश्नों में मदद के लिए यहां हूं। कृपया मुझसे कुछ भी पूछें!",
    processingRequest: "आपके अनुरोध को संसाधित कर रहे हैं...",
    generatingResponse: "प्रतिक्रिया तैयार कर रहे हैं...",
    
    // Additional UI elements
    help: "सहायता",
    online: "ऑनलाइन",
    manageSubscription: "सदस्यता प्रबंधित करें",
    accessRestricted: "पहुंच प्रतिबंधित",
    training: "प्रशिक्षण",
    
    // Page content
    popularISOStandards: "लोकप्रिय ISO मानक",
    hideAllStandards: "सभी मानक छुपाएं",
    allISOStandards: "सभी ISO मानक",
    comprehensiveCollection: "सभी श्रेणियों में ISO मानकों का व्यापक संग्रह",
    quality: "गुणवत्ता",
    environment: "पर्यावरण",
    security: "सुरक्षा",
    safety: "सुरक्षा",
    qualityManagementSystems: "गुणवत्ता प्रबंधन प्रणाली",
    informationSecuritySystems: "सूचना सुरक्षा",
    occupationalHealthSafety: "व्यावसायिक स्वास्थ्य और सुरक्षा",
    requirementsForQuality: "गुणवत्ता प्रबंधन प्रणालियों के लिए आवश्यकताएं",
    environmentalSystemsRequirements: "पर्यावरण प्रबंधन प्रणाली आवश्यकताएं",
    informationSecurityManagement: "सूचना सुरक्षा प्रबंधन प्रणाली",
    occupationalHealthSafetyManagement: "व्यावसायिक स्वास्थ्य और सुरक्षा प्रबंधन प्रणाली",
    
    // Agent descriptions
    guideForISOStandards: "ISO मानकों और उनके अनुप्रयोगों के लिए गाइड",
    createISODocuments: "ISO मानक दस्तावेज़ बनाएं",
    prepareForAudits: "आंतरिक और बाहरी ऑडिट की तैयारी करें",
    isoTrainingModules: "ISO मानक प्रशिक्षण मॉड्यूल",
    documentStorageChat: "दस्तावेज़ भंडारण और AI-संचालित चैट",
    viewPlansAndBilling: "योजनाएं और बिलिंग देखें",
    
    // Common actions
    create: "बनाएं",
    view: "देखें",
    manage: "प्रबंधित करें",
    prepare: "तैयार करें",
    guide: "गाइड",
    
    // New UI strings for ISO page
    viewAllStandards: "सभी मानक देखें",
    searchISOStandards: "ISO मानक खोजें...",
    clearFilters: "फ़िल्टर साफ़ करें",
    showingResults: "{total} में से {count} मानक दिखा रहे हैं",
    showingAllStandards: "सभी {total} मानक दिखा रहे हैं",
    noStandardsFound: "कोई मानक नहीं मिला",
    noStandardsMatch: "\"{query}\" की खोज के लिए कोई मानक मेल नहीं खाता",
    noStandardsInCategory: "\"{category}\" श्रेणी में कोई मानक नहीं मिला",
    all: "सभी",
    
    // Errors
    connectionError: "कनेक्शन त्रुटि। कृपया अपना इंटरनेट कनेक्शन जांचें।",
    translationError: "अनुवाद असफल। मूल भाषा का उपयोग कर रहे हैं।",
    serverError: "सर्वर त्रुटि। कृपया बाद में पुनः प्रयास करें।",
    
    // Category names
    quality: "गुणवत्ता",
    environment: "पर्यावरण", 
    security: "सुरक्षा",
    safety: "सुरक्षा",
    energy: "ऊर्जा",
    risk: "जोखिम",
    it: "आईटी",
    foodSafety: "खाद्य सुरक्षा",
    research: "अनुसंधान",
    continuity: "निरंतरता",
    social: "सामाजिक",
    hr: "मानव संसाधन",
    compliance: "अनुपालन",
    ai: "कृत्रिम बुद्धिमत्ता",
    education: "शिक्षा",
    asset: "संपत्ति",
    healthcare: "स्वास्थ्य सेवा",
    events: "कार्यक्रम",
    securityOps: "सुरक्षा संचालन",
    language: "भाषा",
    automotive: "ऑटोमोटिव",
    accessibility: "पहुंच",
    
    // Index page translations
    welcomeToCIVA: "CIVA में आपका स्वागत है",
    aiPoweredISOCompliance: "AI-संचालित ISO अनुपालन प्लेटफॉर्म",
    comprehensiveAIPlatform: "ISO मानक अनुपालन, दस्तावेज़ीकरण, प्रशिक्षण और ऑडिट तैयारी के लिए आपका व्यापक AI-संचालित प्लेटफॉर्म",
    getStarted: "शुरू करें",
    exploreTraining: "प्रशिक्षण देखें",
    explore: "देखें",
    signOut: "साइन आउट",
    redirectingToDashboard: "डैशबोर्ड पर रीडायरेक्ट कर रहे हैं...",
    aiPoweredAgents: "AI-संचालित एजेंट",
    fiveSpecializedAgents: "आपकी ISO अनुपालन यात्रा को सुव्यवस्थित करने के लिए डिज़ाइन किए गए पांच विशेष AI एजेंट",
    whyChooseCIVA: "CIVA क्यों चुनें?",
    builtForModernOrganizations: "कुशल ISO अनुपालन चाहने वाले आधुनिक संगठनों के लिए निर्मित",
    aiPoweredIntelligence: "AI-संचालित बुद्धिमत्ता",
    advancedAIAgents: "उन्नत AI एजेंट जो ISO मानकों को समझते हैं और बुद्धिमान सिफारिशें प्रदान करते हैं",
    comprehensiveDocumentation: "व्यापक दस्तावेज़ीकरण",
    generateManageMaintain: "एक केंद्रीकृत प्लेटफॉर्म में अपने सभी ISO दस्तावेज़ों को उत्पन्न, प्रबंधित और बनाए रखें",
    continuousLearning: "निरंतर सीखना",
    stayUpdatedLatestStandards: "हमारे व्यापक प्रशिक्षण मॉड्यूल के माध्यम से नवीनतम मानकों के साथ अपडेट रहें",
    readyToTransform: "अपने ISO अनुपालन को बदलने के लिए तैयार हैं?",
    joinThousandsOrganizations: "अपने ISO प्रबंधन के लिए पहले से ही CIVA का उपयोग कर रहे हजारों संगठनों में शामिल हों",
    startYourJourney: "अपनी यात्रा शुरू करें",
    
    // Agent features
    standardRecommendations: "मानक सिफारिशें",
    complianceGuidance: "अनुपालन मार्गदर्शन",
    bestPractices: "सर्वोत्तम प्रथाएं",
    autoGeneration: "स्वचालित उत्पादन",
    customizableTemplates: "अनुकूलन योग्य टेम्प्लेट",
    professionalFormatting: "पेशेवर स्वरूपण",
    dynamicQuestions: "गतिशील प्रश्न",
    instantFeedback: "तत्काल प्रतिक्रिया",
    progressTracking: "प्रगति ट्रैकिंग",
    interactiveContent: "इंटरैक्टिव सामग्री",
    certificationPaths: "प्रमाणन पथ",
    progressAnalytics: "प्रगति विश्लेषण",
    smartSearch: "स्मार्ट खोज",
    aiAssistant: "AI सहायक",
    documentManagement: "दस्तावेज़ प्रबंधन",
    
    // Stats labels
    aiAgents: "AI एजेंट",
    documentTemplates: "दस्तावेज़ टेम्प्लेट",
    trainingModules: "प्रशिक्षण मॉड्यूल",
    
    // Auth page translations
    yourAIPoweredISO: "आपका AI-संचालित ISO अनुपालन प्लेटफॉर्म",
    signIn: "साइन इन",
    signUp: "साइन अप",
    enterCredentials: "अपने खाते तक पहुंचने के लिए अपनी साख दर्ज करें",
    createAccount: "खाता बनाएं",
    signUpToStart: "अपनी ISO अनुपालन यात्रा शुरू करने के लिए साइन अप करें",
    email: "ईमेल",
    password: "पासवर्ड",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    yourPassword: "आपका पासवर्ड",
    createPassword: "एक पासवर्ड बनाएं",
    confirmYourPassword: "अपने पासवर्ड की पुष्टि करें",
    signingIn: "साइन इन कर रहे हैं...",
    creatingAccount: "खाता बना रहे हैं...",
    forgotPassword: "पासवर्ड भूल गए?",
    backToHome: "होम पर वापस",
    passwordMismatch: "पासवर्ड मेल नहीं खाता",
    passwordsDoNotMatch: "पासवर्ड मेल नहीं खाते",
    passwordTooShort: "पासवर्ड बहुत छोटा",
    passwordMinLength: "पासवर्ड कम से कम 6 अक्षर का होना चाहिए",
    accountCreated: "खाता सफलतापूर्वक बनाया गया!",
    canNowSignIn: "अब आप अपनी साख के साथ साइन इन कर सकते हैं",
    signUpFailed: "साइन अप असफल",
    welcomeBack: "वापसी पर स्वागत है!",
    successfullySignedIn: "आपने सफलतापूर्वक साइन इन किया है",
    signInFailed: "साइन इन असफल",
    
    // Admin page translations
    superAdminDashboard: "सुपर एडमिन डैशबोर्ड",
    manageUsersMonitorSystem: "उपयोगकर्ताओं का प्रबंधन करें और सिस्टम प्रदर्शन की निगरानी करें",
    totalUsers: "कुल उपयोगकर्ता",
    activeUsers: "सक्रिय उपयोगकर्ता",
    superAdmins: "सुपर एडमिन",
    ragChunks: "RAG चंक्स",
    userManagement: "उपयोगकर्ता प्रबंधन",
    viewManageAllUsers: "सिस्टम में सभी उपयोगकर्ताओं को देखें और प्रबंधित करें",
    searchUsersByEmail: "ईमेल द्वारा उपयोगकर्ताओं को खोजें...",
    allRoles: "सभी भूमिकाएं",
    superAdmin: "सुपर एडमिन",
    user: "उपयोगकर्ता",
    allStatus: "सभी स्थिति",
    active: "सक्रिय",
    suspended: "निलंबित",
    inactive: "निष्क्रिय",
    role: "भूमिका",
    status: "स्थिति",
    lastLogin: "अंतिम लॉगिन",
    actions: "क्रियाएं",
    never: "कभी नहीं",
    noUsersFound: "कोई उपयोगकर्ता नहीं मिला",
    
    // Subscription page translations
    manageYourSubscription: "अपनी सदस्यता प्रबंधित करें",
    chooseYourPlan: "अपनी योजना चुनें",
    addRemoveAgents: "अपनी सदस्यता से AI एजेंट जोड़ें या हटाएं",
    selectAIAgentsYouNeed: "अपने संगठन के लिए आवश्यक AI एजेंट चुनें",
    daysLeftInTrial: "परीक्षण में दिन शेष",
    currentSubscription: "वर्तमान सदस्यता",
    selectAIAgents: "AI एजेंट चुनें",
    pricingSummary: "मूल्य निर्धारण सारांश",
    subtotal: "उप-योग",
    bundleDiscount: "बंडल छूट",
    total: "कुल",
    month: "महीना",
    updateSubscription: "सदस्यता अपडेट करें",
    subscribeNow: "अभी सदस्यता लें",
    processing: "प्रसंस्करण...",
    whatsIncluded: "क्या शामिल है",
    unlimitedDocumentGeneration: "असीमित दस्तावेज़ उत्पादन",
    prioritySupport: "प्राथमिकता समर्थन",
    regularUpdates: "नियमित अपडेट",
    dataSecurityPrivacy: "डेटा सुरक्षा और गोपनीयता",
    cancelAnytime: "कभी भी रद्द करें",
    
    // Settings dialog translations
    customizeExperience: "अपने अनुभव को अनुकूलित करें",
    editProfile: "प्रोफ़ाइल संपादित करें",
    updatePersonalInfo: "अपनी व्यक्तिगत जानकारी अपडेट करें",
    firstName: "पहला नाम",
    lastName: "अंतिम नाम",
    enterFirstName: "अपना पहला नाम दर्ज करें",
    enterLastName: "अपना अंतिम नाम दर्ज करें",
    emailCannotBeChanged: "ईमेल बदला नहीं जा सकता",
    saving: "सहेज रहे हैं...",
    saveProfile: "प्रोफ़ाइल सहेजें",
    choosePreferredLanguage: "अपनी पसंदीदा भाषा चुनें",
    
    // Training page
    aiTrainingQuiz: "AI प्रशिक्षण प्रश्नोत्तरी",
    testYourKnowledge: "AI-संचालित प्रश्नोत्तरी के साथ अपने ज्ञान का परीक्षण करें"
  },
  
  es: {
    // Common UI elements
    hello: "Hola",
    welcome: "Bienvenido",
    loading: "Cargando...",
    error: "Error",
    success: "Éxito",
    cancel: "Cancelar",
    save: "Guardar",
    delete: "Eliminar",
    edit: "Editar",
    close: "Cerrar",
    submit: "Enviar",
    search: "Buscar",
    
    // Navigation
    dashboard: "Panel de Control",
    documents: "Documentos",
    chat: "Chat",
    settings: "Configuración",
    profile: "Perfil",
    logout: "Cerrar Sesión",
    
    // Chat interface
    newChat: "Nuevo Chat",
    sendMessage: "Enviar Mensaje",
    typing: "Escribiendo...",
    thinking: "Pensando...",
    
    // Document generation
    generateDocument: "Generar Documento",
    documentTitle: "Título del Documento",
    documentType: "Tipo de Documento",
    industry: "Industria",
    standard: "Estándar",
    
    // ISO Standards
    isoStandards: "Estándares ISO",
    qualityManagement: "Sistemas de Gestión de Calidad",
    environmentalManagement: "Gestión Ambiental",
    informationSecurity: "Seguridad de la Información",
    occupationalSafety: "Salud y Seguridad Ocupacional",
    
    // Language settings
    languageSettings: "Configuración de Idioma",
    interfaceLanguage: "Idioma de la Interfaz",
    aiLanguage: "Idioma de IA",
    chooseLanguage: "Elige tu idioma preferido para la interfaz y el contenido generado por IA",
    
    // Messages
    howCanIHelp: "¿Cómo puedo ayudarte hoy con estándares ISO o preguntas relacionadas con el cumplimiento?",
    askMeAnything: "Estoy aquí para ayudar con tus preguntas. ¡Pregúntame lo que quieras!",
    processingRequest: "Procesando tu solicitud...",
    generatingResponse: "Generando respuesta...",
    
    // Additional UI elements
    help: "Ayuda",
    online: "En línea",
    manageSubscription: "Gestionar Suscripción",
    accessRestricted: "Acceso Restringido",
    training: "Entrenamiento",
    
    // Page content
    popularISOStandards: "Estándares ISO Populares",
    hideAllStandards: "Ocultar Todos los Estándares",
    allISOStandards: "Todos los Estándares ISO",
    comprehensiveCollection: "Colección completa de estándares ISO en todas las categorías",
    quality: "Calidad",
    environment: "Medio Ambiente",
    security: "Seguridad",
    safety: "Seguridad",
    qualityManagementSystems: "Sistemas de Gestión de Calidad",
    informationSecuritySystems: "Seguridad de la Información",
    occupationalHealthSafety: "Salud y Seguridad Ocupacional",
    requirementsForQuality: "Requisitos para sistemas de gestión de calidad",
    environmentalSystemsRequirements: "Requisitos de sistemas de gestión ambiental",
    informationSecurityManagement: "Sistemas de gestión de seguridad de la información",
    occupationalHealthSafetyManagement: "Sistemas de gestión de salud y seguridad ocupacional",
    
    // Agent descriptions
    guideForISOStandards: "Guía para estándares ISO y sus aplicaciones",
    createISODocuments: "Crear documentos de estándares ISO",
    prepareForAudits: "Preparar para auditorías internas y externas",
    isoTrainingModules: "Módulos de entrenamiento de estándares ISO",
    documentStorageChat: "Almacenamiento de documentos y chat con IA",
    viewPlansAndBilling: "Ver planes y facturación",
    
    // Common actions
    create: "Crear",
    view: "Ver",
    manage: "Gestionar",
    prepare: "Preparar",
    guide: "Guía",
    
    // New UI strings for ISO page
    viewAllStandards: "Ver Todos los Estándares",
    searchISOStandards: "Buscar estándares ISO...",
    clearFilters: "Limpiar filtros",
    showingResults: "Mostrando {count} de {total} estándares",
    showingAllStandards: "Mostrando todos los {total} estándares",
    noStandardsFound: "No se encontraron estándares",
    noStandardsMatch: "No hay estándares que coincidan con tu búsqueda de \"{query}\"",
    noStandardsInCategory: "No se encontraron estándares en la categoría \"{category}\"",
    all: "Todos",
    
    // Errors
    connectionError: "Error de conexión. Por favor verifica tu conexión a internet.",
    translationError: "Error de traducción. Usando idioma original.",
    serverError: "Error del servidor. Por favor intenta más tarde."
  },
  
  fr: {
    // Common UI elements
    hello: "Bonjour",
    welcome: "Bienvenue",
    loading: "Chargement...",
    error: "Erreur",
    success: "Succès",
    cancel: "Annuler",
    save: "Enregistrer",
    delete: "Supprimer",
    edit: "Modifier",
    close: "Fermer",
    submit: "Soumettre",
    search: "Rechercher",
    
    // Navigation
    dashboard: "Tableau de Bord",
    documents: "Documents",
    chat: "Chat",
    settings: "Paramètres",
    profile: "Profil",
    logout: "Déconnexion",
    
    // Chat interface
    newChat: "Nouveau Chat",
    sendMessage: "Envoyer Message",
    typing: "En train d'écrire...",
    thinking: "En réflexion...",
    
    // Document generation
    generateDocument: "Générer Document",
    documentTitle: "Titre du Document",
    documentType: "Type de Document",
    industry: "Industrie",
    standard: "Standard",
    
    // ISO Standards
    isoStandards: "Normes ISO",
    qualityManagement: "Systèmes de Management de la Qualité",
    environmentalManagement: "Management Environnemental",
    informationSecurity: "Sécurité de l'Information",
    occupationalSafety: "Santé et Sécurité au Travail",
    
    // Language settings
    languageSettings: "Paramètres de Langue",
    interfaceLanguage: "Langue de l'Interface",
    aiLanguage: "Langue IA",
    chooseLanguage: "Choisissez votre langue préférée pour l'interface et le contenu généré par l'IA",
    
    // Messages
    howCanIHelp: "Comment puis-je vous aider aujourd'hui avec les normes ISO ou les questions de conformité?",
    askMeAnything: "Je suis là pour vous aider avec vos questions. N'hésitez pas à me demander!",
    processingRequest: "Traitement de votre demande...",
    generatingResponse: "Génération de la réponse...",
    
    // Additional UI elements
    help: "Aide",
    online: "En ligne",
    manageSubscription: "Gérer l'Abonnement",
    accessRestricted: "Accès Restreint",
    training: "Formation",
    
    // Page content
    popularISOStandards: "Normes ISO Populaires",
    hideAllStandards: "Masquer Toutes les Normes",
    allISOStandards: "Toutes les Normes ISO",
    comprehensiveCollection: "Collection complète de normes ISO dans toutes les catégories",
    quality: "Qualité",
    environment: "Environnement",
    security: "Sécurité",
    safety: "Sécurité",
    qualityManagementSystems: "Systèmes de Management de la Qualité",
    informationSecuritySystems: "Sécurité de l'Information",
    occupationalHealthSafety: "Santé et Sécurité au Travail",
    requirementsForQuality: "Exigences pour les systèmes de management de la qualité",
    environmentalSystemsRequirements: "Exigences des systèmes de management environnemental",
    informationSecurityManagement: "Systèmes de management de la sécurité de l'information",
    occupationalHealthSafetyManagement: "Systèmes de management de la santé et sécurité au travail",
    
    // Agent descriptions
    guideForISOStandards: "Guide pour les normes ISO et leurs applications",
    createISODocuments: "Créer des documents de normes ISO",
    prepareForAudits: "Préparer pour les audits internes et externes",
    isoTrainingModules: "Modules de formation aux normes ISO",
    documentStorageChat: "Stockage de documents et chat IA",
    viewPlansAndBilling: "Voir les plans et la facturation",
    
    // Common actions
    create: "Créer",
    view: "Voir",
    manage: "Gérer",
    prepare: "Préparer",
    guide: "Guide",
    
    // New UI strings for ISO page
    viewAllStandards: "Voir Toutes les Normes",
    searchISOStandards: "Rechercher normes ISO...",
    clearFilters: "Effacer les filtres",
    showingResults: "Affichage de {count} sur {total} normes",
    showingAllStandards: "Affichage de toutes les {total} normes",
    noStandardsFound: "Aucune norme trouvée",
    noStandardsMatch: "Aucune norme ne correspond à votre recherche \"{query}\"",
    noStandardsInCategory: "Aucune norme trouvée dans la catégorie \"{category}\"",
    all: "Toutes",
    
    // Errors
    connectionError: "Erreur de connexion. Veuillez vérifier votre connexion internet.",
    translationError: "Échec de la traduction. Utilisation de la langue originale.",
    serverError: "Erreur serveur. Veuillez réessayer plus tard."
  },
  
  // Add other languages with complete translations
  de: {
    hello: "Hallo", welcome: "Willkommen", loading: "Laden...", error: "Fehler", success: "Erfolg", cancel: "Abbrechen", save: "Speichern", delete: "Löschen", edit: "Bearbeiten", close: "Schließen", submit: "Senden", search: "Suchen", dashboard: "Dashboard", documents: "Dokumente", chat: "Chat", settings: "Einstellungen", profile: "Profil", logout: "Abmelden", newChat: "Neuer Chat", sendMessage: "Nachricht senden", typing: "Tippt...", thinking: "Denkt nach...", generateDocument: "Dokument erstellen", documentTitle: "Dokumenttitel", documentType: "Dokumenttyp", industry: "Branche", standard: "Standard", isoStandards: "ISO-Standards", qualityManagement: "Qualitätsmanagementsysteme", environmentalManagement: "Umweltmanagement", informationSecurity: "Informationssicherheit", occupationalSafety: "Arbeitsschutz", languageSettings: "Spracheinstellungen", interfaceLanguage: "Oberflächensprache", aiLanguage: "KI-Sprache", chooseLanguage: "Wählen Sie Ihre bevorzugte Sprache für die Benutzeroberfläche und KI-generierten Inhalte", howCanIHelp: "Wie kann ich Ihnen heute bei ISO-Standards oder Compliance-Fragen helfen?", askMeAnything: "Ich bin hier, um bei Ihren Fragen zu helfen. Fragen Sie mich gerne!", processingRequest: "Verarbeite Ihre Anfrage...", generatingResponse: "Generiere Antwort...", help: "Hilfe", online: "Online", manageSubscription: "Abonnement verwalten", accessRestricted: "Zugang beschränkt", training: "Schulung", popularISOStandards: "Beliebte ISO-Standards", hideAllStandards: "Alle Standards ausblenden", allISOStandards: "Alle ISO-Standards", comprehensiveCollection: "Umfassende Sammlung von ISO-Standards in allen Kategorien", quality: "Qualität", environment: "Umwelt", security: "Sicherheit", safety: "Sicherheit", qualityManagementSystems: "Qualitätsmanagementsysteme", informationSecuritySystems: "Informationssicherheit", occupationalHealthSafety: "Arbeitsschutz", requirementsForQuality: "Anforderungen für Qualitätsmanagementsysteme", environmentalSystemsRequirements: "Anforderungen an Umweltmanagementsysteme", informationSecurityManagement: "Informationssicherheitsmanagementsysteme", occupationalHealthSafetyManagement: "Arbeitsschutzmanagementsysteme", guideForISOStandards: "Leitfaden für ISO-Standards und ihre Anwendungen", createISODocuments: "ISO-Standard-Dokumente erstellen", prepareForAudits: "Vorbereitung auf interne und externe Audits", isoTrainingModules: "ISO-Standards-Schulungsmodule", documentStorageChat: "Dokumentenspeicherung und KI-Chat", viewPlansAndBilling: "Pläne und Abrechnung anzeigen", create: "Erstellen", view: "Anzeigen", manage: "Verwalten", prepare: "Vorbereiten", guide: "Leitfaden", viewAllStandards: "Alle Standards anzeigen", searchISOStandards: "ISO-Standards suchen...", clearFilters: "Filter löschen", showingResults: "Zeige {count} von {total} Standards", showingAllStandards: "Zeige alle {total} Standards", noStandardsFound: "Keine Standards gefunden", noStandardsMatch: "Keine Standards entsprechen Ihrer Suche nach \"{query}\"", noStandardsInCategory: "Keine Standards in der Kategorie \"{category}\" gefunden", all: "Alle", connectionError: "Verbindungsfehler. Bitte überprüfen Sie Ihre Internetverbindung.", translationError: "Übersetzung fehlgeschlagen. Verwende ursprüngliche Sprache.", serverError: "Serverfehler. Bitte versuchen Sie es später erneut."
  },
  
  // Add remaining languages with basic translations
  it: { hello: "Ciao", welcome: "Benvenuto", loading: "Caricamento...", error: "Errore", success: "Successo", cancel: "Annulla", save: "Salva", delete: "Elimina", edit: "Modifica", close: "Chiudi", submit: "Invia", search: "Cerca", dashboard: "Dashboard", documents: "Documenti", chat: "Chat", settings: "Impostazioni", profile: "Profilo", logout: "Esci", newChat: "Nuova Chat", sendMessage: "Invia Messaggio", typing: "Digitando...", thinking: "Pensando...", generateDocument: "Genera Documento", documentTitle: "Titolo Documento", documentType: "Tipo Documento", industry: "Settore", standard: "Standard", isoStandards: "Standard ISO", qualityManagement: "Sistemi di Gestione Qualità", environmentalManagement: "Gestione Ambientale", informationSecurity: "Sicurezza Informazioni", occupationalSafety: "Salute e Sicurezza Lavorativa", languageSettings: "Impostazioni Lingua", interfaceLanguage: "Lingua Interfaccia", aiLanguage: "Lingua IA", chooseLanguage: "Scegli la tua lingua preferita per l'interfaccia e i contenuti generati dall'IA", howCanIHelp: "Come posso aiutarti oggi con gli standard ISO o domande di conformità?", askMeAnything: "Sono qui per aiutare con le tue domande. Chiedimi pure!", processingRequest: "Elaborando la tua richiesta...", generatingResponse: "Generando risposta...", help: "Aiuto", online: "Online", manageSubscription: "Gestisci Abbonamento", accessRestricted: "Accesso Limitato", training: "Formazione", popularISOStandards: "Standard ISO Popolari", hideAllStandards: "Nascondi Tutti gli Standard", allISOStandards: "Tutti gli Standard ISO", comprehensiveCollection: "Raccolta completa di standard ISO in tutte le categorie", quality: "Qualità", environment: "Ambiente", security: "Sicurezza", safety: "Sicurezza", qualityManagementSystems: "Sistemi di Gestione Qualità", informationSecuritySystems: "Sicurezza Informazioni", occupationalHealthSafety: "Salute e Sicurezza Lavorativa", requirementsForQuality: "Requisiti per sistemi di gestione qualità", environmentalSystemsRequirements: "Requisiti sistemi di gestione ambientale", informationSecurityManagement: "Sistemi di gestione sicurezza informazioni", occupationalHealthSafetyManagement: "Sistemi di gestione salute e sicurezza lavorativa", guideForISOStandards: "Guida per standard ISO e loro applicazioni", createISODocuments: "Crea documenti standard ISO", prepareForAudits: "Prepara per audit interni ed esterni", isoTrainingModules: "Moduli di formazione standard ISO", documentStorageChat: "Archiviazione documenti e chat IA", viewPlansAndBilling: "Visualizza piani e fatturazione", create: "Crea", view: "Visualizza", manage: "Gestisci", prepare: "Prepara", guide: "Guida", viewAllStandards: "Visualizza Tutti gli Standard", searchISOStandards: "Cerca standard ISO...", clearFilters: "Cancella filtri", showingResults: "Mostrando {count} di {total} standard", showingAllStandards: "Mostrando tutti i {total} standard", noStandardsFound: "Nessuno standard trovato", noStandardsMatch: "Nessuno standard corrisponde alla tua ricerca \"{query}\"", noStandardsInCategory: "Nessuno standard trovato nella categoria \"{category}\"", all: "Tutti", connectionError: "Errore di connessione. Controlla la tua connessione internet.", translationError: "Traduzione fallita. Uso lingua originale.", serverError: "Errore server. Riprova più tardi." },
  
  pt: { hello: "Olá", welcome: "Bem-vindo", loading: "Carregando...", error: "Erro", success: "Sucesso", cancel: "Cancelar", save: "Salvar", delete: "Excluir", edit: "Editar", close: "Fechar", submit: "Enviar", search: "Pesquisar", dashboard: "Painel", documents: "Documentos", chat: "Chat", settings: "Configurações", profile: "Perfil", logout: "Sair", newChat: "Novo Chat", sendMessage: "Enviar Mensagem", typing: "Digitando...", thinking: "Pensando...", generateDocument: "Gerar Documento", documentTitle: "Título do Documento", documentType: "Tipo de Documento", industry: "Indústria", standard: "Padrão", isoStandards: "Padrões ISO", qualityManagement: "Sistemas de Gestão da Qualidade", environmentalManagement: "Gestão Ambiental", informationSecurity: "Segurança da Informação", occupationalSafety: "Saúde e Segurança Ocupacional", languageSettings: "Configurações de Idioma", interfaceLanguage: "Idioma da Interface", aiLanguage: "Idioma da IA", chooseLanguage: "Escolha seu idioma preferido para a interface e conteúdo gerado por IA", howCanIHelp: "Como posso ajudá-lo hoje com padrões ISO ou questões de conformidade?", askMeAnything: "Estou aqui para ajudar com suas perguntas. Pergunte-me qualquer coisa!", processingRequest: "Processando sua solicitação...", generatingResponse: "Gerando resposta...", help: "Ajuda", online: "Online", manageSubscription: "Gerenciar Assinatura", accessRestricted: "Acesso Restrito", training: "Treinamento", popularISOStandards: "Padrões ISO Populares", hideAllStandards: "Ocultar Todos os Padrões", allISOStandards: "Todos os Padrões ISO", comprehensiveCollection: "Coleção abrangente de padrões ISO em todas as categorias", quality: "Qualidade", environment: "Meio Ambiente", security: "Segurança", safety: "Segurança", qualityManagementSystems: "Sistemas de Gestão da Qualidade", informationSecuritySystems: "Segurança da Informação", occupationalHealthSafety: "Saúde e Segurança Ocupacional", requirementsForQuality: "Requisitos para sistemas de gestão da qualidade", environmentalSystemsRequirements: "Requisitos de sistemas de gestão ambiental", informationSecurityManagement: "Sistemas de gestão de segurança da informação", occupationalHealthSafetyManagement: "Sistemas de gestão de saúde e segurança ocupacional", guideForISOStandards: "Guia para padrões ISO e suas aplicações", createISODocuments: "Criar documentos de padrões ISO", prepareForAudits: "Preparar para auditorias internas e externas", isoTrainingModules: "Módulos de treinamento de padrões ISO", documentStorageChat: "Armazenamento de documentos e chat IA", viewPlansAndBilling: "Ver planos e faturamento", create: "Criar", view: "Ver", manage: "Gerenciar", prepare: "Preparar", guide: "Guia", viewAllStandards: "Ver Todos os Padrões", searchISOStandards: "Pesquisar padrões ISO...", clearFilters: "Limpar filtros", showingResults: "Mostrando {count} de {total} padrões", showingAllStandards: "Mostrando todos os {total} padrões", noStandardsFound: "Nenhum padrão encontrado", noStandardsMatch: "Nenhum padrão corresponde à sua pesquisa por \"{query}\"", noStandardsInCategory: "Nenhum padrão encontrado na categoria \"{category}\"", all: "Todos", connectionError: "Erro de conexão. Verifique sua conexão com a internet.", translationError: "Falha na tradução. Usando idioma original.", serverError: "Erro do servidor. Tente novamente mais tarde." },
  
  ru: { hello: "Привет", welcome: "Добро пожаловать", loading: "Загрузка...", error: "Ошибка", success: "Успех", cancel: "Отмена", save: "Сохранить", delete: "Удалить", edit: "Редактировать", close: "Закрыть", submit: "Отправить", search: "Поиск", dashboard: "Панель управления", documents: "Документы", chat: "Чат", settings: "Настройки", profile: "Профиль", logout: "Выйти", newChat: "Новый чат", sendMessage: "Отправить сообщение", typing: "Печатает...", thinking: "Думает...", generateDocument: "Создать документ", documentTitle: "Название документа", documentType: "Тип документа", industry: "Отрасль", standard: "Стандарт", isoStandards: "Стандарты ISO", qualityManagement: "Системы менеджмента качества", environmentalManagement: "Экологический менеджмент", informationSecurity: "Информационная безопасность", occupationalSafety: "Охрана труда", languageSettings: "Настройки языка", interfaceLanguage: "Язык интерфейса", aiLanguage: "Язык ИИ", chooseLanguage: "Выберите предпочитаемый язык для интерфейса и контента, созданного ИИ", howCanIHelp: "Как я могу помочь вам сегодня со стандартами ISO или вопросами соответствия?", askMeAnything: "Я здесь, чтобы помочь с вашими вопросами. Спрашивайте что угодно!", processingRequest: "Обрабатываю ваш запрос...", generatingResponse: "Генерирую ответ...", help: "Помощь", online: "Онлайн", manageSubscription: "Управление подпиской", accessRestricted: "Доступ ограничен", training: "Обучение", popularISOStandards: "Популярные стандарты ISO", hideAllStandards: "Скрыть все стандарты", allISOStandards: "Все стандарты ISO", comprehensiveCollection: "Полная коллекция стандартов ISO во всех категориях", quality: "Качество", environment: "Окружающая среда", security: "Безопасность", safety: "Безопасность", qualityManagementSystems: "Системы менеджмента качества", informationSecuritySystems: "Информационная безопасность", occupationalHealthSafety: "Охрана труда", requirementsForQuality: "Требования к системам менеджмента качества", environmentalSystemsRequirements: "Требования к системам экологического менеджмента", informationSecurityManagement: "Системы менеджмента информационной безопасности", occupationalHealthSafetyManagement: "Системы менеджмента охраны труда", guideForISOStandards: "Руководство по стандартам ISO и их применению", createISODocuments: "Создать документы стандартов ISO", prepareForAudits: "Подготовка к внутренним и внешним аудитам", isoTrainingModules: "Модули обучения стандартам ISO", documentStorageChat: "Хранение документов и чат с ИИ", viewPlansAndBilling: "Просмотр планов и выставление счетов", create: "Создать", view: "Просмотр", manage: "Управлять", prepare: "Подготовить", guide: "Руководство", viewAllStandards: "Просмотреть все стандарты", searchISOStandards: "Поиск стандартов ISO...", clearFilters: "Очистить фильтры", showingResults: "Показано {count} из {total} стандартов", showingAllStandards: "Показаны все {total} стандартов", noStandardsFound: "Стандарты не найдены", noStandardsMatch: "Нет стандартов, соответствующих вашему поиску \"{query}\"", noStandardsInCategory: "В категории \"{category}\" стандарты не найдены", all: "Все", connectionError: "Ошибка соединения. Проверьте подключение к интернету.", translationError: "Ошибка перевода. Использую исходный язык.", serverError: "Ошибка сервера. Попробуйте позже." },
  
  zh: { hello: "你好", welcome: "欢迎", loading: "加载中...", error: "错误", success: "成功", cancel: "取消", save: "保存", delete: "删除", edit: "编辑", close: "关闭", submit: "提交", search: "搜索", dashboard: "仪表板", documents: "文档", chat: "聊天", settings: "设置", profile: "个人资料", logout: "登出", newChat: "新聊天", sendMessage: "发送消息", typing: "正在输入...", thinking: "思考中...", generateDocument: "生成文档", documentTitle: "文档标题", documentType: "文档类型", industry: "行业", standard: "标准", isoStandards: "ISO标准", qualityManagement: "质量管理体系", environmentalManagement: "环境管理", informationSecurity: "信息安全", occupationalSafety: "职业健康安全", languageSettings: "语言设置", interfaceLanguage: "界面语言", aiLanguage: "AI语言", chooseLanguage: "选择您偏好的界面和AI生成内容的语言", howCanIHelp: "今天我如何帮助您处理ISO标准或合规相关问题？", askMeAnything: "我在这里帮助回答您的问题。请随时提问！", processingRequest: "正在处理您的请求...", generatingResponse: "正在生成回复...", help: "帮助", online: "在线", manageSubscription: "管理订阅", accessRestricted: "访问受限", training: "培训", popularISOStandards: "热门ISO标准", hideAllStandards: "隐藏所有标准", allISOStandards: "所有ISO标准", comprehensiveCollection: "所有类别的ISO标准综合集合", quality: "质量", environment: "环境", security: "安全", safety: "安全", qualityManagementSystems: "质量管理体系", informationSecuritySystems: "信息安全", occupationalHealthSafety: "职业健康安全", requirementsForQuality: "质量管理体系要求", environmentalSystemsRequirements: "环境管理体系要求", informationSecurityManagement: "信息安全管理体系", occupationalHealthSafetyManagement: "职业健康安全管理体系", guideForISOStandards: "ISO标准及其应用指南", createISODocuments: "创建ISO标准文档", prepareForAudits: "准备内部和外部审核", isoTrainingModules: "ISO标准培训模块", documentStorageChat: "文档存储和AI聊天", viewPlansAndBilling: "查看计划和账单", create: "创建", view: "查看", manage: "管理", prepare: "准备", guide: "指南", viewAllStandards: "查看所有标准", searchISOStandards: "搜索ISO标准...", clearFilters: "清除过滤器", showingResults: "显示{total}个标准中的{count}个", showingAllStandards: "显示所有{total}个标准", noStandardsFound: "未找到标准", noStandardsMatch: "没有标准匹配您的搜索\"{query}\"", noStandardsInCategory: "在\"{category}\"类别中未找到标准", all: "全部", connectionError: "连接错误。请检查您的网络连接。", translationError: "翻译失败。使用原始语言。", serverError: "服务器错误。请稍后重试。" },
  
  ja: { hello: "こんにちは", welcome: "ようこそ", loading: "読み込み中...", error: "エラー", success: "成功", cancel: "キャンセル", save: "保存", delete: "削除", edit: "編集", close: "閉じる", submit: "送信", search: "検索", dashboard: "ダッシュボード", documents: "ドキュメント", chat: "チャット", settings: "設定", profile: "プロフィール", logout: "ログアウト", newChat: "新しいチャット", sendMessage: "メッセージを送信", typing: "入力中...", thinking: "考え中...", generateDocument: "ドキュメント生成", documentTitle: "ドキュメントタイトル", documentType: "ドキュメントタイプ", industry: "業界", standard: "標準", isoStandards: "ISO標準", qualityManagement: "品質マネジメントシステム", environmentalManagement: "環境マネジメント", informationSecurity: "情報セキュリティ", occupationalSafety: "労働安全衛生", languageSettings: "言語設定", interfaceLanguage: "インターフェース言語", aiLanguage: "AI言語", chooseLanguage: "インターフェースとAI生成コンテンツの優先言語を選択してください", howCanIHelp: "今日はISO標準やコンプライアンス関連の質問でどのようにお手伝いできますか？", askMeAnything: "ご質問にお答えします。何でもお聞きください！", processingRequest: "リクエストを処理中...", generatingResponse: "回答を生成中...", help: "ヘルプ", online: "オンライン", manageSubscription: "サブスクリプション管理", accessRestricted: "アクセス制限", training: "トレーニング", popularISOStandards: "人気のISO標準", hideAllStandards: "すべての標準を非表示", allISOStandards: "すべてのISO標準", comprehensiveCollection: "すべてのカテゴリのISO標準の包括的なコレクション", quality: "品質", environment: "環境", security: "セキュリティ", safety: "安全", qualityManagementSystems: "品質マネジメントシステム", informationSecuritySystems: "情報セキュリティ", occupationalHealthSafety: "労働安全衛生", requirementsForQuality: "品質マネジメントシステムの要求事項", environmentalSystemsRequirements: "環境マネジメントシステムの要求事項", informationSecurityManagement: "情報セキュリティマネジメントシステム", occupationalHealthSafetyManagement: "労働安全衛生マネジメントシステム", guideForISOStandards: "ISO標準とその応用のガイド", createISODocuments: "ISO標準文書の作成", prepareForAudits: "内部・外部監査の準備", isoTrainingModules: "ISO標準トレーニングモジュール", documentStorageChat: "文書保存とAIチャット", viewPlansAndBilling: "プランと請求の表示", create: "作成", view: "表示", manage: "管理", prepare: "準備", guide: "ガイド", viewAllStandards: "すべての標準を表示", searchISOStandards: "ISO標準を検索...", clearFilters: "フィルターをクリア", showingResults: "{total}標準中{count}を表示", showingAllStandards: "すべての{total}標準を表示", noStandardsFound: "標準が見つかりません", noStandardsMatch: "\"{query}\"の検索に一致する標準がありません", noStandardsInCategory: "\"{category}\"カテゴリに標準が見つかりません", all: "すべて", connectionError: "接続エラー。インターネット接続を確認してください。", translationError: "翻訳に失敗しました。元の言語を使用します。", serverError: "サーバーエラー。後でもう一度お試しください。" },
  
  ko: { hello: "안녕하세요", welcome: "환영합니다", loading: "로딩 중...", error: "오류", success: "성공", cancel: "취소", save: "저장", delete: "삭제", edit: "편집", close: "닫기", submit: "제출", search: "검색", dashboard: "대시보드", documents: "문서", chat: "채팅", settings: "설정", profile: "프로필", logout: "로그아웃", newChat: "새 채팅", sendMessage: "메시지 보내기", typing: "입력 중...", thinking: "생각 중...", generateDocument: "문서 생성", documentTitle: "문서 제목", documentType: "문서 유형", industry: "산업", standard: "표준", isoStandards: "ISO 표준", qualityManagement: "품질경영시스템", environmentalManagement: "환경경영", informationSecurity: "정보보안", occupationalSafety: "산업안전보건", languageSettings: "언어 설정", interfaceLanguage: "인터페이스 언어", aiLanguage: "AI 언어", chooseLanguage: "인터페이스와 AI 생성 콘텐츠의 선호 언어를 선택하세요", howCanIHelp: "오늘 ISO 표준이나 규정 준수 관련 질문으로 어떻게 도와드릴까요?", askMeAnything: "질문에 도움을 드리기 위해 여기 있습니다. 무엇이든 물어보세요!", processingRequest: "요청을 처리 중...", generatingResponse: "응답 생성 중...", help: "도움말", online: "온라인", manageSubscription: "구독 관리", accessRestricted: "접근 제한", training: "교육", popularISOStandards: "인기 ISO 표준", hideAllStandards: "모든 표준 숨기기", allISOStandards: "모든 ISO 표준", comprehensiveCollection: "모든 카테고리의 ISO 표준 종합 컬렉션", quality: "품질", environment: "환경", security: "보안", safety: "안전", qualityManagementSystems: "품질경영시스템", informationSecuritySystems: "정보보안", occupationalHealthSafety: "산업안전보건", requirementsForQuality: "품질경영시스템 요구사항", environmentalSystemsRequirements: "환경경영시스템 요구사항", informationSecurityManagement: "정보보안경영시스템", occupationalHealthSafetyManagement: "산업안전보건경영시스템", guideForISOStandards: "ISO 표준 및 응용 가이드", createISODocuments: "ISO 표준 문서 생성", prepareForAudits: "내부 및 외부 감사 준비", isoTrainingModules: "ISO 표준 교육 모듈", documentStorageChat: "문서 저장 및 AI 채팅", viewPlansAndBilling: "플랜 및 청구 보기", create: "생성", view: "보기", manage: "관리", prepare: "준비", guide: "가이드", viewAllStandards: "모든 표준 보기", searchISOStandards: "ISO 표준 검색...", clearFilters: "필터 지우기", showingResults: "{total}개 표준 중 {count}개 표시", showingAllStandards: "모든 {total}개 표준 표시", noStandardsFound: "표준을 찾을 수 없습니다", noStandardsMatch: "\"{query}\" 검색과 일치하는 표준이 없습니다", noStandardsInCategory: "\"{category}\" 카테고리에서 표준을 찾을 수 없습니다", all: "전체", connectionError: "연결 오류. 인터넷 연결을 확인해주세요.", translationError: "번역 실패. 원본 언어를 사용합니다.", serverError: "서버 오류. 나중에 다시 시도해주세요." },
  
  ar: { hello: "مرحبا", welcome: "أهلا وسهلا", loading: "جاري التحميل...", error: "خطأ", success: "نجح", cancel: "إلغاء", save: "حفظ", delete: "حذف", edit: "تحرير", close: "إغلاق", submit: "إرسال", search: "بحث", dashboard: "لوحة التحكم", documents: "المستندات", chat: "الدردشة", settings: "الإعدادات", profile: "الملف الشخصي", logout: "تسجيل الخروج", newChat: "دردشة جديدة", sendMessage: "إرسال رسالة", typing: "يكتب...", thinking: "يفكر...", generateDocument: "إنشاء مستند", documentTitle: "عنوان المستند", documentType: "نوع المستند", industry: "الصناعة", standard: "المعيار", isoStandards: "معايير ISO", qualityManagement: "أنظمة إدارة الجودة", environmentalManagement: "الإدارة البيئية", informationSecurity: "أمن المعلومات", occupationalSafety: "الصحة والسلامة المهنية", languageSettings: "إعدادات اللغة", interfaceLanguage: "لغة الواجهة", aiLanguage: "لغة الذكاء الاصطناعي", chooseLanguage: "اختر لغتك المفضلة للواجهة والمحتوى المُنشأ بالذكاء الاصطناعي", howCanIHelp: "كيف يمكنني مساعدتك اليوم بمعايير ISO أو أسئلة الامتثال؟", askMeAnything: "أنا هنا للمساعدة في أسئلتك. اسألني أي شيء!", processingRequest: "معالجة طلبك...", generatingResponse: "إنشاء الرد...", help: "مساعدة", online: "متصل", manageSubscription: "إدارة الاشتراك", accessRestricted: "الوصول مقيد", training: "التدريب", popularISOStandards: "معايير ISO الشائعة", hideAllStandards: "إخفاء جميع المعايير", allISOStandards: "جميع معايير ISO", comprehensiveCollection: "مجموعة شاملة من معايير ISO في جميع الفئات", quality: "الجودة", environment: "البيئة", security: "الأمان", safety: "السلامة", qualityManagementSystems: "أنظمة إدارة الجودة", informationSecuritySystems: "أمن المعلومات", occupationalHealthSafety: "الصحة والسلامة المهنية", requirementsForQuality: "متطلبات أنظمة إدارة الجودة", environmentalSystemsRequirements: "متطلبات أنظمة الإدارة البيئية", informationSecurityManagement: "أنظمة إدارة أمن المعلومات", occupationalHealthSafetyManagement: "أنظمة إدارة الصحة والسلامة المهنية", guideForISOStandards: "دليل معايير ISO وتطبيقاتها", createISODocuments: "إنشاء مستندات معايير ISO", prepareForAudits: "التحضير للمراجعات الداخلية والخارجية", isoTrainingModules: "وحدات تدريب معايير ISO", documentStorageChat: "تخزين المستندات والدردشة بالذكاء الاصطناعي", viewPlansAndBilling: "عرض الخطط والفواتير", create: "إنشاء", view: "عرض", manage: "إدارة", prepare: "تحضير", guide: "دليل", viewAllStandards: "عرض جميع المعايير", searchISOStandards: "البحث في معايير ISO...", clearFilters: "مسح المرشحات", showingResults: "عرض {count} من {total} معيار", showingAllStandards: "عرض جميع المعايير {total}", noStandardsFound: "لم يتم العثور على معايير", noStandardsMatch: "لا توجد معايير تطابق بحثك عن \"{query}\"", noStandardsInCategory: "لم يتم العثور على معايير في فئة \"{category}\"", all: "الكل", connectionError: "خطأ في الاتصال. يرجى التحقق من اتصالك بالإنترنت.", translationError: "فشل في الترجمة. استخدام اللغة الأصلية.", serverError: "خطأ في الخادم. يرجى المحاولة لاحقاً.", energy: "الطاقة", risk: "المخاطر", it: "تكنولوجيا المعلومات", foodSafety: "سلامة الغذاء", research: "البحث", continuity: "الاستمرارية", social: "اجتماعي", hr: "الموارد البشرية", compliance: "الامتثال", ai: "الذكاء الاصطناعي", education: "التعليم", asset: "الأصول", healthcare: "الرعاية الصحية", events: "الأحداث", securityOps: "عمليات الأمان", language: "اللغة", automotive: "السيارات", accessibility: "إمكانية الوصول" },

  // Add Swahili (sw)
  sw: { hello: "Hujambo", welcome: "Karibu", loading: "Inapakia...", error: "Hitilafu", success: "Mafanikio", cancel: "Ghairi", save: "Hifadhi", delete: "Futa", edit: "Hariri", close: "Funga", submit: "Wasilisha", search: "Tafuta", dashboard: "Dashibodi", documents: "Hati", chat: "Mazungumzo", settings: "Mipangilio", profile: "Wasifu", logout: "Toka", newChat: "Mazungumzo Mapya", sendMessage: "Tuma Ujumbe", typing: "Inaandika...", thinking: "Inafikiria...", generateDocument: "Tengeneza Hati", documentTitle: "Kichwa cha Hati", documentType: "Aina ya Hati", industry: "Sekta", standard: "Kiwango", isoStandards: "Viwango vya ISO", qualityManagement: "Mifumo ya Usimamizi wa Ubora", environmentalManagement: "Usimamizi wa Mazingira", informationSecurity: "Usalama wa Habari", occupationalSafety: "Usalama wa Kazi", languageSettings: "Mipangilio ya Lugha", interfaceLanguage: "Lugha ya Kiolesura", aiLanguage: "Lugha ya AI", chooseLanguage: "Chagua lugha unayopendelea kwa kiolesura na maudhui yanayozalishwa na AI", howCanIHelp: "Ninawezaje kukusaidia leo kuhusu viwango vya ISO au maswali ya kufuata sheria?", askMeAnything: "Nipo hapa kusaidia na maswali yako. Niulize chochote!", processingRequest: "Inachakata ombi lako...", generatingResponse: "Inatengeneza jibu...", help: "Msaada", online: "Mtandaoni", manageSubscription: "Simamia Uandikishaji", accessRestricted: "Ufikiaji Umezuiliwa", training: "Mafunzo", popularISOStandards: "Viwango Maarufu vya ISO", hideAllStandards: "Ficha Viwango Vyote", allISOStandards: "Viwango Vyote vya ISO", comprehensiveCollection: "Mkusanyiko mkamilifu wa viwango vya ISO katika makundi yote", quality: "Ubora", environment: "Mazingira", security: "Usalama", safety: "Usalama", qualityManagementSystems: "Mifumo ya Usimamizi wa Ubora", informationSecuritySystems: "Usalama wa Habari", occupationalHealthSafety: "Afya na Usalama wa Kazi", requirementsForQuality: "Mahitaji ya mifumo ya usimamizi wa ubora", environmentalSystemsRequirements: "Mahitaji ya mifumo ya usimamizi wa mazingira", informationSecurityManagement: "Mifumo ya usimamizi wa usalama wa habari", occupationalHealthSafetyManagement: "Mifumo ya usimamizi wa afya na usalama wa kazi", guideForISOStandards: "Mwongozo wa viwango vya ISO na matumizi yake", createISODocuments: "Tengeneza hati za viwango vya ISO", prepareForAudits: "Jiandae kwa ukaguzi wa ndani na nje", isoTrainingModules: "Moduli za mafunzo ya viwango vya ISO", documentStorageChat: "Uhifadhi wa hati na mazungumzo ya AI", viewPlansAndBilling: "Ona mipango na malipo", create: "Tengeneza", view: "Ona", manage: "Simamia", prepare: "Jiandae", guide: "Mwongozo", viewAllStandards: "Ona Viwango Vyote", searchISOStandards: "Tafuta viwango vya ISO...", clearFilters: "Futa vichujio", showingResults: "Inaonyesha {count} kati ya {total} viwango", showingAllStandards: "Inaonyesha viwango vyote {total}", noStandardsFound: "Hakuna viwango vilivyopatikana", noStandardsMatch: "Hakuna viwango vinavyolingana na utafutaji wako wa \"{query}\"", noStandardsInCategory: "Hakuna viwango vilivyopatikana katika kundi la \"{category}\"", all: "Vyote", connectionError: "Hitilafu ya muunganisho. Tafadhali angalia muunganisho wako wa mtandao.", translationError: "Tafsiri imeshindwa. Inatumia lugha ya asili.", serverError: "Hitilafu ya seva. Tafadhali jaribu tena baadaye.", energy: "Nishati", risk: "Hatari", it: "Teknolojia ya Habari", foodSafety: "Usalama wa Chakula", research: "Utafiti", continuity: "Uendelezaji", social: "Kijamii", hr: "Rasilimali za Binadamu", compliance: "Kufuata Sheria", ai: "Akili Bandia", education: "Elimu", asset: "Mali", healthcare: "Huduma za Afya", events: "Matukio", securityOps: "Shughuli za Usalama", language: "Lugha", automotive: "Magari", accessibility: "Upatikanaji" },

  // Add Tswana (tn)
  tn: { hello: "Dumela", welcome: "O amogelwe", loading: "E a loda...", error: "Phoso", success: "Katlego", cancel: "Khansela", save: "Boloka", delete: "Phimola", edit: "Baakanya", close: "Tswala", submit: "Romela", search: "Batla", dashboard: "Boto ya taolo", documents: "Dikwalo", chat: "Puisano", settings: "Dithulaganyo", profile: "Profaele", logout: "Tswa", newChat: "Puisano e Ntšha", sendMessage: "Romela Molaetsa", typing: "O a kwala...", thinking: "O a akanya...", generateDocument: "Tlhama Tokumente", documentTitle: "Setlhogo sa Tokumente", documentType: "Mofuta wa Tokumente", industry: "Intasteri", standard: "Seemo", isoStandards: "Ditekanyetso tsa ISO", qualityManagement: "Dithulaganyo tsa Taolo ya Boleng", environmentalManagement: "Taolo ya Tikologo", informationSecurity: "Pabalesego ya Tshedimosetso", occupationalSafety: "Pabalesego ya Tiro", languageSettings: "Dithulaganyo tsa Puo", interfaceLanguage: "Puo ya Interface", aiLanguage: "Puo ya AI", chooseLanguage: "Tlhopha puo e o e ratang bakeng sa interface le diteng tse di tlhagisitsweng ke AI", howCanIHelp: "Nka go thusa jang gompieno ka ditekanyetso tsa ISO kgotsa dipotso tsa go latela melao?", askMeAnything: "Ke fa go thusa ka dipotso tsa gago. Mpotsise sengwe le sengwe!", processingRequest: "E sekaseka kopo ya gago...", generatingResponse: "E tlhama karabo...", help: "Thuso", online: "Mo inthaneteng", manageSubscription: "Laola Boikwadiso", accessRestricted: "Phitlhelelo e Thibeletswe", training: "Katiso", popularISOStandards: "Ditekanyetso tse di Tumileng tsa ISO", hideAllStandards: "Fitlha Ditekanyetso Tsotlhe", allISOStandards: "Ditekanyetso Tsotlhe tsa ISO", comprehensiveCollection: "Pokello e e feletseng ya ditekanyetso tsa ISO mo dikarolong tsotlhe", quality: "Boleng", environment: "Tikologo", security: "Pabalesego", safety: "Pabalesego", qualityManagementSystems: "Dithulaganyo tsa Taolo ya Boleng", informationSecuritySystems: "Pabalesego ya Tshedimosetso", occupationalHealthSafety: "Boitekanelo le Pabalesego ya Tiro", requirementsForQuality: "Ditlhokego tsa dithulaganyo tsa taolo ya boleng", environmentalSystemsRequirements: "Ditlhokego tsa dithulaganyo tsa taolo ya tikologo", informationSecurityManagement: "Dithulaganyo tsa taolo ya pabalesego ya tshedimosetso", occupationalHealthSafetyManagement: "Dithulaganyo tsa taolo ya boitekanelo le pabalesego ya tiro", guideForISOStandards: "Tataiso ya ditekanyetso tsa ISO le tiriso ya tsone", createISODocuments: "Tlhama dikwalo tsa ditekanyetso tsa ISO", prepareForAudits: "Ipaakanyetsa ditlhatlhobo tsa ka fa gare le tsa kwa ntle", isoTrainingModules: "Dikarolo tsa katiso ya ditekanyetso tsa ISO", documentStorageChat: "Polokelo ya dikwalo le puisano ya AI", viewPlansAndBilling: "Bona maano le dituelo", create: "Tlhama", view: "Bona", manage: "Laola", prepare: "Ipaakanyetsa", guide: "Tataiso", viewAllStandards: "Bona Ditekanyetso Tsotlhe", searchISOStandards: "Batla ditekanyetso tsa ISO...", clearFilters: "Phimola disefe", showingResults: "E bontsha {count} mo go {total} ditekanyetso", showingAllStandards: "E bontsha ditekanyetso tsotlhe {total}", noStandardsFound: "Ga go na ditekanyetso tse di bonweng", noStandardsMatch: "Ga go na ditekanyetso tse di tsamaisanang le patlo ya gago ya \"{query}\"", noStandardsInCategory: "Ga go na ditekanyetso tse di bonweng mo setlhopheng sa \"{category}\"", all: "Tsotlhe", connectionError: "Phoso ya kgolagano. Ka kopo tlhatlhoba kgolagano ya gago ya inthanete.", translationError: "Ranola e paletse. E dirisa puo ya ntlha.", serverError: "Phoso ya seva. Ka kopo leka gape moragonyana.", energy: "Matla", risk: "Kotsi", it: "Thekenoloji ya Tshedimosetso", foodSafety: "Pabalesego ya Dijo", research: "Patlisiso", continuity: "Tswelelopele", social: "Loago", hr: "Didirisiwa tsa Batho", compliance: "Go Latela Melao", ai: "Botlhale jwa Maitirelo", education: "Thuto", asset: "Dithoto", healthcare: "Ditirelo tsa Boitekanelo", events: "Ditiragalo", securityOps: "Ditiro tsa Pabalesego", language: "Puo", automotive: "Dikoloi", accessibility: "Phitlhelelo" }
}
/**
 * Get translation for a key in the current language
 */
export function getTranslation(language: Language, key: keyof TranslationDictionary): string {
  return translations[language]?.[key] || translations.en[key] || key
}

/**
 * Get all translations for a language
 */
export function getLanguageTranslations(language: Language): TranslationDictionary {
  return translations[language] || translations.en
}