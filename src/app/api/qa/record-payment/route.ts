import { NextResponse } from "next/server";
import { recordPayment } from "@/lib/actions/invoices";

export async function POST(request: Request) {
  const qaToken = process.env.QA_API_TOKEN;

  if (!qaToken) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (request.headers.get("x-qa-token") !== qaToken) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const body = await request.json() as {
    invoiceId?: string;
    amount?: number;
    notes?: string;
  };

  if (!body.invoiceId || typeof body.amount !== "number") {
    return NextResponse.json({ error: "invoiceId and amount are required" }, { status: 400 });
  }

  try {
    await recordPayment(body.invoiceId, body.amount, body.notes);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment failed" },
      { status: 409 },
    );
  }

  return NextResponse.json({ ok: true });
}
