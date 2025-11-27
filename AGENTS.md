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

- [ ] Turso（または他のDB）のセットアップ
- [ ] BetterAuthのインストールと初期設定
- [ ] パスキー（WebAuthn）プラグインの設定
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

## 参考リンク

- [BetterAuth ドキュメント](https://www.better-auth.com/)
- [GitHub REST API](https://docs.github.com/en/rest)
- [Asciidoctor.js](https://github.com/asciidoctor/asciidoctor.js)
- [Turso](https://turso.tech/)