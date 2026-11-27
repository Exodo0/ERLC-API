import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { cp, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { installPackage } from "./support/package.mjs";

const exec = promisify(execFile);
const repository = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function listen(server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
}

async function close(server) {
  server.closeAllConnections();
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
}

async function assertNoSecrets(directory, secrets) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await assertNoSecrets(path, secrets);
    else {
      const content = await readFile(path, "utf8");
      for (const secret of secrets) {
        assert(!content.includes(secret), `private credential appeared in ${path}`);
      }
    }
  }
}

test("Next.js builds and serves the packed package without exposing credentials", {
  timeout: 180_000,
}, async (context) => {
  const root = await mkdtemp(join(tmpdir(), "erlc-api-next-"));
  const upstream = createServer();
  let app;
  context.after(async () => {
    if (app && app.exitCode === null && app.signalCode === null) {
      const stopped = once(app, "exit");
      app.kill();
      await stopped;
    }
    if (upstream.listening) await close(upstream);
    await rm(root, { recursive: true, force: true });
  });

  await cp(join(repository, "tests/fixtures/next-app"), root, { recursive: true });
  await installPackage(root);
  // Framework tooling stays a dev dependency. erlc-api itself is installed from the tarball.
  for (const name of [
    "next",
    "react",
    "react-dom",
    "server-only",
    "typescript",
    "@types/node",
    "@types/react",
    "@types/react-dom",
  ]) {
    const destination = join(root, "node_modules", name);
    await mkdir(dirname(destination), { recursive: true });
    await symlink(await realpath(join(repository, "node_modules", name)), destination, "junction");
  }

  const serverKey = `fixture-server-${randomUUID()}`;
  const globalToken = `fixture-global-${randomUUID()}`;
  const requests = [];
  let failUpstream = false;
  upstream.on("request", (request, response) => {
    requests.push({ url: request.url, headers: request.headers });
    response.writeHead(failUpstream ? 403 : 200, { "content-type": "application/json" });
    response.end(
      JSON.stringify(
        failUpstream
          ? { code: 2002, message: "expired" }
          : {
              Name: "Fixture server",
              CurrentPlayers: 7,
              MaxPlayers: 40,
              JoinKey: "private-join-key",
              OwnerId: 123,
            },
      ),
    );
  });
  const upstreamPort = await listen(upstream);
  const env = {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
    ERLC_SERVER_KEY: serverKey,
    ERLC_GLOBAL_TOKEN: globalToken,
    ERLC_BASE_URL: `http://127.0.0.1:${upstreamPort}`,
  };
  const next = join(repository, "node_modules/next/dist/bin/next");
  const { stdout } = await exec(process.execPath, [next, "build", "--webpack"], {
    cwd: root,
    env,
    timeout: 120_000,
    maxBuffer: 10 * 1024 * 1024,
  });
  process.stdout.write(stdout);
  assert.equal(requests.length, 0, "build must not call ER:LC");
  await assertNoSecrets(join(root, ".next/static"), [serverKey, globalToken]);

  const reservation = createServer();
  const port = await listen(reservation);
  await close(reservation);
  app = spawn(
    process.execPath,
    [next, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: root,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let output = "";
  app.stdout.on("data", (chunk) => {
    output += chunk;
  });
  app.stderr.on("data", (chunk) => {
    output += chunk;
  });
  await once(app, "spawn");
  const origin = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (app.exitCode !== null) throw new Error(`Next exited early: ${output}`);
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(1_000) });
      if (response.ok) {
        const html = await response.text();
        assert(html.includes("ER:LC server status"));
        assert(!html.includes(serverKey) && !html.includes(globalToken));
        ready = true;
        break;
      }
    } catch (error) {
      if (error instanceof assert.AssertionError) throw error;
    }
    await delay(100);
  }
  assert(ready, `Next did not start: ${output}`);
  const response = await fetch(`${origin}/api/server`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { currentPlayers: 7, maxPlayers: 40 });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, "/v2/server");
  assert.equal(requests[0].headers["server-key"], serverKey);
  assert.equal(requests[0].headers.authorization, globalToken);

  failUpstream = true;
  const failure = await fetch(`${origin}/api/server`);
  assert.equal(failure.status, 502);
  assert.deepEqual(await failure.json(), { error: "Unable to fetch server status" });
});
