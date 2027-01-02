'use client'

import React, { useEffect, useState } from 'react'
import { CheckCircle2, Clock, Sparkles, Target } from 'lucide-react'
import type {
  MasteryLevel,
  PracticeHistoryResponse,
  StudentMasterySummary,
} from '@studytomy/learning-types/telemetry'
import {
  fetchMyPracticeHistory,
  fetchMyPracticeSummary,
} from '@services/studytomy/practiceTelemetry'

const LEVEL_STYLES: Record<MasteryLevel, string> = {
  mastered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  proficient: 'bg-sky-50 text-sky-800 border-sky-200',
  developing: 'bg-amber-50 text-amber-800 border-amber-200',
  novice: 'bg-gray-50 text-gray-700 border-gray-200',
}

function formatDuration(ms: number): string {
  const mins = Math.round(ms / 60_000)
  if (mins < 1) return '<1 min'
  if (mins < 60) return `${mins} min`
  const hrs = Math.floor(mins / 60)
  const rem = mins % 60
  return rem ? `${hrs}h ${rem}m` : `${hrs}h`
}

export default function PracticeMasteryCard({
  accessToken,
}: {
  accessToken?: string
}) {
  const [summary, setSummary] = useState<StudentMasterySummary | null>(null)
  const [history, setHistory] = useState<PracticeHistoryResponse | null>(null)

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void Promise.all([
      fetchMyPracticeSummary(accessToken, controller.signal),
      fetchMyPracticeHistory({ limit: 5 }, accessToken, controller.signal),
    ])
      .then(([s, h]) => {
        if (controller.signal.aborted) return
        setSummary(s)
        setHistory(h)
      })
      .catch(() => {
        // Non-fatal: keep the rest of the progress page usable.
      })
    return () => controller.abort()
  }, [accessToken])

  if (!accessToken || !summary || summary.totalAttempts === 0) return null

  const avgPct = Math.round(summary.averageAccuracy * 100)
  const masteredCount = summary.objectives.filter(
    (o) => o.masteryLevel === 'mastered',
  ).length

  return (
    <section
      aria-label="Practice Ground mastery"
      className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 nice-shadow"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-sky-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-gray-900">
            Practice Ground Mastery
          </h2>
        </div>
        <span className="text-xs font-medium text-gray-500">
          {summary.totalAttempts} recorded attempt
          {summary.totalAttempts === 1 ? '' : 's'}
        </span>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-gray-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            Accuracy
          </div>
          <p className="mt-1 text-xl font-bold text-gray-900">{avgPct}%</p>
        </div>
        <div className="rounded-xl bg-gray-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Mastered
          </div>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {masteredCount}
          </p>
        </div>
        <div className="rounded-xl bg-gray-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Practice time
          </div>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {formatDuration(summary.totalDurationMs)}
          </p>
        </div>
        <div className="rounded-xl bg-gray-50 px-3.5 py-3">
          <div className="text-xs font-medium text-gray-500">Completed</div>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {summary.completedAttempts}
          </p>
        </div>
      </div>

      {summary.objectives.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {summary.objectives.slice(0, 8).map((obj) => (
            <span
              key={obj.objectiveId}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${LEVEL_STYLES[obj.masteryLevel]}`}
            >
              <span>{obj.objectiveId}</span>
              <span className="opacity-75">
                {Math.round(obj.rollingAccuracy * 100)}%
              </span>
            </span>
          ))}
        </div>
      )}

      {history && history.items.length > 0 && (
        <div className="border-t border-gray-100 pt-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Recent attempts
          </h3>
          <ul className="divide-y divide-gray-100 text-sm">
            {history.items.map((item) => (
              <li
                key={item.eventId}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <span className="font-medium text-gray-800">
                  {item.gameId} · {item.objectiveId}
                </span>
                <span className="text-xs text-gray-500">
                  {item.score}/{item.maxScore} (
                  {Math.round(item.accuracy * 100)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
