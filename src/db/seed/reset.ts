import { hashPassword } from 'better-auth/crypto'
import { config } from 'dotenv'
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { challengeRows, logRows, proposalRows } from './challenges'
import { password, people } from './users'
import {
    accounts,
    assessors,
    challengeProposals,
    logs,
    studentChallenge,
    users,
} from '@/db/schema'

config({ path: ['.env.local', '.env'], quiet: true })

const url = process.env.DATABASE_URL
if (!url) {
    throw new Error('DATABASE_URL is not set in the shell, .env.local or .env')
}
const { hostname, pathname } = new URL(url)
if (!['localhost', '127.0.0.1'].includes(hostname)) {
    throw new Error(
        `db:reset deletes everything, so it only runs on localhost, not "${hostname}"`,
    )
}

const db = drizzle(url)

await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE`)
await db.execute(sql`DROP SCHEMA public CASCADE`)
await db.execute(sql`CREATE SCHEMA public`)
await migrate(db, { migrationsFolder: 'drizzle' })

const everyone = Object.values(people)
const passwordHash = await hashPassword(password)

await db.transaction(async (tx) => {
    await tx.insert(users).values(everyone)
    await tx.insert(accounts).values(
        everyone.map(({ id }) => ({
            userId: id,
            accountId: id,
            providerId: 'credential',
            password: passwordHash,
        })),
    )
    await tx
        .insert(assessors)
        .values(
            everyone
                .filter(({ role }) => role === 'assessor')
                .map(({ id, state }) => ({ assessorId: id, state })),
        )
    await tx.insert(studentChallenge).values(challengeRows)
    await tx.insert(challengeProposals).values(proposalRows)
    await tx.insert(logs).values(logRows)
})
await db.$client.end()

console.log(`Reset "${pathname.slice(1)}". Every password is "${password}":`)
console.table(
    everyone.map(({ email, role, state }) => ({ email, role, state })),
)
