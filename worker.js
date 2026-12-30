/**
 * HIROへんしん (HIROmorph) Cloudflare Worker
 * 完全無料枠（Cloudflare Workers Free + Gemini API Free Tier）専用プロキシ
 *
 * 【環境変数（Cloudflare ダッシュボード -> Settings -> Variables and Secrets）】
 * - GEMINI_API_KEY (Secret): Google AI Studio の無料枠 API キー
 * - IMAGE_MODEL (任意): 画像生成モデル名（未設定時は候補リストを自動試行）
 * - TEXT_MODEL  (任意): 特徴抽出フォールバック用モデル名（既定: gemini-2.5-flash）
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== 'POST') {
      return jsonRes({ error: 'POST only' }, 405);
    }

    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return jsonRes({ error: 'Workerに GEMINI_API_KEY が未設定です' }, 500);
    }

    try {
      const body = await request.json();
      const { imageBase64, mimeType = 'image/jpeg', prompt, gender = 'auto', themeTitle = '' } = body;
      if (!imageBase64 || !prompt) {
        return jsonRes({ error: 'imageBase64 と prompt が必要です' }, 400);
      }

      const imageModels = env.IMAGE_MODEL
        ? [env.IMAGE_MODEL]
        : ['gemini-2.0-flash-exp-image-generation', 'gemini-2.5-flash-image-preview'];
      const textModel = env.TEXT_MODEL || 'gemini-2.5-flash';

      // === 第1段：写真直接読み込みによる本格リアル／キャラ変身 ===
      const directPrompt = [
        prompt,
        gender === 'auto'
          ? 'Carefully preserve the person\'s apparent gender (male -> grandfather/man, female -> grandmother/woman) and likeness.'
          : `Target gender style: ${gender === 'girl' ? 'female' : 'male'}.`,
        'Output one high-quality vertical portrait image (3:4 aspect ratio), family-friendly, no text or watermarks.'
      ].join(' ');

      for (const model of imageModels) {
        const res = await callGeminiImage(apiKey, model, [
          { text: directPrompt },
          { inlineData: { mimeType, data: imageBase64 } }
        ]);
        if (res.imageBase64) {
          return jsonRes({
            imageBase64: res.imageBase64,
            mimeType: res.mimeType,
            mode: 'direct',
            model
          });
        }
      }

      // === 第2段（あんしんフォールバック）：特徴テキスト抽出 → そっくりアニメ／3D生成 ===
      // 子どもの実写顔写真などで直接編集が安全フィルターに弾かれた場合でも自動で救済
      const traitPrompt =
        'Describe ONLY non-identifying artistic character traits from this photo in 2 short English sentences: apparent gender (boy/girl/man/woman), hairstyle & hair color, facial expression, glasses if any, and clothing colors.';
      const traits = await callGeminiText(apiKey, textModel, [
        { text: traitPrompt },
        { inlineData: { mimeType, data: imageBase64 } }
      ]);

      const safeGenPrompt = `Create a vibrant, joyful 3D animated movie style character illustration (no photorealistic face). Character traits: ${traits || 'cheerful person with bright smile'}. Transformation concept (${themeTitle}): ${prompt}. Family-friendly, vertical 3:4 portrait, no text.`;

      for (const model of imageModels) {
        const res = await callGeminiImage(apiKey, model, [{ text: safeGenPrompt }]);
        if (res.imageBase64) {
          return jsonRes({
            imageBase64: res.imageBase64,
            mimeType: res.mimeType,
            mode: 'safe-fallback',
            model
          });
        }
      }

      return jsonRes({ error: '現在AI無料枠が混み合っているか、この写真では生成できませんでした' }, 502);
    } catch (err) {
      return jsonRes({ error: err.message || 'Internal Error' }, 500);
    }
  }
};

async function callGeminiImage(apiKey, model, parts) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
    })
  });
  const data = await resp.json();
  const resParts = data?.candidates?.[0]?.content?.parts || [];
  const img = resParts.find(p => p.inlineData && p.inlineData.data);
  if (img) {
    return { imageBase64: img.inlineData.data, mimeType: img.inlineData.mimeType || 'image/png' };
  }
  return { imageBase64: null, rawError: data?.error?.message || 'no image' };
}

async function callGeminiText(apiKey, model, parts) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }] })
  });
  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join(' ').trim() || '';
}

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' }
  });
}
