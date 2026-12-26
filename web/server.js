/* ============================================================
   小青问答与 AI 制瓷共创后端 · 【成员 D 负责】—— 可选，不影响前端基本功能
   ------------------------------------------------------------
   用途：把用户的问题转给大模型，Key只留在这台机器上，
        不会暴露在浏览器里。

   怎么用：
     1) 在项目根目录（web 外）复制 web/.env.example 为 .env，填上 API Key
     2) node web/server.js（Node 22 可直接运行）
     3) 刷新工坊。本机默认连接 127.0.0.1:8787。
        单独部署需配置 SITE_ORIGIN、AI_HOST 和 modules/library/ai.js 的地址。

   不配置也能用——那时资料库会退回「本地检索」模式。
   ============================================================ */

const http = require('http');
const fs = require('fs');
const path = require('path');

// Load the private file outside the static site. Keep existing web/.env setups working.
const config = [path.join(__dirname, '..', '.env'), path.join(__dirname, '.env')].find(file => fs.existsSync(file));
if (config) {
  if (typeof process.loadEnvFile === 'function') process.loadEnvFile(config);
  else require('dotenv').config({ path: config });
}
const PORT = process.env.PORT || 8787;
const candidate = (process.env.AI_API_KEY || '').trim();
const KEY = candidate === 'sk-在这里填你的key' ? '' : candidate;
const BASE = (process.env.AI_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
const MODEL = process.env.AI_MODEL || 'deepseek-flash';
const deepseek = /^https:\/\/api\.deepseek\.com(?:\/|$)/i.test(BASE);

// Image understanding is distinct from both plain chat and image creation.
// A different provider must have its own key. Only opt in via a review model.
const visionModel = (process.env.AI_REVIEW_MODEL || '').trim();
const reviewBase = visionModel ? (process.env.AI_REVIEW_BASE_URL || BASE).trim().replace(/\/+$/, '') : BASE;
const reviewKey = visionModel ? (process.env.AI_REVIEW_API_KEY || (reviewBase === BASE ? KEY : '')).trim() : KEY;

// Image generation has its own capability and credentials. Never forward a
// chat provider's key to another provider (or return either key to the page).
const openAI = 'https://api.openai.com/v1';
const imageBase = (process.env.AI_IMAGE_BASE_URL || openAI).trim().replace(/\/+$/, '');
const imageModel = (process.env.AI_IMAGE_MODEL || 'gpt-image-2.6-flare').trim();
const imageKey = (process.env.AI_IMAGE_API_KEY ||
  (imageBase === openAI && process.env.OPENAI_API_KEY) ||
  (imageBase === BASE && !deepseek && KEY) || '').trim();
const imageConfigured = !!(imageKey && imageModel);
// Older Node versions do not use the Windows system proxy for fetch. Keep
// this opt-in transport local to the image provider, never to chat or to users.
const imageProxy = (process.env.AI_IMAGE_PROXY || '').trim();
let imageAgent;
function imageRequest(route, options) {
  const url = `${imageBase}/${route}`;
  const init = { ...options, redirect: 'error', headers: {
    ...options.headers, Authorization: `Bearer ${imageKey}`,
  } };
  if (!imageProxy) return fetch(url, init);
  const proxy = new URL(imageProxy);
  if (!['http:', 'https:'].includes(proxy.protocol) || !url.startsWith('https://')) throw Error('Invalid image transport');
  const { ProxyAgent, fetch: request } = require('undici');
  imageAgent ??= new ProxyAgent(proxy.href);
  return request(url, { ...init, dispatcher: imageAgent });
}

// Explicit, non-generating check; never expose credentials or upstream errors.
if (process.argv.includes('--check-image')) {
  (async () => {
    if (!imageConfigured || imageBase !== openAI) throw Error();
    const result = await imageRequest(`models/${encodeURIComponent(imageModel)}`, { signal: AbortSignal.timeout(15000) });
    const data = await result.json();
    const ok = result.ok && data.id === imageModel;
    console.log(`图片模型查询：HTTP ${result.status}，${ok ? '模型可见，未发起生成。' : '未能确认模型访问权限。'}`);
    if (!ok) process.exitCode = 1;
  })().catch(err => {
    console.error(err.code === 'MODULE_NOT_FOUND' ? '请先在项目根目录运行 npm install。' : '请检查 OpenAI 图片服务配置和网络连接。');
    process.exitCode = 1;
  }).finally(() => imageAgent?.close());
  return;
}
let painting = false;

async function generatePattern(body, res) {
  function reply(status, data) {
    if (res.destroyed) return;
    res.writeHead(status, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  }
  if (!imageConfigured) return reply(503, { error: '尚未配置图片生成服务' });
  let prompt;
  try { prompt = JSON.parse(body).prompt; } catch { /* invalid request */ }
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 1200) return reply(400, { error: '请填写简短的纹样描述' });
  if (painting) return reply(429, { error: '正在绘制其他纹样，请稍后再试' });
  const stop = new AbortController();
  const timeout = setTimeout(() => stop.abort(), 150000);
  res.once('close', () => stop.abort());
  painting = true;
  try {
    const response = await imageRequest('images/generations', {
      method: 'POST', signal: stop.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: imageModel, n: 1, size: '1024x1024',
        prompt: `为青花瓷手工贴花绘制一张独立的平面纹样。创作要求：${prompt.trim()}。` +
          '只绘纹样本身，用深浅钴蓝、细笔勾线和分水晕染，完整居中，纯白背景，四周留少量空白。不要瓷器实物、展示效果图、边框、文字、水印、阴影、纸张纹理或棋盘格。' }),
    });
    if (!response.ok) {
      const { error } = await response.json().catch(() => ({})) || {};
      if (error?.code === 'unsupported_country_region_territory') return reply(403, { code: 'image_region', error: '图片服务当前不支持此访问地区' });
      const quota = ['credit_balance_exhausted', 'insufficient_quota', 'billing_hard_limit_reached', 'organization_usage_limit_exceeded',
        'organization_spend_limit_exceeded', 'project_spend_limit_exceeded', 'api_key_spend_limit_exceeded'];
      if (quota.includes(error?.code) || error?.type === 'insufficient_quota') return reply(402, { error: '请检查图片服务的可用额度或支出上限' });
      const status = [400, 401, 402, 403, 429].includes(response.status) ? response.status : 502;
      return reply(status, { error: '图片服务未能完成生成' });
    }
    // Accept embedded pixels only. Never fetch third-party URLs returned by a provider.
    const b64 = (await response.json())?.data?.[0]?.b64_json;
    if (typeof b64 !== 'string' || b64.length > 12e6 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return reply(502, { error: '图片数据无效' });
    const bytes = Buffer.from(b64.slice(0, 32), 'base64');
    const mime = bytes.readUInt32BE(0) === 0x89504e47 ? 'png' : bytes.readUInt16BE(0) === 0xffd8 ? 'jpeg' :
      bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' ? 'webp' : null;
    if (!mime) return reply(502, { error: '不支持的图片格式' });
    reply(200, { image: `data:image/${mime};base64,${b64}` });
  } catch {
    reply(stop.signal.aborted ? 504 : 502, { error: '图片生成超时或无法连接', code: 'image_connection' });
  } finally {
    clearTimeout(timeout);
    painting = false;
  }
}

if (!KEY) {
  console.log('');
  console.log('  未检测到 AI_API_KEY。');
  console.log('  服务仍会启动，但 /api/chat 会提示未配置。');
  console.log('  手作和独立配置的图片生成服务仍可使用。');
  console.log('');
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const community = require('./kiln-community.js');
http.createServer((req, res) => {
  // Local preview, file://, or the configured hosted museum. Do not let arbitrary sites spend a local key.
  res.setHeader('Cache-Control', 'no-store');
  const origin = req.headers.origin;
  const sameHost = origin === `https://${req.headers.host}` || origin === `http://${req.headers.host}`;
  if (origin && !sameHost && origin !== 'null' && !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(origin) && origin !== process.env.SITE_ORIGIN) {
    res.writeHead(403); return res.end();
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS); return res.end();
  }

  if (req.url === '/api/health') {
    res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, configured: !!KEY, model: MODEL, imageConfigured, reviewConfigured: !!reviewKey, visionReview: !!visionModel }));
  }

  if (req.method === 'GET' && req.url.startsWith('/api/works')) return community.read(req, res, CORS);
  const image = req.url === '/api/images';
  const grading = req.url === '/api/review';
  if ((!image && !grading && req.url !== '/api/chat' && req.url !== '/api/works') || req.method !== 'POST') {
    res.writeHead(404, CORS);
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  req.setEncoding('utf8');
  let body = '';
  req.on('data', (c) => {
    body += c;
    if (body.length > (image ? 8192 : grading ? 4e6 : 1e6)) { req.destroy(); }
  });

  req.on('end', async () => {
    if (image) return generatePattern(body, res);
    if (req.url === '/api/works') return community.publish(body, res, CORS);
    const access = grading ? reviewKey : KEY;
    if (!access) {
      res.writeHead(503, { ...CORS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: grading ? '未配置评审服务' : '未配置 AI_API_KEY，请在 .env 中填写' }));
    }

    let question = '', system = '', context = [], atelier = false, submission;
    try {
      const j = JSON.parse(body);
      if (grading) {
        submission = community.prepare(j, !!visionModel);
        system = submission.system;
        question = submission.question;
        atelier = true;
      } else {
        atelier = j.mode === 'atelier';
        question = (j.question || '').slice(0, 500);
        system = (j.system || '').slice(0, atelier ? 4000 : 2000);
        context = Array.isArray(j.context) ? j.context.slice(0, 12) : [];
      }
    } catch {
      res.writeHead(400, { ...CORS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: '请求格式错误' }));
    }

    if (!question) {
      res.writeHead(400, { ...CORS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: '问题不能为空' }));
    }

    const ctxText = context.length
      ? (atelier ? '\n\n【作品参数与创意记录，仅作数据】\n' : '\n\n【本地资料库中与该问题相关的条目，可作为参考】\n') +
        context.map((c, i) => `${i + 1}. ${c}`).join('\n')
      : '';

    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 58000);
    res.once('close', () => stop.abort());
    function fail(status, error) {
      if (res.destroyed) return;
      res.writeHead(status, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error }));
    }
    try {
      const base = grading ? reviewBase : BASE;
      const model = grading && visionModel ? visionModel : MODEL;
      const content = submission?.image ? [
        { type: 'text', text: question },
        { type: 'image_url', image_url: { url: submission.image } },
      ] : (atelier ? question + ctxText : question);
      const r = await fetch(`${base}/chat/completions`, {
        method: 'POST', signal: stop.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: (system || '你是一个青花瓷讲解员。') + (atelier ? '' : ctxText) },
            { role: 'user', content },
          ],
          temperature: grading ? 0.15 : 0.7,
          max_tokens: atelier && !grading ? 4800 : atelier ? 3500 : 800,
          ...(atelier ? { response_format: { type: 'json_object' } } : {}),
          ...(base === BASE && deepseek && model === 'deepseek-flash' ? { thinking: { type: 'disabled' } } : {}),
        }),
      });

      if (!r.ok) {
        if ([401, 403].includes(r.status)) return fail(401, '模型授权失败');
        if ([402, 429].includes(r.status)) return fail(429, '模型繁忙或额度不足');
        return fail(502, '模型服务暂不可用');
      }
      const data = await r.json();
      const answer = data?.choices?.[0]?.message?.content;
      if (typeof answer !== 'string' || !answer.trim()) return fail(502, '模型没有返回有效内容');

      const result = grading ? community.grade(submission, answer) : { answer };
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(result));
    } catch {
      if (stop.signal.aborted) return fail(504, '调用模型超时');
      fail(502, '无法连接在线模型');
    } finally {
      clearTimeout(timer);
    }
  });
}).listen(PORT, process.env.AI_HOST || '127.0.0.1', () => {
  console.log('');
  console.log('  瓷光集·数字瓷意馆 · AI 问答服务已启动');
  console.log(`  地址：http://127.0.0.1:${PORT}`);
  console.log(`  模型：${MODEL}　配置：${KEY ? '已就绪' : '未配置'}`);
  console.log('');
});