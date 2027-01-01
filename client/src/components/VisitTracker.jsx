import { useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import * as api from "../api/client.js";

function visitorId() {
  try {
    let id = localStorage.getItem("visitor-id");
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("visitor-id", id);
    }
    return id;
  } catch {
    return null;
  }
}

// utm_source from a shared link wins; otherwise the site the visitor came from.
function findSource() {
  const tag = new URLSearchParams(window.location.search).get("utm_source");
  if (tag) return tag.toLowerCase();
  const ref = document.referrer;
  if (!ref) return "direct";
  const host = new URL(ref).hostname;
  if (host.includes("levelupin")) return "direct";
  const known = [["google", "google"], ["whatsapp", "whatsapp"], ["linkedin", "linkedin"], ["lnkd", "linkedin"],
    ["instagram", "instagram"], ["t.co", "twitter"], ["youtube", "youtube"], ["medium", "medium"]];
  return known.find(([k]) => (k === "t.co" ? host === k : host.includes(k)))?.[1] || "other";
}
const SOURCE = findSource();

export default function VisitTracker() {
  const { user } = useAuth();
  const signedIn = Boolean(user);
  useEffect(() => {
    const visitor = visitorId();
    if (visitor) api.trackVisit({ visitor, source: SOURCE, signedIn });
  }, [signedIn]);
  return null;
}
