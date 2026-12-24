import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyFormWithAuthHeader,
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export async function createAssignment(body: any, access_token: string) {
  const result: any = await portalApi.apiCreateAssignments(
    {},
    RequestBodyWithAuthHeader('POST', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateAssignment(
  body: any,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiUpdateAssignment(
    { assignment_uuid: assignmentUUID },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

// Model answer ("corrigé") document for the whole assignment. Instructor only:
// the API withholds the stored filename from learners until the assignment's
// reveal rule unlocks it.
export async function updateAssignmentSolutionFile(
  file: any,
  assignmentUUID: string,
  access_token: string
) {
  const formData = new FormData()

  if (file) {
    formData.append('solution_file', file)
  }
  const result: any = await portalApi.apiPutAssignmentSolutionFile(
    { assignment_uuid: assignmentUUID },
    RequestBodyFormWithAuthHeader('POST', formData, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteAssignmentSolutionFile(
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteAssignmentSolutionFile(
    { assignment_uuid: assignmentUUID },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getAssignmentFromActivityUUID(
  activityUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiReadAssignmentFromActivity(
    { activity_uuid: activityUUID },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

// Delete an assignment
export async function deleteAssignment(
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteAssignment(
    { assignment_uuid: assignmentUUID },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteAssignmentUsingActivityUUID(
  activityUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteAssignmentFromActivity(
    { activity_uuid: activityUUID },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

// tasks

export async function createAssignmentTask(
  body: any,
  assignmentUUID: string,
  access_token: string,
  idempotencyKey?: string
) {
  const request = RequestBodyWithAuthHeader('POST', body, null, access_token)
  if (idempotencyKey) {
    const headers = new Headers(request.headers)
    headers.set('Idempotency-Key', idempotencyKey)
    request.headers = headers
  }
  const result = await portalApi.apiCreateAssignmentTasks({ assignment_uuid: assignmentUUID }, request)
  return getResponseMetadata(result)
}

export async function getAssignmentTask(
  assignmentTaskUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiReadAssignmentTask(
    { assignment_task_uuid: assignmentTaskUUID },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getAssignmentTaskSubmissionsMe(
  assignmentTaskUUID: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiReadUserAssignmentTaskSubmissionsMe(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getAssignmentTaskSubmissionsUser(
  assignmentTaskUUID: string,
  user_id: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiReadUserAssignmentTaskSubmissions(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID, user_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function handleAssignmentTaskSubmission(
  body: any,
  assignmentTaskUUID: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiHandleAssignmentTaskSubmissions(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateAssignmentTask(
  body: any,
  assignmentTaskUUID: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiUpdateAssignmentTasks(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function reorderAssignmentTasks(
  taskUUIDs: string[],
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiReorderAssignmentTasks(
    { assignment_uuid: assignmentUUID },
    RequestBodyWithAuthHeader('PUT', { task_uuids: taskUUIDs }, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteAssignmentTask(
  assignmentTaskUUID: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteAssignmentTasks(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateReferenceFile(
  file: any,
  assignmentTaskUUID: string,
  assignmentUUID: string,
  access_token: string
) {
  // Send file thumbnail as form data
  const formData = new FormData()

  if (file) {
    formData.append('reference_file', file)
  }
  const result: any = await portalApi.apiPutAssignmentTaskRefFile(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID },
    RequestBodyFormWithAuthHeader('POST', formData, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateSubFile(
  file: any,
  assignmentTaskUUID: string,
  assignmentUUID: string,
  access_token: string
) {
  // Send file thumbnail as form data
  const formData = new FormData()

  if (file) {
    formData.append('sub_file', file)
  }
  const result: any = await portalApi.apiPutAssignmentTaskSubFile(
    { assignment_uuid: assignmentUUID, assignment_task_uuid: assignmentTaskUUID },
    RequestBodyFormWithAuthHeader('POST', formData, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

// submissions

export async function submitAssignmentForGrading(
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiCreateAssignmentSubmissions(
    { assignment_uuid: assignmentUUID },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteUserSubmission(
  user_id: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteUserAssignmentSubmissions(
    { assignment_uuid: assignmentUUID, user_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function putUserSubmission(
  body: any,
  user_id: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiUpdateUserAssignmentSubmissions(
    { assignment_uuid: assignmentUUID, user_id },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function putFinalGrade(
  user_id: string,
  assignmentUUID: string,
  access_token: string,
  overall_feedback?: string | null
) {
  // Only send a body when the caller actually passed feedback; otherwise the
  // backend leaves any existing note alone.
  const body =
    overall_feedback !== undefined && overall_feedback !== null
      ? { overall_feedback }
      : null
  const result: any = await portalApi.apiFinalGradeSubmission(
    { assignment_uuid: assignmentUUID, user_id },
    RequestBodyWithAuthHeader('POST', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getFinalGrade(
  user_id: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiGetSubmissionGrade(
    { assignment_uuid: assignmentUUID, user_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function retryAssignmentSubmission(
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiRetryAssignmentSubmission(
    { assignment_uuid: assignmentUUID },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function markActivityAsDoneForUser(
  user_id: string,
  assignmentUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiSubmissionMarkAsDone(
    { assignment_uuid: assignmentUUID, user_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getAssignmentsFromACourse(
  courseUUID: string,
  access_token: string
) {
  const result: any = await portalApi.apiGetAssignments(
    { course_uuid: courseUUID },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}
