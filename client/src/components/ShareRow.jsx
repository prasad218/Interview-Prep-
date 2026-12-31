import { useState } from "react";

const URL_FOR = (source) => `https://levelupin.com/?utm_source=${source}`;
const TEXT = "I'm preparing for interviews on LevelUp. Try it:";
const enc = encodeURIComponent;

const open = (href) => window.open(href, "_blank", "noopener");

export default function ShareRow() {
  const [note, setNote] = useState("");

  // Instagram has no share link for websites, so copy the text for pasting.
  const instagram = async () => {
    try {
      await navigator.clipboard.writeText(`${TEXT} ${URL_FOR("instagram")}`);
      setNote("Link copied. Paste it in your Instagram story or message.");
    } catch {
      setNote(`Copy this link into Instagram: ${URL_FOR("instagram")}`);
    }
    open("https://www.instagram.com/");
  };

  const items = [
    ["WhatsApp", () => open(`https://wa.me/?text=${enc(`${TEXT} ${URL_FOR("whatsapp")}`)}`)],
    ["LinkedIn", () => open(`https://www.linkedin.com/sharing/share-offsite/?url=${enc(URL_FOR("linkedin"))}`)],
    ["Instagram", instagram],
    ["X (Twitter)", () => open(`https://twitter.com/intent/tweet?text=${enc(TEXT)}&url=${enc(URL_FOR("twitter"))}`)],
  ];

  return (
    <div className="w-full text-center">
      <p className="text-xs text-ink-500 mb-2">Share LevelUp with your friends</p>
      <div className="flex flex-wrap justify-center gap-2">
        {items.map(([label, run]) => (
          <button key={label} type="button" onClick={run}
            className="rounded-lg border border-base-600 bg-base-800/60 px-3 py-1.5 text-xs text-ink-100 hover:border-accent/40 hover:bg-base-800">
            {label}
          </button>
        ))}
      </div>
      {note && <p className="mt-2 text-xs text-accent-soft">{note}</p>}
    </div>
  );
}
