# パスキープラグインの詳細設定

## 概要

現在の`lib/auth.ts`では`passkey()`を引数なしで呼び出しており、デフォルト設定になっています。本番環境では、WebAuthn仕様に合わせて以下の設定を明示的に指定する必要があります。

## 必要な設定項目

### 1. `rpID` (Relying Party ID)
- **説明**: サイトの識別子（ドメイン名）
- **例**: 
  - 開発環境: `localhost`
  - 本番環境: `your-app.vercel.app`
- **役割**: パスキーがどのサイト用かを識別するために使用されます

### 2. `rpName` (Relying Party Name)
- **説明**: サイト名（ユーザーに表示される）
- **例**: `"Nikki - 研究日誌"`
- **役割**: ブラウザやOSの認証画面でユーザーに表示される名前

### 3. `origin` (Origin URL)
- **説明**: 認証が行われるURL（末尾スラッシュなし）
- **例**: 
  - 開発環境: `http://localhost:3000`
  - 本番環境: `https://your-app.vercel.app`
- **役割**: セキュリティのため、パスキーが正しいオリジンでのみ使用されるようにする

### 4. `authenticatorSelection` (オプション)
- **説明**: 認証器の選択条件
- **設定項目**:
  - `authenticatorAttachment`: 
    - `"platform"`: 内蔵認証器（指紋、Face ID）を使用
    - `"cross-platform"`: 外部認証器（YubiKeyなど）を使用
    - 未設定: 両方許可
  - `residentKey`: 
    - `"required"`: 必須
    - `"preferred"`: 推奨（デフォルト）
    - `"discouraged"`: 非推奨
  - `userVerification`: 
    - `"required"`: 必須
    - `"preferred"`: 推奨（デフォルト）
    - `"discouraged"`: 非推奨

## 実装例

`lib/auth.ts`を以下のように更新します：

```typescript
import { betterAuth } from "better-auth";
import { db } from "./turso";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as schema from "./db/schema";
import { passkey } from "@better-auth/passkey";

// 環境に応じた設定を取得
const getPasskeyConfig = () => {
  const isProduction = process.env.NODE_ENV === "production";
  
  // 本番環境では環境変数から取得、開発環境ではデフォルト値を使用
  const rpID = process.env.BETTER_AUTH_RP_ID || 
    (isProduction ? undefined : "localhost");
  
  const origin = process.env.BETTER_AUTH_URL || 
    (isProduction ? undefined : "http://localhost:3000");
  
  return {
    rpID,
    rpName: "Nikki - 研究日誌",
    origin,
    authenticatorSelection: {
      authenticatorAttachment: "platform", // 内蔵認証器（指紋、Face ID）を使用
      residentKey: "preferred",
      userVerification: "preferred",
    },
  };
};

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: { ...schema }
    }),
    emailAndPassword: {
        enabled: true,
    },
    plugins: [
        passkey(getPasskeyConfig())
    ]
})
```

## 環境変数の設定

`.env.local`に以下を追加します：

```env
# BetterAuth設定
BETTER_AUTH_SECRET=your-secret-key-here
BETTER_AUTH_URL=http://localhost:3000  # 開発環境
BETTER_AUTH_RP_ID=localhost  # 開発環境

# 本番環境（Vercel）では以下を設定
# BETTER_AUTH_URL=https://your-app.vercel.app
# BETTER_AUTH_RP_ID=your-app.vercel.app
```

## なぜ必要か？

1. **セキュリティ**: パスキーが正しいサイトでのみ使用されるようにするため
2. **ユーザー体験**: ブラウザやOSの認証画面に正しいサイト名が表示されるため
3. **本番環境対応**: 開発環境と本番環境で異なる設定を適切に切り替えるため

## 注意事項

- `rpID`と`origin`は本番ドメインと完全一致させる必要があります
- Vercelデプロイ時は、環境変数で本番URLを設定してください
- `BETTER_AUTH_SECRET`は`openssl rand -base64 32`で生成したランダムな文字列を使用してください

