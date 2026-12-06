import { getPayload } from "payload";
import config from "@payload-config";
import { limitedBody } from "@/lib/admin-auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function handle(request: Request) {
  const response = (error: string, status: number) =>
    Response.json(
      { error },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (!user || user.collection !== "users")
    return response("Please sign in to InMoment Admin.", 401);
  const url = new URL(request.url),
    part = url.pathname.replace("/api/assistant-admin/", "");
  if (!/^(profiles|usage|conversations|conversation\/[a-f0-9]{64})$/.test(part))
    return response("Not found", 404);
  if (request.method !== "GET") {
    const expected =
      process.env.ASSISTANT_PUBLIC_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL;
    if (
      !expected ||
      request.headers.get("origin") !== new URL(expected).origin ||
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers.get("x-assistant-admin") !== "1"
    )
      return response("Open this form in InMoment Admin.", 403);
  }
  if (!process.env.ASSISTANT_ADMIN_KEY)
    return response(
      "Configure the assistant service connection on the server.",
      503,
    );
  try {
    const body =
      request.method === "GET" ? undefined : await limitedBody(request, 12000);
    const base = new URL(process.env.ASSISTANT_URL || "http://127.0.0.1:3046");
    if (!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname))
      throw Error("Local assistant required");
    const upstream = await fetch(new URL("/admin/" + part + url.search, base), {
      method: request.method,
      body: body ? new Uint8Array(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json",
        "X-Assistant-Key": process.env.ASSISTANT_ADMIN_KEY,
      },
    });
    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return response(
      "The assistant service is unavailable. Please try again.",
      503,
    );
  }
}
export const GET = handle;
export const POST = handle;
export const DELETE = handle;
