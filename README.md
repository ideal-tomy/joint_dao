# 医療機器の共同開発 DAO デモ

操作パネル改良案件（PANEL-01）の参加者・管理・左右分割体験デモです。

## 起動

```bash
npm install
npm run dev
```

| URL | 内容 |
|-----|------|
| http://127.0.0.1:4186/ | 体験（左が参加者のスマホ、右が管理） |
| http://127.0.0.1:4186/participant | 検査用の参加者画面 |
| http://127.0.0.1:4186/admin | 検査用の管理画面（`?sample` で旧画面見本） |

## ビルド・デプロイ

```bash
npm run build
npm run preview
```

Vercel では `vercel.json` のマルチページ rewrite を使用します。

## 検証

別ターミナルで `npm run dev` または `npm run preview` を起動したうえで:

```bash
npm run verify
npm run verify:deploy
```

従来の単体 HTTP サーバーは `npm run start:legacy`（`server.mjs`）でも利用できます。