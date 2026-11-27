import { getErlcClient } from "../../../lib/erlc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const server = await getErlcClient().server.get();
    // This public example exposes only counts. Gate private data behind your app's authentication.
    return Response.json(
      { currentPlayers: server.CurrentPlayers, maxPlayers: server.MaxPlayers },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Unable to fetch server status" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
