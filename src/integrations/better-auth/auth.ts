import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { z } from 'zod'
import { db } from '@/db/index.server'
import 'dotenv/config'
// import { location, role } from "@/db/schema.server";
import { publicSignupRoles } from '@/types/schemas/auth'

export const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.PUBLIC_BETTER_AUTH_URL!,
    database: drizzleAdapter(db, {
        provider: 'pg',
        usePlural: true,
    }),
    // Lets a logged-in user change their own role and state.
    disabledPaths: ['/update-user'],
    emailAndPassword: {
        enabled: true,
    },
    advanced: {
        database: {
            generateId: false,
        },
    },
    user: {
        additionalFields: {
            state: {
                type: 'string',
                required: true,
                // validate: (value: string) => Object.values(location.enumValues).includes(value as typeof location.enumValues[number]),
            },
            role: {
                type: 'string',
                required: true,
                validator: { input: z.enum(publicSignupRoles) },
            },
            // name: {
            //     type: "string",
            //     required: true,
            // }
        },
    },
    plugins: [tanstackStartCookies()],
})
