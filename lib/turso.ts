"use server";

import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

console.log(process.env.TURSO_DATABASE_URL!, process.env.TURSO_AUTH_TOKEN!);

export const client = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
});

export const db = drizzle(client)