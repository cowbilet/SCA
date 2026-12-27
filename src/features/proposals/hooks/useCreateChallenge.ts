import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { createUserProposal } from '../api/createUserProposal'
import { proposalQueryOptions } from './useProposal'
import type { Award } from '@/types/awards'
import type { Challenge } from '@/types/challenges'

// Not optimistic: the server may reject the mentor's email, and the form has to
// stay on screen so the student keeps what they wrote.
export function useCreateChallenge(award?: Award, challenge?: Challenge) {
    const queryClient = useQueryClient()
    const router = useRouter()

    return useMutation({
        mutationFn: (data: {
            mentorEmail: string
            description: string
            goal: string
        }) => createUserProposal({ data: { ...data, award, challenge } }),
        onSuccess: async (proposal) => {
            const { queryKey: proposalKey } = proposalQueryOptions(
                proposal.award,
                proposal.challenge,
                proposal.studentId,
            )
            queryClient.setQueryData(proposalKey, proposal)
            await router.invalidate({ sync: true })
            await queryClient.invalidateQueries({ queryKey: proposalKey })
        },
    })
}
