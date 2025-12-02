# Step 3 TODO (GitHub API 連携)

- [ ] GitHub Personal Access Token (PAT) を取得し `.env.local` に設定する
- [ ] `lib/github.ts` を作成し、Octokit 等で GitHub クライアントを初期化する
- [ ] ファイル一覧取得機能 (`GET /api/entries`) を実装する
- [ ] 個別ファイル内容取得機能 (`GET /api/entries/[filename]`) を実装する
- [ ] ファイル作成・更新機能 (`POST /api/entries`) を実装する
- [ ] GitHub API のレート制限やエラーハンドリングを考慮する
