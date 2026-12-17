/**
 * Vercel Serverless API for Christmas Wishes (/api/wishes)
 * Uses Upstash Redis / Vercel KV REST API (zero external npm dependencies).
 *
 * Setup on Vercel Dashboard:
 *   Project -> Storage -> Create Database -> Upstash Redis (Free) -> Connect to Project -> Redeploy.
 */

const LIST_KEY = "christmas_wishes_v1";

function getRedisConfig() {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    "";
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    "";
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisCommand(commandArgs) {
  const { url, token } = getRedisConfig();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commandArgs),
  });
  if (!res.ok) {
    throw new Error(`Redis error ${res.status}`);
  }
  return res.json();
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { url, token } = getRedisConfig();
  if (!url || !token) {
    return res.status(200).json({
      ok: false,
      configured: false,
      message: "Vercel Storage (Upstash Redis) chưa được kết nối.",
      wishes: [],
    });
  }

  try {
    if (req.method === "GET") {
      const data = await redisCommand(["LRANGE", LIST_KEY, 0, 199]);
      const rawList = Array.isArray(data.result) ? data.result : [];
      const wishes = rawList
        .map((item) => {
          try {
            return typeof item === "string" ? JSON.parse(item) : item;
          } catch (_) {
            return null;
          }
        })
        .filter(Boolean);
      return res.status(200).json({ ok: true, configured: true, wishes });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const text = String(body.text || "").trim().slice(0, 600);
      if (!text) {
        return res.status(400).json({ ok: false, error: "Empty wish text" });
      }
      const record = {
        id: body.id || `wish_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        text,
        createdAt: body.createdAt || new Date().toISOString(),
        device: String(body.device || "Web").slice(0, 40),
      };
      await redisCommand(["LPUSH", LIST_KEY, JSON.stringify(record)]);
      return res.status(200).json({ ok: true, configured: true, record });
    }

    if (req.method === "DELETE") {
      const targetId = req.query && req.query.id;
      if (!targetId) {
        return res.status(400).json({ ok: false, error: "Missing id" });
      }
      const data = await redisCommand(["LRANGE", LIST_KEY, 0, 199]);
      const rawList = Array.isArray(data.result) ? data.result : [];
      for (const raw of rawList) {
        try {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (parsed && parsed.id === targetId) {
            await redisCommand(["LREM", LIST_KEY, 1, typeof raw === "string" ? raw : JSON.stringify(raw)]);
            break;
          }
        } catch (_) {}
      }
      return res.status(200).json({ ok: true, configured: true });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
