import { z } from "zod";
import { jsonError } from "@/lib/errors";
import { getPrintQuota, quotaResponse, requestPrintJobs } from "@/lib/print-settings";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const state = await getPrintQuota(token);
    return Response.json(quotaResponse(state));
  } catch (error) {
    return jsonError(error);
  }
}

const bodySchema = z.object({
  count: z.number().int().min(1).max(50),
});

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    rateLimit(`print:${clientIp(request)}`, 60);
    const { token } = await params;
    const body = bodySchema.parse(await request.json().catch(() => ({})));
    const state = await requestPrintJobs(token, body.count);
    return Response.json(quotaResponse(state));
  } catch (error) {
    return jsonError(error);
  }
}
