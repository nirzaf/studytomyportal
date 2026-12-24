import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import { RequestBodyWithAuthHeader, errorHandling } from '@services/utils/ts/requests'

export type CalendarEventType =
  | 'assignment'
  | 'live_session'
  | 'chapter_release'
  | 'chapter_close'
  | 'course_start'
  | 'course_update'
  | 'certificate'
  | 'podcast_episode'
  | (string & {})

export type CalendarEvent = Required<Api.CalendarEvent> & { type: CalendarEventType }

/** Events the signed-in user can act on between `start` and `end` (exclusive). */
export async function getCalendarEvents(
  orgId: number,
  start: Date,
  end: Date,
  token?: string
): Promise<CalendarEvent[]> {
  const params = new URLSearchParams({ start: start.toISOString(), end: end.toISOString() })
  const res = await portalApi.apiGetCalendarEvents(
    { org_id: orgId },
    RequestBodyWithAuthHeader('GET', null, null, token),
    `?${params}`,
  )
  return errorHandling(res)
}
