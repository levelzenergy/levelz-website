/* Hourly: rebuild today's analytics summary (and any recent day missing one).
   See netlify/lib/rollup.mjs. */
import { rollup } from "../lib/rollup.mjs";

export default async () => {
  const done = await rollup();
  return new Response(JSON.stringify({ done }), { headers: { "Content-Type": "application/json" } });
};

export const config = { schedule: "@hourly" };
