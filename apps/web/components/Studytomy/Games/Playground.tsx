'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, Dices, FlaskConical, Gamepad2, Search, X } from 'lucide-react'
import { catalogue, type GameCard } from '@studytomy/game-engine/catalogue'
import { getUriWithOrg } from '@services/config/config'
import { CONTAINER, FOCUS_RING, OUTLINE_BUTTON, SOLID_BUTTON } from '@components/Landings/Studytomy/ActivityParts'
import { cn } from '@/lib/utils'

const groups = [...new Set(catalogue.map(card => card.group))]
const subjects = ['English', 'Mathematics', 'Science']
const featured = catalogue.find(card => card.id === 'orbit-station')!
const cover = (card: GameCard) => `/game-cover-${card.id}-480.webp?v=${card.version}`

export default function Playground({ orgslug }: { orgslug: string }) {
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState('')
  const [group, setGroup] = useState('')
  const terms = query.trim().toLowerCase().split(/\s+/)
  const shown = catalogue.filter(card => {
    if ((subject && subject !== card.subject) || (group && group !== card.group)) return false
    const text = [card.title, card.subject, card.topic, card.mission, card.group, card.subject === 'Mathematics' ? 'maths' : ''].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  const href = (card: GameCard) => getUriWithOrg(orgslug, '/games/' + card.id)
  function reset() {
    setQuery('')
    setSubject('')
    setGroup('')
  }

  return (
    <div lang="en" dir="ltr" className={cn(CONTAINER, 'pb-24 pt-4 text-foreground sm:pt-7')}>
      <Link className={cn(FOCUS_RING, 'mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:underline')} href={getUriWithOrg(orgslug, '/')}>
        <ArrowLeft aria-hidden className="size-4" /> Back to home
      </Link>
      <section className="relative isolate grid items-center gap-5 overflow-hidden rounded-3xl bg-secondary px-5 py-6 text-primary md:grid-cols-[1.3fr_1fr] md:p-9 xl:px-12">
        <div>
          <div className="mb-3 flex items-center gap-2 font-bold"><Gamepad2 aria-hidden /> {catalogue.length} games &amp; virtual labs</div>
          <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Learning playground</h1>
          <p className="mt-3 max-w-lg text-pretty leading-relaxed sm:text-lg">Play a guided challenge or take over the controls in a virtual lab. Change one thing and see what happens.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={href(featured) + '?mode=lab'} prefetch={false} className={cn(SOLID_BUTTON, 'px-4')}><FlaskConical aria-hidden className="size-5" /> Try Orbit Station</Link>
            <button className={cn(OUTLINE_BUTTON, 'px-4')} onClick={() => {
              const pool = shown.length ? shown : catalogue
              window.location.assign(href(pool[Math.floor(Math.random() * pool.length)]))
            }}><Dices aria-hidden className="size-5" /> Surprise me</button>
          </div>
        </div>
        <div className="relative mx-auto hidden w-full max-w-md md:block" aria-hidden>
          <div className="absolute -inset-x-16 inset-y-4 -rotate-12 rounded-[50%] border-2 border-dashed border-primary/20" />
          <Image unoptimized priority className="relative w-full rotate-3 rounded-3xl border-[6px] border-white shadow-xl" src={cover(featured)} width={480} height={270} alt="" />
        </div>
      </section>
      <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
        <div className="flex max-w-full flex-wrap gap-1.5" role="group" aria-label="Subject">
          {['', ...subjects].map(name => (
            <button key={name} aria-pressed={subject === name} onClick={() => setSubject(name)}
              className={cn(FOCUS_RING, 'min-h-11 rounded-full border px-4 text-sm font-bold hover:bg-secondary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground')}>
              {name || 'All subjects'}
            </button>
          ))}
        </div>
        <select aria-label="Year, stage or grade" className={cn(FOCUS_RING, 'min-h-11 max-w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold sm:ms-auto')}
          value={group} onChange={event => setGroup(event.target.value)}>
          <option value="">All years &amp; grades</option>
          {groups.map(name => <option key={name}>{name}</option>)}
        </select>
        <label className={cn('flex min-h-11 w-full items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring sm:w-64')}>
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <input type="search" aria-label="Search games and topics" placeholder="Search games and topics" value={query}
            onChange={event => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
      </div>
      <div className="my-3 flex min-h-10 items-center justify-between gap-3">
        <h2 aria-live="polite" className="text-lg font-extrabold">{shown.length} {shown.length === 1 ? 'game' : 'games'}</h2>
        {(subject || group || query) && <button className={cn(FOCUS_RING, 'inline-flex min-h-10 items-center gap-1 text-sm font-semibold underline')} onClick={reset}><X aria-hidden className="size-4" /> Clear filters</button>}
      </div>
      {!shown.length && <p className="rounded-2xl bg-secondary p-7 text-center text-primary">No games match those filters. Try a topic like fractions or plants.</p>}
      <ul aria-label="Game catalogue" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map(card => (
          <li key={card.id} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md">
            <Image unoptimized loading="lazy" width={480} height={270} className="aspect-video w-full object-cover" src={cover(card)} alt="" />
            <div className="flex flex-1 flex-col p-4">
              <div className="text-xs font-bold text-muted-foreground">{card.subject} · {card.group}</div>
              <h3 className="mb-2 mt-1 text-xl font-extrabold leading-tight tracking-tight">{card.title}</h3>
              <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{card.mission}</p>
              <div className="mt-auto flex gap-2">
                <Link href={href(card)} prefetch={false} aria-label={'Play ' + card.title} className={cn(SOLID_BUTTON, 'min-h-11 flex-1 px-2 text-sm')}>Play <ArrowRight aria-hidden className="size-4" /></Link>
                <Link href={href(card) + '?mode=lab'} prefetch={false} aria-label={'Open ' + card.title + ' in the virtual lab'} className={cn(OUTLINE_BUTTON, 'min-h-11 flex-1 border px-2 text-sm')}><FlaskConical aria-hidden className="size-4" /> Lab</Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
