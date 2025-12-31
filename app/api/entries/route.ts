// app/api/entries/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createOrUpdateEntry, getEntryFiles } from "@/lib/github";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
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

        const files = await getEntryFiles();
        return NextResponse.json({ files });
    } catch (error: any) {
        console.error("Error fetching entries:", error);
        return NextResponse.json(
            { error: "Failed to fetch entries", details: error.message },
            { status: 500 },
        );
    }
}

// app/api/entries/route.ts に追加
export async function POST(request: NextRequest) {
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

        const body = await request.json();
        const { filename, content, sha } = body;

        if (!filename || !content) {
            return NextResponse.json(
                { error: "filename and content are required" },
                { status: 400 },
            );
        }

        // ファイル名の検証（YYYY-MM.adoc形式）
        const filenamePattern = /^\d{4}-\d{2}\.adoc$/;
        if (!filenamePattern.test(filename)) {
            return NextResponse.json(
                { error: "Filename must be in format YYYY-MM.adoc" },
                { status: 400 },
            );
        }

        const result = await createOrUpdateEntry(filename, content, sha);
        return NextResponse.json(result);
    } catch (error: any) {
        console.error("Error creating/updating entry:", error);

        // GitHub APIのエラーハンドリング
        if (error.status === 403) {
            return NextResponse.json(
                { error: "Rate limit exceeded or insufficient permissions" },
                { status: 403 },
            );
        }

        return NextResponse.json(
            { error: "Failed to create/update entry", details: error.message },
            { status: 500 },
        );
    }
}
