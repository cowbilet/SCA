import { people } from './users'
import type { challengeProposals, logs, studentChallenge } from '@/db/schema'

type Proposal = typeof challengeProposals.$inferInsert
type Status = Proposal['status']

type Entry = {
    student: typeof people.alice
    assessor: typeof people.nswAssessor
    award: Proposal['award']
    challenge: Proposal['challenge']
    proposal: Status
    submission: Status
    /** One log each: null is waiting for the mentor */
    logs: ReadonlyArray<boolean | null>
}

const alice = { student: people.alice, assessor: people.nswAssessor }
const ben = { student: people.ben, assessor: people.vicAssessor }

const noSubmission = { submission: 'not started', logs: [] } as const
const approvedLogs = [true, true]

// Alice's bronze "challenge" is left out so there is one she has never opened
const entries: Array<Entry> = [
    {
        ...alice,
        ...noSubmission,
        award: 'bronze',
        challenge: 'community',
        proposal: 'pending mentor',
    },
    {
        ...alice,
        award: 'bronze',
        challenge: 'service',
        proposal: 'completed',
        submission: 'not started',
        logs: [null, true, false],
    },
    {
        ...alice,
        award: 'bronze',
        challenge: 'relationships',
        proposal: 'completed',
        submission: 'completed',
        logs: approvedLogs,
    },
    {
        ...alice,
        ...noSubmission,
        award: 'silver',
        challenge: 'relationships',
        proposal: 'rejected mentor',
    },
    {
        ...alice,
        ...noSubmission,
        award: 'silver',
        challenge: 'challenge',
        proposal: 'pending state assessor',
    },
    {
        ...alice,
        award: 'silver',
        challenge: 'community',
        proposal: 'completed',
        submission: 'pending mentor',
        logs: approvedLogs,
    },
    {
        ...alice,
        award: 'silver',
        challenge: 'service',
        proposal: 'completed',
        submission: 'pending state assessor',
        logs: approvedLogs,
    },
    {
        ...alice,
        ...noSubmission,
        award: 'gold',
        challenge: 'relationships',
        proposal: 'pending national assessor',
    },
    {
        ...alice,
        award: 'gold',
        challenge: 'service',
        proposal: 'completed',
        submission: 'pending national assessor',
        logs: approvedLogs,
    },
    {
        ...ben,
        ...noSubmission,
        award: 'bronze',
        challenge: 'service',
        proposal: 'pending state assessor',
    },
    {
        ...ben,
        award: 'bronze',
        challenge: 'relationships',
        proposal: 'completed',
        submission: 'not started',
        logs: [null],
    },
]

export const challengeRows: Array<typeof studentChallenge.$inferInsert> =
    entries.map((entry) => ({
        ...key(entry),
        ...review(entry, entry.submission),
        mentorId: people.mentor.id,
        reflection:
            entry.submission === 'not started'
                ? null
                : 'I learned to plan ahead and to ask for help sooner.',
    }))

export const proposalRows: Array<Proposal> = entries.map((entry) => ({
    ...key(entry),
    ...review(entry, entry.proposal),
    mentorId: people.mentor.id,
    description: `My plan for the ${entry.award} ${entry.challenge} award.`,
    goal: 'Finish it by the end of term.',
}))

export const logRows: Array<typeof logs.$inferInsert> = entries.flatMap(
    (entry) =>
        entry.logs.map((approved, index) => ({
            ...key(entry),
            date: daysAgo((index + 1) * 7),
            description: `Spent two hours on ${entry.challenge}, session ${index + 1}.`,
            approved,
            feedback: approved === false ? 'Please say what you did.' : null,
            evidence: '',
        })),
)

function key({ student, award, challenge }: Entry) {
    return { studentId: student.id, award, challenge }
}

/** The columns a proposal or submission has once it reaches a status */
function review({ award, assessor }: Entry, status: Status) {
    const mentor = { mentorNote: 'Clear and realistic.' }
    const state = {
        ...mentor,
        stateAssessorNote: 'Meets the state requirements.',
        stateAssessorId: assessor.id,
    }
    const national = {
        ...state,
        nationalAssessorNote: 'Meets the national requirements.',
        nationalAssessorId: people.nationalAssessor.id,
    }

    switch (status) {
        case 'not started':
        case 'pending mentor':
            return { status }
        case 'rejected mentor':
            return {
                status,
                accepted: false,
                mentorNote: 'Please add more detail about your goal.',
            }
        case 'pending state assessor':
            return { status, ...mentor }
        case 'pending national assessor':
            return { status, ...state }
        case 'completed':
            return {
                status,
                accepted: true,
                ...(award === 'gold' ? national : state),
            }
        default:
            throw new Error(`No seed data for status "${status}"`)
    }
}

/** Midnight UTC, the way the log form saves dates */
function daysAgo(days: number) {
    const date = new Date()
    date.setUTCDate(date.getUTCDate() - days)
    date.setUTCHours(0, 0, 0, 0)
    return date.toISOString()
}
