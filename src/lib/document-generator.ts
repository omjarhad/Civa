export type DocType =
  | "quality-manual"
  | "environmental-policy"
  | "security-policy"
  | "safety-manual"
  | "procedure"
  | "work-instruction"
  | "auto"

export interface BuildOptions {
  type: DocType
  company?: string
  preferences?: string
}

interface Prefs {
  title?: string
  purpose?: string
  scope?: string
  roles?: string[]
  inputs?: string[]
  outputs?: string[]
  steps?: string[]
  records?: string[]
  kpis?: string[]
  references?: string[]
  tools?: string[]
  safety?: string[]
  objectives?: string[]
  processes?: string[]
  policy?: string[]
  hazards?: string[]
}

function parsePreferences(text?: string): Prefs {
  const prefs: Prefs = {}
  if (!text) return prefs
  const lines = text.split(/\r?\n/)
  let currentKey: keyof Prefs | null = null
  const push = (key: keyof Prefs, value: string) => {
    if (!value.trim()) return
    if (Array.isArray((prefs as any)[key])) {
      ;(prefs as any)[key].push(value.trim())
    } else if ((prefs as any)[key]) {
      const existing = (prefs as any)[key]
      ;(prefs as any)[key] = [existing, value.trim()]
    } else {
      ;(prefs as any)[key] = value.trim()
    }
  }
  const asArrayKey = (k: string): keyof Prefs | null => {
    const key = k.toLowerCase()
    const map: Record<string, keyof Prefs> = {
      roles: 'roles', inputs: 'inputs', outputs: 'outputs', steps: 'steps',
      records: 'records', kpis: 'kpis', references: 'references', tools: 'tools',
      safety: 'safety', objectives: 'objectives', processes: 'processes',
      policy: 'policy', hazards: 'hazards'
    }
    return map[key] ?? null
  }
  lines.forEach((raw) => {
    const line = raw.trim()
    if (!line) return
    const m = line.match(/^([A-Za-z ]+):\s*(.*)$/)
    if (m) {
      const key = m[1].trim().toLowerCase()
      const rest = m[2]
      if (["title","purpose","scope"].includes(key)) {
        ;(prefs as any)[key] = rest.trim()
        currentKey = null
        return
      }
      const arrKey = asArrayKey(key)
      if (arrKey) {
        ;(prefs as any)[arrKey] = []
        if (rest) push(arrKey, rest)
        currentKey = arrKey
        return
      }
      currentKey = null
      return
    }
    const bullet = line.match(/^[-*]\s+(.*)$/) || line.match(/^\d+[\.)]?\s+(.*)$/)
    if (bullet && currentKey) push(currentKey, bullet[1])
  })
  const normalizeList = (key: keyof Prefs) => {
    const val: any = (prefs as any)[key]
    if (!val) return
    if (typeof val === 'string') {
      (prefs as any)[key] = val.includes(',') ? val.split(',').map((s: string)=>s.trim()).filter(Boolean) : [val]
    }
  }
  ;['roles','inputs','outputs','steps','records','kpis','references','tools','safety','objectives','processes','policy','hazards'].forEach(k => normalizeList(k as keyof Prefs))
  return prefs
}

function detectTypeFromPrompt(prompt: string): DocType {
  const p = prompt.toLowerCase()
  if (p.includes('work instruction')) return 'work-instruction'
  if (p.includes('procedure') || p.includes('sop')) return 'procedure'
  if (p.includes('quality manual')) return 'quality-manual'
  if (p.includes('environmental policy') || p.includes('ems policy')) return 'environmental-policy'
  if (p.includes('information security policy') || p.includes('is policy') || p.includes('infosec policy')) return 'security-policy'
  if (p.includes('safety manual') || p.includes('oh&s')) return 'safety-manual'
  return 'procedure'
}

export function buildMarkdownDoc(opts: BuildOptions & { prompt?: string }): { markdown: string, filename: string } {
  const today = new Date().toISOString().split('T')[0]
  const company = opts.company || 'Organization'
  const type = opts.type === 'auto' && opts.prompt ? detectTypeFromPrompt(opts.prompt) : opts.type
  const prefs = parsePreferences(opts.preferences)
  const companyLine = `for ${company}`
  const header = (title: string) => `# ${prefs.title || title} ${company ? companyLine : ''}\n\n- Version: 1.0\n- Date: ${today}\n- Owner: ${company}\n- Approval: ______________________\n\n---\n\n`

  let md = ''
  switch (type) {
    case 'quality-manual':
      md = header('Quality Manual') + `## 1. Scope\n${prefs.scope || 'Define products/services covered and any justified exclusions.'}\n\n## 2. Normative References\nISO 9001:2015.\n\n## 3. Terms & Definitions\nOrganization-specific terms as needed.\n\n## 4. Context of the Organization\n- Interested parties\n- Internal & external issues\n- QMS scope\n\n## 5. Leadership\n- Quality Policy\n- Roles & responsibilities\n\n## 6. Planning\n- Risks & opportunities\n- Quality objectives & plans\n\n## 7. Support\n- Competence & awareness\n- Documented information control\n\n## 8. Operation\n- Process map and interactions\n- Control of externally provided processes\n\n## 9. Performance Evaluation\n- Monitoring & KPIs\n- Internal audit\n- Management review\n\n## 10. Improvement\n- Nonconformity & corrective action\n- Continual improvement`
      break
    case 'environmental-policy':
      md = header('Environmental Policy') + `Our organization commits to:\n\n- Protect the environment and prevent pollution.\n- Fulfil compliance obligations.\n- Continually improve our EMS and performance.\n\nObjectives will be set, monitored and reviewed. This policy is communicated to all persons working for or on behalf of the organization and made available to the public.`
      break
    case 'security-policy':
      md = header('Information Security Policy') + `Purpose: preserve confidentiality, integrity and availability of information.\n\nPrinciples:\n- Risk-based controls aligned to ISO/IEC 27001 Annex A.\n- Least-privilege access.\n- Incidents are reported and managed promptly.\n- Legal and contractual requirements are met.\n\nResponsibilities:\n- Management provides resources and direction.\n- All workers follow this policy and report incidents.\n\nRelated documents: SoA, risk methodology, incident response procedure.`
      break
    case 'safety-manual':
      md = header('Occupational Health & Safety Manual') + `## 1. Purpose\nProvide a framework to prevent work-related injury and ill-health.\n\n## 2. Leadership & Worker Participation\nConsultation and participation of workers in OH&S matters.\n\n## 3. Hazard Identification & Risk Control\nMethod to identify hazards, assess risks, and apply control hierarchy.\n\n## 4. Operational Control\nPermits, training, PPE, maintenance, and emergency preparedness.\n\n## 5. Performance Evaluation\nInspections, incident investigation, audits, and management review.\n\n## 6. Improvement\nCorrective actions and continual improvement.`
      break
    case 'work-instruction':
      md = header('Work Instruction') + `## Task Name\n${prefs.purpose || 'Short description of the task.'}\n\n## Tools & Materials\n${(prefs.tools && prefs.tools.length) ? prefs.tools.map(t=>`- ${t}`).join('\n') : '- Item A\n- Item B'}\n\n## Safety Notes\n${(prefs.safety && prefs.safety.length) ? prefs.safety.map(s=>`- ${s}`).join('\n') : 'Key warnings or PPE.'}\n\n## Steps\n${(prefs.steps && prefs.steps.length) ? prefs.steps.map((s,i)=>`${i+1}. ${s}`).join('\n') : '1. Do this\n2. Do that\n3. Verify result'}\n\n## Acceptance Criteria\n${(prefs.kpis && prefs.kpis.length) ? prefs.kpis.map(k=>`- ${k}`).join('\n') : 'What to check to confirm success.'}`
      break
    case 'procedure':
    default:
      md = header('Standard Operating Procedure') + `## 1. Purpose & Scope\n${prefs.purpose || 'Describe what this procedure covers and its objective.'}\n\nScope: ${prefs.scope || 'Processes/areas covered.'}\n\n## 2. Roles & Responsibilities\n${(prefs.roles && prefs.roles.length) ? prefs.roles.map(r=>`- ${r}`).join('\n') : '- Define process owner and participants.'}\n\n## 3. Inputs & Outputs\nInputs:\n${(prefs.inputs && prefs.inputs.length) ? prefs.inputs.map(i=>`- ${i}`).join('\n') : '- List required inputs.'}\n\nOutputs:\n${(prefs.outputs && prefs.outputs.length) ? prefs.outputs.map(o=>`- ${o}`).join('\n') : '- List expected outputs.'}\n\n## 4. Procedure Steps\n${(prefs.steps && prefs.steps.length) ? prefs.steps.map((s,i)=>`${i+1}. ${s}`).join('\n') : '1. Step one\n2. Step two\n3. Step three'}\n\n## 5. Records & Forms\n${(prefs.records && prefs.records.length) ? prefs.records.map(r=>`- ${r}`).join('\n') : '- Identify records created and where they are stored.'}\n\n## 6. KPIs\n${(prefs.kpis && prefs.kpis.length) ? prefs.kpis.map(k=>`- ${k}`).join('\n') : '- Define how effectiveness will be measured.'}\n\n## 7. References\n${(prefs.references && prefs.references.length) ? prefs.references.map(ref=>`- ${ref}`).join('\n') : '- Related standards, procedures, or work instructions.'}`
  }
  const safeCompany = company.replace(/\s+/g, '-')
  const filename = `${safeCompany}-${type}-${today}.md`
  return { markdown: md, filename }
}


