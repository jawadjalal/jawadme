// Serves a box's port on this Mac's localhost, for showing a build that runs remotely.
//
//   node scripts/box-tunnel.mjs <agent37-instance-id> [remote-port] [local-port]
//
// Forwards every request (Range included, so films seek) to
// https://<id>-<port>.agent37.app with the Agent37 key, which is read from
// ~/.config/agent37/api_key and never printed or sent to the browser.
import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [id, rport = "3000", lport = "3000"] = process.argv.slice(2);
if (!id) {
  console.error("usage: node scripts/box-tunnel.mjs <instance-id> [remote-port] [local-port]");
  process.exit(1);
}
const key = fs.readFileSync(path.join(os.homedir(), ".config/agent37/api_key"), "utf8").trim();
const host = `${id}-${rport}.agent37.app`;
const agent = new https.Agent({ keepAlive: true, maxSockets: 32 });

http
  .createServer((req, res) => {
    const headers = { ...req.headers, host, "x-agent37-key": key };
    delete headers.connection;
    const up = https.request({ host, path: req.url, method: req.method, headers, agent }, (r) => {
      const h = { ...r.headers };
      // Absolute redirects to the box host are rewritten back to localhost.
      if (h.location) h.location = h.location.replace(`https://${host}`, `http://localhost:${lport}`);
      res.writeHead(r.statusCode ?? 502, h);
      r.pipe(res);
    });
    up.on("error", () => {
      if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain" });
      res.end("box unreachable");
    });
    req.pipe(up);
  })
  .listen(Number(lport), "127.0.0.1", () => console.log(`http://localhost:${lport} -> box ${id}:${rport}`));
