# 005: Google OAuth 認証

## 概要

NextAuth.js を使い、Google アカウントでのログイン機能を実装する。Google Sheets API の書き込みスコープを取得する。

## 対応内容

- [x] NextAuth.js のインストールと設定
- [x] Google OAuth プロバイダーの設定 (`app/api/auth/[...nextauth]/route.ts`)
- [x] Google Sheets API のスコープ (`https://www.googleapis.com/auth/spreadsheets`) を要求
- [x] アクセストークンをセッションに保持する設定（`callbacks` でトークンを渡す）
- [x] ログイン/ログアウト UI コンポーネントの作成
- [x] 未ログイン時はメイン画面にアクセスできないようにする
- [x] トップページ (`/`) にログインボタンを配置

## 仕様詳細

- **認証ライブラリ**: NextAuth.js v5 (Auth.js)
- **プロバイダー**: Google
- **必要なスコープ**: `openid`, `email`, `profile`, `https://www.googleapis.com/auth/spreadsheets`
- アクセストークンの有効期限切れ時はリフレッシュトークンで更新する（`access_type: "offline"`, `prompt: "consent"`）
- セッションにアクセストークンを含め、API Route から利用可能にする

## Google Cloud Console 設定手順

1. Google Cloud Console でプロジェクトを作成
2. OAuth 同意画面を設定（外部ユーザー、テストユーザー追加）
3. OAuth 2.0 クライアント ID を作成（Web アプリケーション）
4. 承認済みリダイレクト URI に `http://localhost:3000/api/auth/callback/google` を追加
5. Google Sheets API を有効化
6. クライアント ID / シークレットを `.env.local` に設定

## 完了条件

- [x] Google アカウントでログイン/ログアウトができる
- [x] セッションにアクセストークンが含まれている
- [x] 未ログイン時はメイン画面にアクセスできない
