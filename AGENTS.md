# 研究日誌Webアプリ 実装指示書

## プロジェクト概要

研究日誌をGitHubリポジトリで管理するためのWebアプリケーション。
スマホやPCからブラウザ経由で日誌の投稿・編集・閲覧ができるようにし、変更は自動的にGitHubにコミットされる。

## 技術スタック

- **フレームワーク**: Next.js (App Router) + TypeScript
- **認証**: BetterAuth (パスキー認証)
- **データストア**: GitHub API（リポジトリを直接操作）
- **認証用DB**: Turso（または他の無料DB）
- **フォーマット**: AsciiDoc（1ヶ月1ファイル、見出しで日付を分ける）
- **ホスティング**: Vercel

## 実装時のルール

### 1. 順を追って実装すること

以下のステップ順に、一つずつ完了させてから次に進むこと。飛ばさない。

### 2. パッケージは必要になった時にインストール

事前に全てのパッケージをインストールしない。各ステップで必要になったタイミングで `npm install` する。

### 3. 実装はユーザーが行う

**エージェントは決してコードを直接実装しない。** 以下のことだけを行う：

- 実装の例を示す（コードスニペット）
- どのファイルに何を書くべきかのアドバイス
- エラーが出た場合の解決策の提案
- 次に何をすべきかの指示

ユーザーが自分でコードを書き、理解しながら進めることが目的。

---

## 実装ステップ

### Step 1: プロジェクト基盤の確認

- [ ] Next.js (App Router) が正しくセットアップされているか確認
- [ ] TypeScriptの設定確認
- [ ] `npm run dev` で起動確認

### Step 2: BetterAuth + パスキー認証

#### 2-1. Tursoのセットアップ

Turso CLIをインストールして、データベースを作成する。

```bash
# Turso CLIのインストール (macOS)
brew install tursodatabase/tap/turso

# または curl
curl -sSfL https://get.tur.so/install.sh | bash

# 認証
turso auth signup
# または
turso auth login

# データベース作成
turso db create nikki-db

# 接続URL取得
turso db show nikki-db --url

# 認証トークン取得
turso db tokens create nikki-db
```

環境変数を `.env.local` に設定：

```
TURSO_CONNECTION_URL=libsql://nikki-db-xxxxx.turso.io
TURSO_AUTH_TOKEN=your-auth-token
```

#### 2-2. Drizzle ORMのセットアップ

必要なパッケージをインストール：

```bash
npm install drizzle-orm @libsql/client
npm install -D drizzle-kit
```

`lib/db.ts` でDrizzleクライアントを作成：

```typescript
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

export const db = drizzle(client);
```

`drizzle.config.ts` を作成：

```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'turso',
  dbCredentials: {
    url: process.env.TURSO_CONNECTION_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
});
```

#### 2-3. BetterAuthのセットアップ

必要なパッケージをインストール：

```bash
npm install better-auth
```

`lib/auth.ts` でBetterAuthを設定：

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite", // Turso/libSQLはSQLite互換
    schema: { ...schema }
  }),
  // パスキー設定は後で追加
});
```

#### 2-4. スキーマ生成とマイグレーション

BetterAuthのCLIでスキーマを生成：

```bash
npx @better-auth/cli generate
```

生成されたスキーマを `lib/db/schema.ts` に配置し、Drizzleでマイグレーション：

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

#### 2-5. パスキー（WebAuthn）の設定

パスキープラグインを追加：

```typescript
import { betterAuth } from "better-auth";
import { passkey } from "better-auth/plugins/passkey";

export const auth = betterAuth({
  // ... database設定
  plugins: [
    passkey()
  ],
});
```

パスキー用の追加テーブルが必要になるので、再度スキーマ生成・マイグレーションを実行。

#### チェックリスト

- [ ] Turso CLIインストール・認証
- [ ] Tursoデータベース作成
- [ ] 環境変数設定（`.env.local`）
- [ ] Drizzle ORMインストール・設定
- [ ] BetterAuthインストール・設定
- [ ] Drizzle Adapterの接続
- [ ] BetterAuth CLIでスキーマ生成
- [ ] Drizzle-kitでマイグレーション実行
- [ ] パスキープラグイン追加
- [ ] 認証用APIルートの作成 (`/api/auth/[...all]`)
- [ ] パスキー登録画面の作成
- [ ] ログイン画面の作成
- [ ] 認証状態の管理（セッション）
- [ ] 認証済みユーザーのみアクセス可能なルート保護

### Step 3: GitHub API連携

- [ ] GitHub Personal Access Token の取得方法を案内
- [ ] 環境変数の設定 (`.env.local`)
- [ ] GitHub APIクライアントの作成
- [ ] ファイル一覧取得API (`GET /api/entries`)
- [ ] ファイル内容取得API (`GET /api/entries/[filename]`)
- [ ] ファイル更新・作成API (`POST /api/entries`)

### Step 4: UI実装

- [ ] レイアウトコンポーネント（ヘッダー、ナビゲーション）
- [ ] 一覧画面：月ごとのファイル一覧表示
- [ ] 閲覧画面：AsciiDocをHTMLにレンダリングして表示
- [ ] 投稿画面：新規エントリの作成フォーム
- [ ] 編集画面：既存エントリの編集フォーム
- [ ] AsciiDocエディタ（プレビュー機能付き）

### Step 5: デプロイ

- [ ] Vercelプロジェクトの作成
- [ ] 環境変数の設定（Vercel上）
- [ ] デプロイ実行
- [ ] 本番環境での動作確認

---

## ファイル構成（参考）

```
/
├── app/
│   ├── layout.tsx
│   ├── page.tsx (一覧画面)
│   ├── login/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── entries/
│   │   ├── new/
│   │   │   └── page.tsx
│   │   └── [filename]/
│   │       ├── page.tsx (閲覧)
│   │       └── edit/
│   │           └── page.tsx
│   └── api/
│       ├── auth/
│       │   └── [...all]/
│       │       └── route.ts
│       └── entries/
│           ├── route.ts
│           └── [filename]/
│               └── route.ts
├── lib/
│   ├── auth.ts (BetterAuth設定)
│   └── github.ts (GitHub APIクライアント)
├── components/
│   ├── Editor.tsx
│   └── EntryList.tsx
└── .env.local
```

---

## 日誌ファイルのフォーマット

ファイル名: `YYYY-MM.adoc`（例: `2025-01.adoc`）

```asciidoc
= 2025年1月 研究日誌

== 2025-01-15

今日やったこと::
実験Aを実施した。

気づき::
パラメータXを変更すると結果が改善された。

== 2025-01-14

今日やったこと::
論文Bを読んだ。

...
```

---

## 注意事項

- 認証は自分専用（シングルユーザー）を想定
- GitHub APIのrate limitに注意（認証済みで5000 req/hour）
- AsciiDocのパースには `asciidoctor.js` を使用
- コミットメッセージは自動生成（例: `Update 2025-01.adoc via web`）

---

## Passkey（WebAuthn）詳細設定

### パスキープラグインのオプション

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth";
import { passkey } from "better-auth/plugins/passkey";

export const auth = betterAuth({
  // ... database設定
  plugins: [
    passkey({
      // 必須: サイトの識別子（ドメイン名）
      rpID: process.env.NODE_ENV === "production" 
        ? "your-app.vercel.app" 
        : "localhost",
      
      // 必須: サイト名（ユーザーに表示される）
      rpName: "Nikki - 研究日誌",
      
      // 必須: 認証が行われるURL（末尾スラッシュなし）
      origin: process.env.NODE_ENV === "production"
        ? "https://your-app.vercel.app"
        : "http://localhost:3000",
      
      // オプション: 認証器の選択条件
      authenticatorSelection: {
        // "platform": 内蔵認証器（指紋、Face ID）
        // "cross-platform": 外部認証器（YubiKeyなど）
        // 未設定: 両方許可
        authenticatorAttachment: "platform",
        
        // "required": 必須
        // "preferred": 推奨（デフォルト）
        // "discouraged": 非推奨
        residentKey: "preferred",
        userVerification: "preferred",
      },
    }),
  ],
});
```

### クライアント側の設定

```typescript
// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";
import { passkeyClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [
    passkeyClient(),
  ],
});

// 便利なエクスポート
export const { 
  signIn, 
  signUp, 
  signOut, 
  useSession,
  passkey,
} = authClient;
```

### パスキー登録フロー

```tsx
// components/AddPasskeyButton.tsx
"use client";
import { authClient } from "@/lib/auth-client";

export function AddPasskeyButton() {
  const handleAddPasskey = async () => {
    try {
      const { data, error } = await authClient.passkey.addPasskey({
        name: "My Device", // パスキーの名前（任意）
      });
      
      if (error) {
        console.error("Failed to add passkey:", error);
        return;
      }
      
      console.log("Passkey added successfully:", data);
    } catch (err) {
      console.error("Passkey registration error:", err);
    }
  };

  return (
    <button onClick={handleAddPasskey}>
      パスキーを追加
    </button>
  );
}
```

### パスキーでサインイン

```tsx
// components/PasskeySignIn.tsx
"use client";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

export function PasskeySignIn() {
  // Conditional UI: 自動入力対応
  useEffect(() => {
    const enableAutoFill = async () => {
      if (
        typeof PublicKeyCredential !== "undefined" &&
        PublicKeyCredential.isConditionalMediationAvailable
      ) {
        const available = await PublicKeyCredential.isConditionalMediationAvailable();
        if (available) {
          authClient.signIn.passkey({ autoFill: true });
        }
      }
    };
    enableAutoFill();
  }, []);

  const handleSignIn = async () => {
    const { data, error } = await authClient.signIn.passkey();
    
    if (error) {
      console.error("Sign in failed:", error);
      return;
    }
    
    // ログイン成功後のリダイレクト
    window.location.href = "/";
  };

  return (
    <div>
      {/* Conditional UI用のinput（オプション） */}
      <input
        type="text"
        placeholder="ユーザー名"
        autoComplete="username webauthn"
      />
      
      <button onClick={handleSignIn}>
        パスキーでサインイン
      </button>
    </div>
  );
}
```

### 初回ユーザー登録の対応

パスキーだけでは初回登録ができないため、以下のいずれかの方法を取る：

**方法A: Email + Password を併用（推奨）**

```typescript
// lib/auth.ts
export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    passkey({ /* ... */ }),
  ],
});
```

1. メール + パスワードで初回登録
2. ログイン後にパスキーを追加
3. 以降はパスキーでログイン

**方法B: 環境変数で許可ユーザーを制限**

```typescript
// app/api/auth/[...all]/route.ts
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// 許可するメールアドレス
const ALLOWED_EMAIL = process.env.ALLOWED_EMAIL;

// カスタムロジックでフィルタリング
export const { GET, POST } = toNextJsHandler(auth);
```

---

## Vercelデプロイ設定

### 環境変数

Vercelダッシュボード → Settings → Environment Variables に以下を設定：

| 変数名 | 説明 | 例 |
|--------|------|-----|
| `TURSO_CONNECTION_URL` | TursoデータベースURL | `libsql://nikki-auth-xxx.turso.io` |
| `TURSO_AUTH_TOKEN` | Turso認証トークン | `eyJ...` |
| `BETTER_AUTH_SECRET` | 認証用秘密鍵 | `openssl rand -base64 32` で生成 |
| `BETTER_AUTH_URL` | 本番URL | `https://your-app.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | クライアント用URL | `https://your-app.vercel.app` |
| `GITHUB_TOKEN` | GitHub PAT | `ghp_...` |
| `GITHUB_REPO` | リポジトリ | `username/research-journal` |
| `ALLOWED_EMAIL` | 許可するメール（オプション） | `your@email.com` |

### 本番用パスキー設定の注意

**重要**: `rpID` と `origin` は本番ドメインと完全一致させること。

```typescript
// 環境変数で切り替える例
passkey({
  rpID: process.env.VERCEL_URL 
    ? new URL(`https://${process.env.VERCEL_URL}`).hostname
    : "localhost",
  origin: process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000",
}),
```

または `BETTER_AUTH_URL` を使う：

```typescript
passkey({
  rpID: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000").hostname,
  origin: process.env.BETTER_AUTH_URL || "http://localhost:3000",
}),
```

---

## 参考リンク

- [BetterAuth ドキュメント](https://www.better-auth.com/)
- [BetterAuth Database](https://www.better-auth.com/docs/concepts/database)
- [BetterAuth Passkey プラグイン](https://www.better-auth.com/docs/plugins/passkey)
- [GitHub REST API](https://docs.github.com/en/rest)
- [Asciidoctor.js](https://github.com/asciidoctor/asciidoctor.js)
- [Turso](https://turso.tech/)
- [Turso CLI ドキュメント](https://docs.turso.tech/cli/introduction)
- [Drizzle ORM + Turso](https://orm.drizzle.team/docs/tutorials/drizzle-with-turso)
- [Drizzle Adapter for BetterAuth](https://www.better-auth.com/docs/adapters/drizzle)
- [SimpleWebAuthn（BetterAuth内部で使用）](https://simplewebauthn.dev/)