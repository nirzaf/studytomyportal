'use client'
import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useOrgMembership } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { apiGetLearnerPlan } from '@services/api-sdk/operations.gen'
import type { LearnerPlan } from '@services/api-sdk/types.gen'
import { errorHandling, RequestBodyWithAuthHeader } from '@services/utils/ts/requests'
import { PlanComparison, SandboxPanel } from './PlanComparison'

export function useLearnerPlan() {
  const { org, isUserPartOfTheOrg } = useOrgMembership()
  const { data } = useLHSession() as any
  const token = data?.tokens?.access_token
  const enabled = Boolean(org?.config?.config?.course_access?.enabled && isUserPartOfTheOrg && token)
  const query = useQuery<LearnerPlan>({
    queryKey: ['learner-plan', org?.id, data?.user?.id],
    enabled,
    queryFn: async () => errorHandling(await apiGetLearnerPlan(
      { org_id: String(org.id) }, RequestBodyWithAuthHeader('GET', null, null, token)
    )),
    refetchInterval: query => query.state.data?.sandbox ? 30_000 : false,
    retry: false,
    staleTime: 15_000,
  })
  return { ...query, enabled }
}

export function CatalogPlans() {
  const { data, enabled, refetch } = useLearnerPlan()
  if (!enabled || !data || data.plan === 'disabled') return null
  if (data.sandbox) return <SandboxPanel membership={data.sandbox} refresh={() => void refetch()} />
  if (data.plan === 'staff') return null
  return (
    <details className="mb-4 rounded-xl border bg-secondary/50 p-4">
      <summary className="cursor-pointer font-semibold">
        {data.plan === 'free' ? 'Free plan · Compare learner plans' : (
          <>{data.plan === 'plus' ? 'Pro Plus' : 'Pro'} · {data.credits_used === null
            ? 'Usage temporarily unavailable'
            : `${data.credits_used.toLocaleString('en-US')} of ${data.monthly_credits?.toLocaleString('en-US')} AI credits used this month`}</>
        )}
      </summary>
      <div className="mt-4">
        <PlanComparison current={data.plan} pricingUrl={data.pricing_url} />
        <p className="mt-3 text-xs text-muted-foreground">Credits reset on the first day of each month, Sri Lanka time.</p>
      </div>
    </details>
  )
}
