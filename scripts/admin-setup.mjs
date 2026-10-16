/* Makes the Netlify environment variables for the /admin/ login.
   Run in the repo root:
     npm run admin:setup                       asks for a password, with 2FA
     npm run admin:setup -- --generate         makes a strong password for you
     npm run admin:setup -- --generate --no-2fa   ...and no 2FA (testing only)
   Prints, or with --generate writes to .admin-credentials.txt (git-ignored,
   never published; delete it once the password is in your password manager):
     ADMIN_PASSWORD_HASH, ADMIN_SESSION_SECRET, and ADMIN_TOTP_SECRET (unless --no-2fa)
   Paste them into Netlify › Site configuration › Environment variables
   (scope: Functions), then redeploy. To turn 2FA on later, run again without
   --no-2fa and add ADMIN_TOTP_SECRET; to turn it off, delete that variable. */
import { randomBytes, randomInt } from "node:crypto";
import { createInterface } from "node:readline";
import { writeFileSync } from "node:fs";
import { hashPassword, base32, totp } from "../netlify/lib/auth.mjs";

const args = process.argv.slice(2);
const generate = args.includes("--generate");
const twoFa = !args.includes("--no-2fa");
process.env.ADMIN_SESSION_SECRET = randomBytes(48).toString("base64url");

function ask(q) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const out = rl.output;
  rl._writeToOutput = (s) => { if (s.includes(q)) out.write(s); else out.write("*"); };
  return new Promise((res) => rl.question(q, (a) => { rl.close(); out.write("\n"); res(a); }));
}
/* 5 groups of 5 from an alphabet without look-alikes: about 128 bits */
function makePassword() {
  const A = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => A[randomInt(A.length)]).join("")).join("-");
}

const pw = generate ? makePassword() : args.find((a) => !a.startsWith("--")) || (await ask("New admin password: "));
if (pw.length < 12) { console.error("Use at least 12 characters."); process.exit(1); }
const lines = [
  "ADMIN_PASSWORD_HASH=" + (await hashPassword(pw)),
  "ADMIN_SESSION_SECRET=" + process.env.ADMIN_SESSION_SECRET,
];
let totpNote = "";
if (twoFa) {
  const secret = base32(randomBytes(20));
  lines.push("ADMIN_TOTP_SECRET=" + secret);
  totpNote = `\nAuthenticator app (time-based, 6 digits), secret: ${secret.match(/.{1,4}/g).join(" ")}\n` +
    `or open on your phone: otpauth://totp/Levelz%20admin?secret=${secret}&issuer=Levelz&digits=6&period=30\n` +
    `Current code (to check your app matches): ${totp(secret, Math.floor(Date.now() / 30000))}\n`;
}

if (generate) {
  const file = ".admin-credentials.txt";
  writeFileSync(file,
    `Levelz HQ (/admin/) login. Made ${new Date().toISOString()}. KEEP PRIVATE.\n` +
    `Put the password in your password manager, paste the variables into Netlify, then delete this file.\n\n` +
    `PASSWORD: ${pw}\n${twoFa ? "" : "2FA: off (testing). Leave ADMIN_TOTP_SECRET out of Netlify.\n"}` +
    `\nNetlify environment variables (scope: Functions):\n${lines.join("\n")}\n${totpNote}`, { mode: 0o600 });
  console.log(`Written to ${file} (not published, git-ignored). ${twoFa ? "" : "2FA is off."}`);
} else {
  console.log("\nPaste these into Netlify (Environment variables, scope: Functions):\n\n" + lines.join("\n") + "\n" + totpNote);
}
