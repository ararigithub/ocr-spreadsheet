# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## チケット管理ルール

機能チケットは `docs/` 配下に連番マークダウンファイルとして管理する。

### ファイル命名規則

`docs/NNN_チケット名.md`（例: `docs/001_プロジェクト初期化.md`）

### Todo の運用

- 各チケット内の対応内容を `- [ ]` で管理する
- 作業が完了したら `- [x]` に更新する
- すべての Todo が `- [x]` になったらそのチケットは完了とする

### チケット一覧

| # | チケット | ステータス |
|---|---------|-----------|
| 001 | [プロジェクト初期化](docs/001_プロジェクト初期化.md) | 完了 |
| 002 | [カメラ撮影機能](docs/002_カメラ撮影機能.md) | 完了 |
| 003 | [OCR 処理](docs/003_OCR処理.md) | 完了 |
| 004 | [編集テーブル UI](docs/004_編集テーブルUI.md) | 完了 |
| 005 | [Google OAuth 認証](docs/005_Google_OAuth認証.md) | 完了 |
| 006 | [Google Sheets 出力](docs/006_Google_Sheets出力.md) | 完了 |
| 007 | [全体結合と UI 仕上げ](docs/007_全体結合とUI仕上げ.md) | 完了 |

---

## Devcontainer Setup

The environment is defined in `.devcontainer/`:
- `devcontainer.json` — container configuration, VS Code extensions, mounts, and env vars
- `Dockerfile` — builds from `node:20`, installs dev tools, zsh+Oh-My-Zsh, `git-delta`, `gh` CLI, and Claude Code CLI globally
- `init-firewall.sh` — iptables/ipset で外部通信を許可ドメインのみに制限

### ファイアウォール許可ドメイン

GitHub, `registry.npmjs.org`, `api.anthropic.com`, `sentry.io`, `statsig.anthropic.com`, `statsig.com`, VS Code 関連ドメイン, DNS/SSH/localhost。それ以外は REJECT。追加が必要な場合は `init-firewall.sh` の `for domain in ...` ループに追記してリビルド。

---

## 要件定義書: OCR スプレッドシート出力 Web アプリ

### 概要

スマートフォンのカメラで手書きの数値表を撮影し、OCR で数値を認識した後、ユーザーが確認・修正を行い、Google スプレッドシートに新規シートとして出力する Web アプリケーション。

### ユーザーフロー

```
1. アプリにアクセス
2. Google アカウントでログイン
3. カメラを起動して手書き表を撮影（1回のみ）
4. OCR 処理（ブラウザ上で実行）
5. 認識結果を編集可能なテーブルで表示
6. ユーザーが数値を確認・修正
7. 「スプレッドシートに出力」ボタンを押下
8. 新規 Google スプレッドシートが作成され、URL が表示される
```

### 機能要件

#### F1: カメラ撮影
- スマホブラウザからカメラを起動し、画像を取得する
- `<input type="file" accept="image/*" capture="environment">` でリアカメラを使用
- 撮影は1回のみ（複数撮影・蓄積は対象外）

#### F2: OCR（画像→数値変換）
- **Tesseract.js** をブラウザ上で実行（サーバー不要・無料）
- 手書きの整数を認識対象とする
- 表の構造（行×列）を画像から推定する
- 認識精度が完全でなくても、次の確認画面で修正可能

#### F3: 確認・修正画面
- OCR 結果をスプレッドシート風の編集テーブルで表示する
- 各セルの数値を直接編集できる（input フィールド）
- 1行目はヘッダー行として表示する（編集可能）
- 行・列の追加削除は不要

#### F4: 横計・縦計の自動計算
- **横計**: 各データ行の右端に合計列を追加する
- **縦計**: 各データ列の下端に合計行を追加する
- ヘッダー行（1行目）は計算対象外
- 確認画面上ではリアルタイムに計算結果をプレビュー表示する
- **総合計（右下）は不要**

#### F5: Google OAuth 認証
- ユーザーが Google アカウントでログインする
- Google Sheets API の書き込みスコープを取得する
- NextAuth.js を使用する

#### F6: Google スプレッドシート出力
- 「出力」ボタン押下時に **新規スプレッドシートを作成** する
- スプレッドシートのタイトルは自動命名（例: `OCR データ_2026-04-24_153000`）
- データセルには認識・修正済みの数値を書き込む
- 横計・縦計セルには **SUM 関数** を数式として書き込む（計算済み数値ではない）
- 作成後、スプレッドシートの URL をユーザーに表示する

### 非機能要件

| 項目 | 内容 |
|------|------|
| 対象デバイス | スマートフォンブラウザ（モバイルファースト） |
| 表のサイズ | 約10行×5列（可変） |
| 数値の種類 | 整数のみ（小数・負数は対象外） |
| ホスティング | Vercel |
| スコープ | MVP（最小限の実用機能） |

### 技術スタック

| 技術 | 用途 |
|------|------|
| **Next.js** (App Router) | フレームワーク |
| **TypeScript** | 言語 |
| **Tailwind CSS** | スタイリング |
| **Tesseract.js** | OCR（ブラウザ実行） |
| **NextAuth.js** | Google OAuth 認証 |
| **Google Sheets API** | スプレッドシート作成・書き込み |
| **Vercel** | ホスティング・デプロイ |

### 環境変数（`.env.local`）

```
GOOGLE_CLIENT_ID=        # Google OAuth クライアントID
GOOGLE_CLIENT_SECRET=    # Google OAuth クライアントシークレット
NEXTAUTH_URL=            # アプリの公開URL（例: http://localhost:3000）
NEXTAUTH_SECRET=         # NextAuth セッション暗号化キー
```

### 画面構成

| 画面 | パス | 内容 |
|------|------|------|
| トップ | `/` | ログインボタン、アプリ説明 |
| メイン | `/scan` | カメラ撮影 → OCR → テーブル編集 → 出力（1ページで完結） |

---

## Next.js ベストプラクティス

### App Router

- `app/` ディレクトリを使用する（Pages Router は使わない）
- ページコンポーネントは `app/xxx/page.tsx` に配置する
- レイアウトは `app/layout.tsx` で共通化する
- API ルートは `app/api/xxx/route.ts` に配置し、`GET`/`POST` 等の named export を使う

### Server Components と Client Components

- デフォルトは Server Component。ブラウザ API やイベントハンドラ、`useState`/`useEffect` が必要な場合のみ `"use client"` を付ける
- `"use client"` はできるだけ末端のコンポーネントに限定し、ツリー上位に伝播させない
- Server Component から Client Component に渡す props はシリアライズ可能な値のみ

### データフェッチ

- Server Component 内では `fetch()` や DB 直接アクセスで取得する
- Client Component からのデータ取得は API Route (`app/api/`) 経由にする
- `loading.tsx` や `Suspense` でローディング状態を宣言的に処理する

### API Route

- `app/api/xxx/route.ts` で `NextRequest`/`NextResponse` を使う
- 認証チェックは `getServerSession()` で行う
- エラー時は適切な HTTP ステータスコードを返す

### 環境変数

- サーバーのみで使う値は `NEXT_PUBLIC_` プレフィックスなしで定義する
- クライアントに公開する値のみ `NEXT_PUBLIC_` を付ける
- `.env.local` を `.gitignore` に含める

### パフォーマンス

- 画像は `next/image` で最適化する
- 重い処理（OCR 等）は Web Worker や dynamic import で分離し、メインスレッドをブロックしない
- `next/dynamic` で重いコンポーネントを遅延読み込みする（`ssr: false` を活用）

### プロジェクト構成

```
src/
  app/
    layout.tsx          # ルートレイアウト
    page.tsx            # トップページ
    scan/
      page.tsx          # メイン画面
    api/
      auth/[...nextauth]/
        route.ts        # NextAuth エンドポイント
      sheets/
        route.ts        # Google Sheets 書き込み API
  components/           # 共通コンポーネント
  lib/                  # ユーティリティ関数
  types/                # 型定義
```

### Tailwind CSS

- クラス名のインラインで styled-components 等は使わない
- レスポンシブはモバイルファーストで設計（`sm:`, `md:` で段階的に拡張）
- `tailwind.config.ts` でカスタムテーマを定義する
