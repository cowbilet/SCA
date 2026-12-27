import { randomUUID } from 'node:crypto'
import type { users } from '@/db/schema'

export const password = 'password'

export const people = {
    alice: person('Alice Student', 'alice', 'student', 'NSW'),
    ben: person('Ben Student', 'ben', 'student', 'VIC'),
    newStudent: person('New Student', 'new', 'student', 'NSW'),
    mentor: person('Morgan Mentor', 'mentor', 'mentor', 'NSW'),
    nswAssessor: person('NSW Assessor', 'nsw', 'assessor', 'NSW'),
    vicAssessor: person('VIC Assessor', 'vic', 'assessor', 'VIC'),
    nationalAssessor: person(
        'National Assessor',
        'national',
        'assessor',
        'NAT',
    ),
    admin: person('National Admin', 'admin', 'admin', 'NAT'),
}

type NewUser = typeof users.$inferInsert

function person(
    name: string,
    login: string,
    role: NewUser['role'],
    state: NewUser['state'],
) {
    return {
        id: randomUUID(),
        name,
        email: `${login}@example.com`,
        role,
        state,
    }
}
