/* Kumo game scores, shared by every player.
   GET  /api/scores               -> { allTime: {score,name,at}, board: [{h,s,d,t}] }
   POST /api/scores {score, name, stage}
        - updates the all-time record if beaten
        - with a name, keeps that player's best run in the top ten
   Stored in Netlify Blobs (no database to manage).
   The game runs in the browser, so a determined person could post a fake
   score: scores are capped at MAX_SCORE and names are cleaned. Rude names
   (src/js/profanity.js, shared with the game) never reach the board. To reset,
   delete the "scores" key in Netlify › Blobs › kumo-game. */
import { getStore } from "@netlify/blobs";
import { isRude } from "../../src/js/profanity.js";

const MAX_SCORE = 500;
const STAGES = ["BAMBOO FOREST", "OPEN SKY", "STRATOSPHERE", "LOW ORBIT", "PAST THE MOON", "TOWARDS MARS", "THE UNIVERSE", "GOD WORLD"];
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export default async (req) => {
  const store = getStore("kumo-game");
  const data = (await store.get("scores", { type: "json" })) || { allTime: { score: 0, name: "", at: null }, board: [] };

  /* Also hides any rude name stored before the filter existed. */
  data.board = data.board.filter((r) => !isRude(r.h));
  if (isRude(data.allTime.name)) data.allTime.name = "";

  if (req.method === "GET") return json(data);
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Bad request" }, 400);
  }
  const score = Number(body && body.score);
  if (!Number.isInteger(score) || score < 1 || score > MAX_SCORE) return json({ error: "Bad score" }, 400);
  let name = String((body && body.name) || "").toUpperCase().replace(/[^A-Z0-9 _-]/g, "").trim().slice(0, 12);
  /* A rude name still counts towards the all-time record, but with no name. */
  if (isRude(name)) name = "";
  const stage = STAGES.includes(body && body.stage) ? body.stage : "";
  const now = new Date().toISOString();
  let changed = false;

  if (score > data.allTime.score || (score === data.allTime.score && !data.allTime.name && name)) {
    data.allTime = { score, name, at: now };
    changed = true;
  }

  if (name) {
    const mine = data.board.findIndex((r) => r.h === name);
    if (mine === -1 || data.board[mine].s < score) {
      if (mine > -1) data.board.splice(mine, 1);
      data.board.push({ h: name, s: score, d: now.slice(0, 10), t: stage });
      data.board.sort((a, b) => b.s - a.s || (a.d < b.d ? -1 : 1));
      data.board = data.board.slice(0, 10);
      changed = true;
    }
  }

  if (changed) await store.setJSON("scores", data);
  return json(data);
};

export const config = { path: "/api/scores" };
