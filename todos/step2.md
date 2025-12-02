# Step 2 TODO (BetterAuth + パスキー認証)

- [x] Turso などのDBを準備し接続情報を整理する
- [x] BetterAuth と WebAuthn プラグインをインストール (`npm install better-auth @better-auth/webauthn`)
- [x] `lib/auth.ts` を作成して BetterAuth インスタンスを初期化
- [x] `/app/api/auth/[...all]/route.ts` に BetterAuth ハンドラを実装
- [x] `.env.local` に BetterAuth/Turso 関連環境変数を追加
- [x] `app/register/page.tsx` でパスキー登録 UI を実装
- [x] `app/login/page.tsx` でログイン UI を実装
- [x] セッション管理ロジックを追加し、未認証ユーザーを保護ルートからリダイレクト (API レベルで実装済、保護は UI 実装時に行う)
