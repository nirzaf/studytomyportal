/**
 * What the public home page may say, read from the organization's own settings,
 * so it never describes something this Portal has switched off.
 */
export function getLandingFacts(org: any) {
  const config = org?.config?.config
  const isV2 = String(config?.config_version ?? '').startsWith('2')
  const signupMode = isV2
    ? config?.admin_toggles?.members?.signup_mode
    : config?.features?.members?.signup_mode
  return {
    aiEnabled: config?.resolved_features?.ai?.enabled === true,
    reportsEnabled: config?.admin_toggles?.studytomy_adaptive_enabled === true,
    inviteOnly: signupMode === 'inviteOnly',
    footerNote: String(config?.customization?.general?.footer_text || config?.general?.footer_text || ''),
  }
}

/** Signed-out visitors get the Studytomy page unless the owner built their own. */
export function showsStudytomyLanding({
  sessionStatus,
  hasCustomLanding,
  isMultiOrg,
  isWhiteLabel,
}: {
  sessionStatus?: string
  hasCustomLanding: boolean
  isMultiOrg: boolean
  isWhiteLabel: boolean
}) {
  return sessionStatus === 'unauthenticated' && !hasCustomLanding && !isMultiOrg && !isWhiteLabel
}
