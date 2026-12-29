import Link from 'next/link'
import { Buildings, BookOpen, ListBullets, FileText, ArrowRight } from '@phosphor-icons/react/dist/ssr'
import { TABS } from '../site/sections'
import './home.css'

const CONCEPTS = [
  { icon: Buildings, title: 'Organisation', text: 'Your academy’s branding, members, roles and settings.' },
  { icon: BookOpen, title: 'Course', text: 'A public or private collection of chapters.' },
  { icon: ListBullets, title: 'Chapter', text: 'A group of activities within a course.' },
  { icon: FileText, title: 'Activity', text: 'A lesson page, video, PDF or assignment.' },
]

/** Organization → Course → Chapter → Activity, as a row of cards. */
export function ConceptMap() {
  return (
    <div className="lhh-concepts">
      {CONCEPTS.map(({ icon: Icon, title, text }, i) => (
        <div key={title} className="lhh-concept">
          <div className="lhh-concept-head">
            <span className="lhh-chip lhh-chip-sm">
              <Icon size={15} weight="bold" />
            </span>
            {i < CONCEPTS.length - 1 && <ArrowRight className="lhh-concept-arrow" size={14} weight="bold" />}
          </div>
          <span className="lhh-topic-title">{title}</span>
          <span className="lhh-topic-text">{text}</span>
        </div>
      ))}
    </div>
  )
}

const DESCRIPTIONS = {
  start: 'This section: first steps, key concepts, and guides that walk through whole projects.',
  platform: 'Using Studytomy Portal: courses, the editor, AI, users, payments, and the Enterprise Edition.',
  'self-hosting': 'Installing, configuring, updating and backing up your own instance, and the CLI.',
  developers: 'Building on Studytomy Portal: embeds, the React and Vue components, the SDK, the REST API and webhooks.',
  demos: 'Examples of applications built with the API.',
  reference: 'API routes, request examples and an interactive playground.',
  releases: 'What changed in each version of Studytomy Portal, the CLI and the packages.',
}

/** The navbar tabs, each with a one-line description. */
export function DocsMap() {
  return (
    <div className="lhh-docsmap">
      {TABS.map((tab) => (
        <Link key={tab.key} href={tab.href} className="lhh-docsmap-row">
          <span className="lhh-topic-title">{tab.label}</span>
          <span className="lhh-topic-text">{DESCRIPTIONS[tab.key]}</span>
          <ArrowRight size={13} weight="bold" />
        </Link>
      ))}
    </div>
  )
}
