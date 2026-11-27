import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import ts from "typescript";
import { installPackage } from "./support/package.mjs";

const exec = promisify(execFile);

test("packed package runs in .js/.mjs and typechecks in JS/TS", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "erlc-api-consumers-"));
  context.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, "package.json"), JSON.stringify({ private: true, type: "module" }));
  await installPackage(root);

  const source = `
import { Client, ErlcClient, ErlcError, RateLimitError } from "erlc-api";
import { createAuthorizationUrlFromServerKey } from "erlc-api/auth";
import { describeWorldDirection, fetchMapImages } from "erlc-api/maps";
import { verifyEventWebhookSignature, WebhookVerificationError } from "erlc-api/webhooks";

if (Client !== ErlcClient) throw new Error("Client alias changed");
if (!(new RateLimitError({ message: "test" }) instanceof ErlcError)) throw new Error("Error hierarchy changed");
const client = new ErlcClient({
  serverKey: "test-key",
  fetch: async () => Response.json({ Name: "Fixture", Players: [], Vehicles: [] }),
});
const snapshot = await client.server.get({ include: ["players", "vehicles"] });
snapshot.Name.toUpperCase();
snapshot.Players.map((player) => player.Player.toUpperCase());
snapshot.Vehicles.map((vehicle) => vehicle.ColorHex.toUpperCase());
// @ts-expect-error Staff was not requested.
snapshot.Staff;
const base = await client.server.get();
// @ts-expect-error Players was not requested.
base.Players;
const url = createAuthorizationUrlFromServerKey({ serverKey: "Private-Server", applicationId: 123 });
if (!url.includes("/Server/authorize/123")) throw new Error("Auth subpath changed");
const maps = await fetchMapImages(async () => Response.json({ maps: ["https://example.test/map.png"] }));
maps.maps[0]?.toUpperCase();
if (describeWorldDirection({ LocationX: 1, LocationZ: 0 }).horizontal !== "right") throw new Error("Maps subpath changed");
try {
  verifyEventWebhookSignature(new Uint8Array(), {});
  throw new Error("Expected invalid webhook headers");
} catch (error) {
  if (!(error instanceof WebhookVerificationError)) throw error;
}
console.log("consumer ok");
`;

  for (const name of ["consumer.js", "consumer.mjs", "consumer.ts"]) {
    const file = join(root, name);
    await writeFile(file, source);
    const program = ts.createProgram([file], {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      strict: true,
      allowJs: true,
      checkJs: true,
      noEmit: true,
      types: [],
    });
    const diagnostics = ts.getPreEmitDiagnostics(program);
    assert.deepEqual(
      diagnostics.map((entry) => ts.flattenDiagnosticMessageText(entry.messageText, "\n")),
      [],
      `${name} should consume the published declarations without errors`,
    );
    if (name !== "consumer.ts") {
      const { stdout } = await exec(process.execPath, [file], { cwd: root });
      assert.match(stdout, /consumer ok/);
    }
  }
});
