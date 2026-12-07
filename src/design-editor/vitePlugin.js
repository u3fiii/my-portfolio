import { createHash, randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { validRules } from "./rules.js";

const endpoint = "/__portfolio-design";
const settings = fileURLToPath(new URL("./overrides.json", import.meta.url));
const maxBytes = 192 * 1024;
const revisionOf = (text) => createHash("sha256").update(text).digest("hex");

const send = (res, status, data) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
};

function sameLocalPreview(req) {
  const { headers, socket } = req;
  const isLoopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(socket.remoteAddress);
  const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(headers.host ?? "");
  return isLoopback && localHost && headers["x-portfolio-design"] === "1" &&
    (!headers.origin || headers.origin === `http://${headers.host}` || headers.origin === `https://${headers.host}`);
}

async function bodyOf(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size > maxBytes) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}

export default function portfolioDesignEditor() {
  let writes = Promise.resolve();
  return {
    name: "local-portfolio-design-editor",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(endpoint, async (req, res) => {
        if (!sameLocalPreview(req)) return send(res, 403, { error: "Open the editor from the local preview." });
        try {
          if (req.method === "GET") {
            const text = await readFile(settings, "utf8");
            return send(res, 200, { rules: JSON.parse(text), revision: revisionOf(text) });
          }
          if (req.method !== "PUT") return send(res, 405, { error: "Unsupported method." });
          if (!String(req.headers["content-type"]).startsWith("application/json")) return send(res, 415, { error: "Use JSON." });
          const payload = await bodyOf(req);
          if (!payload || !validRules(payload.rules)) return send(res, 400, { error: "One or more style values are invalid." });

          const save = writes.then(async () => {
            const current = await readFile(settings, "utf8");
            if (revisionOf(current) !== payload.revision) {
              return send(res, 409, { error: "Another preview saved changes. Close this tab and reopen it to load the latest version." });
            }
            const text = JSON.stringify(payload.rules, null, 2) + "\n";
            if (Buffer.byteLength(text) > maxBytes) return send(res, 400, { error: "Too many style changes." });
            const temp = `${settings}.${randomUUID()}.tmp`;
            try {
              await writeFile(temp, text, { flag: "wx" });
              await rename(temp, settings);
            } finally {
              await rm(temp, { force: true });
            }
            return send(res, 200, { revision: revisionOf(text) });
          });
          writes = save.catch(() => {});
          await save;
        } catch {
          if (!res.headersSent) send(res, 500, { error: "Couldn't read or save the design settings." });
        }
      });
    },
  };
}
