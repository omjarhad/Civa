/**
 * Complete Translation Dictionary for CIVA Platform
 * This file contains all translation keys for the entire platform
 */

export type Language = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'zh' | 'ja' | 'ko' | 'ar' | 'hi'

export interface CompleteTranslationDictionary {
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