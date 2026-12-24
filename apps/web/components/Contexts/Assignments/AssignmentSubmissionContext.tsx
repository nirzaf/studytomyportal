'use client'
import * as portalApi from '@services/api-sdk/operations.gen'
import React from 'react'
import { useLHSession } from '../LHSessionContext'
import { apiFetch } from '@services/utils/ts/requests'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query/keys'

export const AssignmentSubmissionContext = React.createContext({})
export const AssignmentTaskSubmissionsContext = React.createContext<Record<string, any> | null>(null)

function AssignmentSubmissionProvider({ children, assignment_uuid }: { children: React.ReactNode, assignment_uuid: string }) {
    const session = useLHSession() as any
    const accessToken = session?.data?.tokens?.access_token

    const { data: assignmentSubmission } = useQuery({
        queryKey: queryKeys.assignments.submission(assignment_uuid),
        queryFn: () => apiFetch(portalApi.apiReadUserAssignmentSubmissionMe.url({ assignment_uuid }), accessToken),
        enabled: !!(assignment_uuid && accessToken),
        staleTime: 60_000,
    })

    // Single batch fetch of every per-task submission for this user. Replaces
    // N per-task /submissions/me calls that each Task*Object used to make.
    const { data: taskSubmissionsMap } = useQuery({
        queryKey: queryKeys.assignments.taskSubmission(assignment_uuid),
        queryFn: () => apiFetch(portalApi.apiReadUserAssignmentTaskSubmissionsMeBatch.url({ assignment_uuid }), accessToken),
        enabled: !!(assignment_uuid && accessToken),
        staleTime: 60_000,
    })

    return (
        <AssignmentSubmissionContext.Provider value={assignmentSubmission}>
            <AssignmentTaskSubmissionsContext.Provider value={taskSubmissionsMap ?? null}>
                {children}
            </AssignmentTaskSubmissionsContext.Provider>
        </AssignmentSubmissionContext.Provider>
    )
}

export function useAssignmentSubmission() {
    return React.useContext(AssignmentSubmissionContext)
}

export function useAssignmentTaskSubmissions() {
    return React.useContext(AssignmentTaskSubmissionsContext)
}

export default AssignmentSubmissionProvider