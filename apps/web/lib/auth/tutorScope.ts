// Keep SWR invalidation identical to the key of the server policy read.
export function tutorScopeKey(identity: string, org: string, activity: string,
  release?: { course_uuid: string; course_release_uuid: string }) {
  return JSON.stringify([identity, org, activity, release?.course_uuid, release?.course_release_uuid])
}
