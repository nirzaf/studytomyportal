import {
  House,
  BookOpen,
  Files,
  Users,
  CurrencyCircleDollar,
  Buildings,
  ChatsCircle,
  ChalkboardSimple,
  Cube,
  FolderSimple,
  Headphones,
  VideoCamera,
  ChartBar,
  Code,
  Steps,
  ShieldWarning,
  Headset,
} from '@phosphor-icons/react'
import { isOrgAnalyticsAvailable } from '@ee/components/Analytics/availability'

export interface DashboardMenuItem {
  id: string
  href: string
  icon: typeof House
  labelKey: string
  /** Feature key used for plan-based gating. If undefined, item is always shown. */
  featureKey?: string
  /** If true, the feature defaults to disabled (must be explicitly enabled). */
  defaultDisabled?: boolean
  /** Hides the item when it returns false (e.g. Enterprise-only pages). */
  available?: () => boolean
}

export const STUDYTOMY_STAFF_WORKSPACES = [
  { id: 'policy-decisions', href: '/studytomy/policy-decisions', icon: Files, labelKey: 'dashboard.studytomy.policyDecisions', label: 'Policy decisions' },
  { id: 'families', href: '/dash/studytomy/families', icon: Users, labelKey: 'dashboard.studytomy.families', label: 'Family services' },
  { id: 'cases', href: '/studytomy/cases', icon: ShieldWarning, labelKey: 'dashboard.studytomy.cases', label: 'Safeguarding cases' },
  { id: 'finance', href: '/studytomy/finance', icon: CurrencyCircleDollar, labelKey: 'dashboard.studytomy.finance', label: 'Finance reviews' },
  { id: 'privacy-reviews', href: '/studytomy/privacy-reviews', icon: Files, labelKey: 'dashboard.studytomy.privacy', label: 'Privacy reviews' },
  { id: 'support-cases', href: '/studytomy/support-cases', icon: Headset, labelKey: 'dashboard.studytomy.support', label: 'Assigned support cases' },
] as const

export const DASHBOARD_MENU_ITEMS: DashboardMenuItem[] = [
  {
    id: 'home',
    href: '/dash',
    icon: House,
    labelKey: 'common.home',
  },
  {
    id: 'courses',
    href: '/dash/courses',
    icon: BookOpen,
    labelKey: 'courses.courses',
  },
  {
    id: 'assignments',
    href: '/dash/assignments',
    icon: Files,
    labelKey: 'common.assignments',
  },
  {
    id: 'paths',
    href: '/dash/paths',
    icon: Steps,
    labelKey: 'paths.title',
    featureKey: 'paths',
  },
  {
    id: 'library',
    href: '/dash/library',
    icon: FolderSimple,
    labelKey: 'library.library',
    featureKey: 'folders',
  },
  {
    id: 'communities',
    href: '/dash/communities',
    icon: ChatsCircle,
    labelKey: 'communities.title',
    featureKey: 'communities',
  },
  {
    id: 'podcasts',
    href: '/dash/podcasts',
    icon: Headphones,
    labelKey: 'podcasts.podcasts',
    featureKey: 'podcasts',
  },
  {
    id: 'live_sessions',
    href: '/dash/live-sessions',
    icon: VideoCamera,
    labelKey: 'live_sessions.title',
    featureKey: 'live_sessions',
  },
  {
    id: 'boards',
    href: '/dash/boards',
    icon: ChalkboardSimple,
    labelKey: 'common.boards',
    featureKey: 'boards',
    defaultDisabled: true,
  },
  {
    id: 'playgrounds',
    href: '/dash/playgrounds',
    icon: Cube,
    labelKey: 'common.playgrounds',
    featureKey: 'playgrounds',
    defaultDisabled: true,
  },
  {
    id: 'users',
    href: '/dash/users/settings/users',
    icon: Users,
    labelKey: 'common.users',
  },
  {
    id: 'payments',
    href: '/dash/payments/overview',
    icon: CurrencyCircleDollar,
    labelKey: 'common.payments',
    featureKey: 'payments',
  },
  {
    id: 'organization',
    href: '/dash/org/settings/general',
    icon: Buildings,
    labelKey: 'common.organization',
  },
  {
    id: 'analytics',
    href: '/dash/analytics',
    icon: ChartBar,
    labelKey: 'common.analytics',
    available: isOrgAnalyticsAvailable,
  },
  {
    id: 'developers',
    href: '/dash/developers/api',
    icon: Code,
    labelKey: 'dashboard.developers.breadcrumb',
  },
]
