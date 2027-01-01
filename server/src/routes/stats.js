import { Router } from "express";
import pg from "pg";

const router = Router();
const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 2 })
  : null;

const SOURCES = ["google", "whatsapp", "linkedin", "instagram", "twitter", "youtube", "medium", "direct", "other"];
const TODAY = "(now() at time zone 'Asia/Kolkata')::date";

// One row per browser per day. No names, emails or IP addresses.
let ready = null;
const init = () =>
  (ready ||= pool
    .query("CREATE TABLE IF NOT EXISTS visits (day date, visitor text, source text, signed_in boolean, PRIMARY KEY (day, visitor))")
    .catch((err) => { ready = null; throw err; }));

router.post("/visit", async (req, res) => {
  const { visitor, source, signedIn } = req.body || {};
  if (!pool || !/^[a-z0-9-]{8,40}$/.test(visitor || "")) return res.status(204).end();
  try {
    await init();
    await pool.query(
      `INSERT INTO visits VALUES (${TODAY}, $1, $2, $3)
       ON CONFLICT (day, visitor) DO UPDATE SET signed_in = visits.signed_in OR excluded.signed_in`,
      [visitor, SOURCES.includes(source) ? source : "other", signedIn === true]
    );
  } catch (err) {
    console.error("Visit not counted:", err.message);
  }
  res.status(204).end();
});

router.get("/", async (req, res) => {
  const secret = process.env.ADMIN_SECRET;
  if (!secret || req.headers["x-admin-secret"] !== secret) {
    return res.status(401).json({ error: "Invalid admin secret." });
  }
  if (!pool) return res.status(503).json({ error: "Stats need DATABASE_URL." });
  try {
    await init();
    const q = async (sql) => (await pool.query(sql)).rows;
    const [[accounts], [visits], sources, days] = await Promise.all([
      q("SELECT count(*)::int AS total FROM users"),
      q(`SELECT count(*) FILTER (WHERE day = ${TODAY})::int AS today,
                count(*) FILTER (WHERE day = ${TODAY} AND signed_in)::int AS "signedInToday",
                count(DISTINCT visitor) FILTER (WHERE day > ${TODAY} - 7)::int AS week
         FROM visits`),
      q(`SELECT source, count(DISTINCT visitor)::int AS n FROM visits WHERE day > ${TODAY} - 30 GROUP BY source ORDER BY n DESC`),
      q(`SELECT to_char(day, 'DD Mon') AS day, count(*)::int AS n FROM visits WHERE day > ${TODAY} - 7 GROUP BY visits.day ORDER BY visits.day DESC`),
    ]);
    res.json({ accounts: accounts.total, ...visits, sources, days });
  } catch (err) {
    console.error("Stats failed:", err.message);
    res.status(500).json({ error: "Could not load stats." });
  }
});

export default router;
