==========================================================
  HIROへんしん（HIROmorph）v1.0  設置＆使い方ガイド
  完全無料・Firebaseゼロ・iPhone Safari PWA対応
==========================================================

【入っているファイル】
1. index.html      … アプリ本体（GitHub Pagesにそのままアップ）
2. manifest.json   … iPhoneホーム画面追加用設定
3. worker.js       … AIスーパー変身用 Cloudflare Worker コード
4. README_設置ガイド.txt … このガイド

----------------------------------------------------------
■ STEP 1：今すぐiPhoneで遊ぶ（GitHub Pages 公開手順）
----------------------------------------------------------
1. GitHub（hiroapp0617）で新しいリポジトリを作成
   例：hirohenshin（Public）
2. 「Add file」→「Upload files」で
   index.html と manifest.json の2ファイルをアップロードして Commit
3. リポジトリの「Settings」→「Pages」→ Branch を「main」にして Save
4. 1〜2分後に
   https://hiroapp0617.github.io/hirohenshin/
   を iPhone の Safari で開く
5. Safari下の「共有ボタン（□↑）」→「ホーム画面に追加」でアプリ化完了！

※この時点で「⚡ サクサク変身（オフライン・完全無料・回数無制限）」と
  「📖 へんしんずかん（スマホ内保存）」がすぐ100%遊べます！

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
   ※もし将来モデル名を変えたい場合も、変数 IMAGE_MODEL を足すだけで切替可能。
4. アプリを開き、右上の「⚙️ おとな」→ PIN「0617」で解除
5. 「Cloudflare Worker URL」に
   https://hirohenshin-api.〇〇.workers.dev
   を入れて「設定を保存する」をタップ！

----------------------------------------------------------
■ あんしん設計メモ
----------------------------------------------------------
・Firebaseは一切使用しないため、hirotasuku の容量（現在2.96GB）に影響ゼロ。
・AI変身には「1日上限回数（初期20回）」の連打防止ガードを搭載。
・子どもの顔写真でAI安全フィルターが働いた場合も、
  Worker側が自動で「特徴抽出→アニメ/3Dそっくり変身」に切り替えて救済します。
