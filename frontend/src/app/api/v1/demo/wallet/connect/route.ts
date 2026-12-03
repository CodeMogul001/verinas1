import { createHash } from "node:crypto";

export const dynamic = "force-dynamic";

export async function POST() {
  // A deterministic fictional address keeps the walkthrough independent of wallet providers.
  const address = `0x${createHash("sha256").update("verinas-demo-wallet").digest("hex").slice(0, 40)}`;
  return Response.json({
    connected: true,
    simulation: true,
    wallet_address: address,
    message: "Demo wallet connected. No wallet provider was contacted.",
  });
}

