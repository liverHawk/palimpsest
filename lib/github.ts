import { App } from "octokit";

const app = new App({
    appId: process.env.GITHUB_APP_ID!,
    privateKey: process.env.GITHUB_PRIVATE_KEY!,
});

const octokit = await app.getInstallationOctokit(Number(process.env.GITHUB_INSTALLATION_ID!));

const [owner, repo] = process.env.GITHUB_REPO!.split("/");

if (!owner || !repo) {
    throw new Error("Invalid GitHub repository");
}

export async function getEntryFiles() {
    try {
        const { data } = await octokit.request("GET /repos/{owner}/{repo}/contents/{path}", {
            owner,
                repo,
                path: "",
            },
        );

        if (Array.isArray(data)) {
            return data
                .filter((item) =>
                    item.type === "file" && item.name.endsWith(".adoc")
                )
                .map((item) => ({
                    name: item.name,
                    path: item.path,
                    sha: item.sha,
                    size: item.size,
                }));
        }
        return [];
    } catch (error: any) {
        if (error.status === 404) {
            return [];
        }
        throw error;
    }
}

export async function getEntryContent(filename: string) {
    try {
        const { data } = await octokit.repos.getContent({
            owner,
            repo,
            path: filename,
        });

        // Base64でエンコードされているのでデコード
        if ("content" in data && typeof data.content === "string") {
            const content = Buffer.from(data.content, "base64").toString(
                "utf-8",
            );
            return {
                content,
                sha: data.sha,
                path: data.path,
            };
        }

        throw new Error("File content not found");
    } catch (error: any) {
        if (error.status === 404) {
            return null; // ファイルが存在しない
        }
        throw error;
    }
}

export async function createOrUpdateEntry(
    filename: string,
    content: string,
    sha?: string, // 更新時は既存ファイルのSHAが必要
) {
    try {
        const message = sha
            ? `Update ${filename} via web`
            : `Create ${filename} via web`;

        const { data } = await octokit.repos.createOrUpdateFileContents({
            owner,
            repo,
            path: filename,
            message,
            content: Buffer.from(content, "utf-8").toString("base64"),
            sha, // 更新時のみ必要
        });

        return {
            success: true,
            sha: data.content?.sha,
            commit: data.commit,
        };
    } catch (error: any) {
        console.error("GitHub API error:", error);
        throw error;
    }
}

/**
 * GitHub APIのレート制限情報を取得
 */
export async function getRateLimit() {
    const { data } = await octokit.rateLimit.get();
    return data.rate;
}

// lib/github.ts に追加
export async function checkRateLimit() {
    const rateLimit = await getRateLimit();

    if (rateLimit.remaining < 10) {
        console.warn(
            `GitHub API rate limit warning: ${rateLimit.remaining} requests remaining. Resets at ${
                new Date(rateLimit.reset * 1000).toISOString()
            }`,
        );
    }

    return rateLimit;
}
