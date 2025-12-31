// app/api/entries/[filename]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getEntryContent } from "@/lib/github";
import { auth } from "@/lib/auth";

export async function GET(
    request: NextRequest,
    { params }: { params: { filename: string } },
) {
    try {
        // 認証チェック
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const filename = decodeURIComponent(params.filename);
        const entry = await getEntryContent(filename);

        if (!entry) {
            return NextResponse.json(
                { error: "File not found" },
                { status: 404 },
            );
        }

        return NextResponse.json(entry);
    } catch (error: any) {
        console.error("Error fetching entry:", error);
        return NextResponse.json(
            { error: "Failed to fetch entry", details: error.message },
            { status: 500 },
        );
    }
}
