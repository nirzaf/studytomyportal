'use client'
import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { getUriWithOrg } from '@services/config/config'
import { getUserGroups } from '@services/usergroups/usergroups'
import { apiUpdateOrgCourseAccessConfig } from '@services/api-sdk/operations.gen'
import type { CourseAccessConfig } from '@services/api-sdk/types.gen'
import { asArray, errorHandling, RequestBodyWithAuthHeader, revalidateTags } from '@services/utils/ts/requests'
import { queryKeys } from '@/lib/query/keys'
import { PlanComparison, safePricingUrl } from '@components/Objects/LearnerPlans/PlanComparison'

export default function OrgEditCourseAccess() {
  const org = useOrg()
  const token = (useLHSession() as any).data?.tokens?.access_token
  const client = useQueryClient()
  const [draft, setDraft] = useState<CourseAccessConfig | null>(null)
  const [saving, setSaving] = useState(false)
  const groups = useQuery({
    queryKey: queryKeys.usergroups.list(org?.id),
    queryFn: () => getUserGroups(org.id, token),
    enabled: Boolean(org?.id && token),
    select: result => asArray<{ usergroup_uuid: string, name: string }>(result),
  })
  if (!org) return null
  const fields: CourseAccessConfig = draft ?? org.config?.config?.course_access ?? { enabled: false }
  const update = (change: Partial<CourseAccessConfig>) => setDraft({ ...fields, ...change })
  const url = fields.pricing_url?.trim() || ''
  const missingGroups = !fields.pro_group || !fields.plus_group
  const invalid = url && !safePricingUrl(url) ? 'Enter a public HTTPS URL without credentials.'
    : fields.pro_group && fields.pro_group === fields.plus_group ? 'Choose different groups for the two plans.'
    : fields.enabled && missingGroups ? 'Choose a group for each paid plan.' : ''

  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (saving || invalid) return
    setSaving(true)
    try {
      const saved = await errorHandling(await apiUpdateOrgCourseAccessConfig(
        { org_id: String(org.id) }, RequestBodyWithAuthHeader('PUT', { ...fields, pricing_url: url }, null, token)
      ))
      setDraft(saved)
      await revalidateTags(['organizations'], org.slug)
      for (const queryKey of [queryKeys.org.detail(org.slug), ['learner-plan'], ['courses']]) {
        void client.invalidateQueries({ queryKey })
      }
      toast.success('Learner plans saved')
    } catch {
      toast.error('Could not save learner plans. Check your admin access and selected groups.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-5xl space-y-5 px-4 pb-12">
      <div className="space-y-5 rounded-xl border bg-white p-5">
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-4" checked={fields.enabled} onChange={e => update({ enabled: e.target.checked })} />
          <span><strong>Require a paid plan to start learning</strong>
            <span className="mt-1 block text-sm text-muted-foreground">Members outside both groups can browse private courses. This applies to existing and new learners. Public courses stay public.</span>
          </span>
        </label>
        <label className="block text-sm font-semibold">Pricing or checkout URL
          <input type="url" maxLength={2048} value={fields.pricing_url || ''} onChange={e => update({ pricing_url: e.target.value })} placeholder="https://…" className="mt-1 block min-h-11 w-full rounded-lg border px-3 font-normal" />
          <span className="mt-1 block font-normal text-muted-foreground">Leave blank to show a message asking learners to contact the administrator.</span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['pro_group', 'plus_group'] as const).map(key => (
            <label key={key} className="text-sm font-semibold">{key === 'pro_group' ? 'Pro group' : 'Pro Plus group'}
              <select className="mt-1 block min-h-11 w-full rounded-lg border bg-white px-3 font-normal" value={fields[key] || ''} onChange={e => update({ [key]: e.target.value })}>
                <option value="">Choose a user group</option>
                {groups.data?.map(group => <option key={group.usergroup_uuid} value={group.usergroup_uuid}>{group.name}</option>)}
              </select>
            </label>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Create two dedicated groups in <Link className="font-semibold underline" href={getUriWithOrg(org.slug, '/dash/users/settings/usergroups')}>User Groups</Link>. After confirming payment, add the learner to the matching group. Remove them when access expires. Pro Plus takes precedence if both apply.</p>
        {invalid && <p role="alert" className="text-sm text-destructive">{invalid}</p>}
        <button type="submit" disabled={saving || !!invalid || !draft} className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? 'Saving…' : 'Save learner plans'}</button>
      </div>
      <PlanComparison />
    </form>
  )
}
