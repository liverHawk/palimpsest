import { betterAuth } from "better-auth";
import { db } from "./turso";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as schema from "./db/schema";
import { passkey } from "@better-auth/passkey";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: { ...schema }
    }),
    emailAndPassword: {
        enabled: true,
    },
    plugins: [
        passkey()
    ]
})