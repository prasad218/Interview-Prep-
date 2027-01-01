import { getToken } from "./authToken.js";

const BASE = `${import.meta.env.VITE_API_URL || ""}/api`;

async function json(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.error || `Request failed (${res.status})`);
    Object.assign(err, body, { status: res.status });
    throw err;
  }
  return res.json();
}

/** Headers for an authenticated request; throws nothing if logged out — the
 * server will just reply 401 and the caller/AuthContext handles that. */
function authHeaders(extra = {}) {
  const token = getToken();
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ------------------------------------------------------------------ Auth

export async function signup({ password }) {
  const res = await fetch(`${BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return json(res);
}

export async function login({ loginCode, password }) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ loginCode, password }),
  });
  return json(res);
}

/** Saves which screen the user is on so it can be restored on their next visit. */
export async function updateLocation({ view, activeId }) {
  const res = await fetch(`${BASE}/auth/location`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ view, activeId }),
  });
  return json(res);
}

export async function fetchMe() {
  const res = await fetch(`${BASE}/auth/me`, { headers: authHeaders() });
  return json(res);
}

/** payload: { resumeText, targetRole, daysToPlacement, dailyHours, targetCompanies } */
export async function saveProfile(payload) {
  const res = await fetch(`${BASE}/auth/profile`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return json(res);
}

// --------------------------------------------------------------- Roadmap

export async function generateRoadmap() {
  // The server starts the work and answers straight away; we then check on it
  // every few seconds. (One long request would be cut off by the host.)
  const start = await fetch(`${BASE}/roadmap/generate`, {
    method: "POST",
    headers: authHeaders(),
  });
  await json(start);

  const deadline = Date.now() + 6 * 60 * 1000;
  let networkFailures = 0;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 3000));
    let st;
    try {
      st = await json(await fetch(`${BASE}/roadmap/status`, { headers: authHeaders() }));
      networkFailures = 0;
    } catch (err) {
      // A dropped connection or a brief server restart: keep trying a few times.
      if (err.status) throw err; // a real server answer (e.g. 401)
      if (++networkFailures >= 5) {
        throw new Error("Lost connection to the server. Please check your internet and try again.");
      }
      continue;
    }
    if (st.status === "done") return json(await fetch(`${BASE}/roadmap`, { headers: authHeaders() }));
    if (st.status === "error") throw new Error(st.error || "Failed to generate the roadmap.");
    if (st.status === "none") {
      throw new Error("The server restarted while building your roadmap. Please try again.");
    }
  }
  throw new Error("The roadmap is taking too long. Please try again.");
}

export async function fetchRoadmap() {
  const res = await fetch(`${BASE}/roadmap`, { headers: authHeaders() });
  return json(res);
}

export async function setRoadmapProgress(rangeLabel, completed) {
  const res = await fetch(`${BASE}/roadmap/progress`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ rangeLabel, completed }),
  });
  return json(res);
}

// ------------------------------------------------------------------ Test

/** mode: "role" | "company"; company required when mode === "company" */
export async function startTest({ mode, company }) {
  const res = await fetch(`${BASE}/test/start`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ mode, company }),
  });
  return json(res);
}

/** answers: { [questionId]: optionId } */
export async function submitTest(testId, answers) {
  const res = await fetch(`${BASE}/test/submit`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ testId, answers }),
  });
  return json(res);
}

export async function fetchTestResults() {
  const res = await fetch(`${BASE}/test/results`, { headers: authHeaders() });
  return json(res);
}

export async function fetchModels() {
  const res = await fetch(`${BASE}/models`);
  return json(res);
}

export async function fetchConversations() {
  const res = await fetch(`${BASE}/conversations`, { headers: authHeaders() });
  return json(res);
}

export async function fetchConversation(id) {
  const res = await fetch(`${BASE}/conversations/${id}`, { headers: authHeaders() });
  return json(res);
}

export async function createConversation(model) {
  const res = await fetch(`${BASE}/conversations`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ model }),
  });
  return json(res);
}

export async function renameConversation(id, title) {
  const res = await fetch(`${BASE}/conversations/${id}`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ title }),
  });
  return json(res);
}

export async function deleteConversation(id) {
  const res = await fetch(`${BASE}/conversations/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
}

/** Drops `messageId` and everything after it — used when editing a message. */
export async function truncateConversation(id, messageId) {
  const res = await fetch(`${BASE}/conversations/${id}/truncate`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ messageId }),
  });
  return json(res);
}

/** Uploads a resume file (PDF/DOCX/TXT) and returns its extracted text. */
export async function extractResume(file) {
  const form = new FormData();
  form.append("resume", file);
  const res = await fetch(`${BASE}/interview/extract`, {
    method: "POST",
    body: form,
  });
  return json(res);
}

/**
 * Generates a resume-tailored interview question set (with model answers).
 * payload: { resumeText, role, experience, numQuestions, focusAreas, model }
 */
export async function generateInterviewQuestions(payload) {
  const res = await fetch(`${BASE}/interview/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return json(res);
}

/**
 * Starts a live, resume-based mock interview session on the server and
 * returns the first question.
 * payload: { resumeText, role, experience, numQuestions, focusAreas, model }
 */
export async function startLiveInterview(payload) {
  const res = await fetch(`${BASE}/live-interview/start`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return json(res);
}

/** Redeems a payment code (from the founder's email) + the candidate's name for extra live-interview credits. */
export async function redeemCode({ code, name }) {
  const res = await fetch(`${BASE}/redeem`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ code, name }),
  });
  return json(res);
}

// ----------------------------------------------------------------- Admin
//
// Separate from the candidate auth above — the admin dashboard isn't a
// user account, it's gated by a single shared secret (ADMIN_SECRET on the
// server). The client holds onto that secret (see api/adminAuth.js) and
// sends it as the x-admin-secret header on every admin call below.

function adminHeaders(secret, extra = {}) {
  return { ...extra, "x-admin-secret": secret };
}

/** Verifies an admin secret is correct before switching into the dashboard. */
export async function adminLogin(secret) {
  const res = await fetch(`${BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret }),
  });
  return json(res);
}

/** Every redemption code ever generated, newest first, with who redeemed each one (if anyone). */
export async function fetchRedemptions(secret) {
  const res = await fetch(`${BASE}/admin/redemptions`, {
    headers: adminHeaders(secret),
  });
  return json(res);
}

/** Generates a fresh one-time code after you've verified a candidate's payment. */
export async function adminGenerateCode(secret) {
  const res = await fetch(`${BASE}/admin/generate-code`, {
    method: "POST",
    headers: adminHeaders(secret),
  });
  return json(res);
}

/** Submits an answer to the current live-interview question; returns feedback + next question (or the final report). */
export async function submitLiveInterviewAnswer(sessionId, answer) {
  const res = await fetch(`${BASE}/live-interview/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, answer }),
  });
  return json(res);
}

/** Ends a live interview early (or re-fetches the final report) and returns the wrap-up report. */
export async function endLiveInterview(sessionId) {
  const res = await fetch(`${BASE}/live-interview/end`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  return json(res);
}

/**
 * Sends a message and streams the assistant's reply.
 * Parses the server's text/event-stream response manually (fetch + reader)
 * since EventSource doesn't support POST bodies.
 *
 * callbacks: { onToken(text), onDone(message), onError(message) }
 */
export async function sendMessageStream({ conversationId, content, model }, callbacks) {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ conversationId, content, model }),
  });

  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const chunk of events) {
      const lines = chunk.split("\n");
      let event = "message";
      let data = "";
      for (const line of lines) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        if (line.startsWith("data:")) data += line.slice(5).trim();
      }
      if (!data) continue;

      let parsed;
      try {
        parsed = JSON.parse(data);
      } catch {
        continue;
      }

      if (event === "token") callbacks.onToken?.(parsed.text);
      if (event === "done") callbacks.onDone?.(parsed.message);
      if (event === "error") callbacks.onError?.(parsed.message);
    }
  }
} 
// --------------------------------------------------------------- Skill gap

export async function checkSkillGap(payload) {
  const res = await fetch(`${BASE}/skill-gap`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return json(res);
}

// --------------------------------------------------------------- Visit stats

export function trackVisit(payload) {
  fetch(`${BASE}/stats/visit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {}); // counting must never disturb the visitor
}

export async function adminStats(secret) {
  const res = await fetch(`${BASE}/stats`, { headers: adminHeaders(secret) });
  return json(res);
}
