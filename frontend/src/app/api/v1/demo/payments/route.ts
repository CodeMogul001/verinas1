export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: { approved?: unknown; amount?: unknown; currency?: unknown };
  try {
    payload = await request.json();
  } catch {
    return Response.json({ detail: "Invalid payment approval request." }, { status: 400 });
  }

  if (payload.amount !== "0.1" || payload.currency !== "USDT0" || typeof payload.approved !== "boolean") {
    return Response.json({ detail: "Demo approval must specify 0.1 USDT0 and an approval choice." }, { status: 400 });
  }

  const approved = payload.approved;
  return Response.json({
    status: approved ? "simulated_approved" : "simulated_rejected",
    approved,
    amount: "0.1",
    currency: "USDT0",
    simulation: true,
    transaction_hash: null,
    message: approved
      ? "Demo approval recorded. No USDT0 was transferred and no blockchain transaction occurred."
      : "Demo payment declined. No funds were transferred.",
  });
}

