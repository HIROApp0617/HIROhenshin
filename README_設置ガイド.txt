==========================================================
  HIROへんしん（HIROmorph）v1.1  設置＆使い方ガイド
  完全無料・Firebaseゼロ・iPhone Safari PWA＋HIROアイコン完備
==========================================================

【入っているファイル（計7点）】
1. index.html            … アプリ本体（apple-touch-icon対応済）
2. manifest.json         … PWA設定（icons登録済）
3. icon.png              … HIROシリーズ統一アイコン（512×512）
4. icon-512.png          … PWA高解像度アイコン（512×512）
5. icon-192.png          … PWA標準アイコン（192×192）
6. apple-touch-icon.png  … iPhoneホーム画面用アイコン（180×180）
7. worker.js             … AIスーパー変身用 Cloudflare Worker コード
8. README_設置ガイド.txt … このガイド

----------------------------------------------------------
■ STEP 1：今すぐiPhoneで遊ぶ（GitHub Pages 公開手順）
----------------------------------------------------------
1. GitHub（hiroapp0617）で新しいリポジトリを作成
   例：hirohenshin（Public）
2. 「Add file」→「Upload files」で、以下の6ファイルをまとめてアップロードして Commit
   ・index.html
   ・manifest.json
   ・icon.png
   ・icon-512.png
   ・icon-192.png
   ・apple-touch-icon.png
3. リポジトリの「Settings」→「Pages」→ Branch を「main」にして Save
4. 1〜2分後に
   https://hiroapp0617.github.io/hirohenshin/
   を iPhone の Safari で開く
5. Safari下の「共有ボタン（□↑）」→「ホーム画面に追加」
   → ネイビー×ゴールド×HエンブレムのHIROシリーズ統一アイコンで追加されます！

※すでにv1.0を追加済みの場合：
  一度ホーム画面のアイコンを削除し、Safariでページを再読み込みしてから
  もう一度「ホーム画面に追加」すると新アイコンが確実に反映されます。

----------------------------------------------------------
■ STEP 2：AIスーパー変身（リアルにおじいちゃん・赤ちゃん・戦闘機）を繋ぐ
----------------------------------------------------------
※完全無料枠（Cloudflare Workers Free ＋ Google AI Studio Free Tier）で動作します。
  クレカ登録不要・Firebaseは一切使いません。

1. Cloudflare ダッシュボード →「Workers & Pages」→「Create Worker」
   名前例：hirohenshin-api
2. 「Edit code」を開き、同梱の worker.js の中身を全貼り付けして「Deploy」
3. 同Workerの「Settings」→「Variables and Secrets」で追加：
   ・名前：GEMINI_API_KEY
   ・値　：Google AI Studio の無料枠APIキー（Type: Secret）
4. アプリを開き、右上の「⚙️ おとな」→ PIN「0617」で解除
5. 「Cloudflare Worker URL」に
   https://hirohenshin-api.〇〇.workers.dev
   を入れて「設定を保存する」をタップ！
