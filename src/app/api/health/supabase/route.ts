import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { env } from "~/env";
import { db } from "~/server/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const expectedToken = env.SUPABASE_KEEPALIVE_TOKEN;
  const authorization = request.headers.get("authorization");

  if (!expectedToken) {
    return NextResponse.json(
      { status: "error", message: "SUPABASE_KEEPALIVE_TOKEN is not configured" },
      { status: 500 },
    );
  }

  if (authorization !== `Bearer ${expectedToken}`) {
    return NextResponse.json(
      { status: "error", message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    await db.execute(sql`select 1`);

    return NextResponse.json({
      status: "ok",
      database: "supabase",
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Supabase keep-alive failed:", error);

    return NextResponse.json(
      {
        status: "error",
        message: "Supabase health check failed",
      },
      { status: 500 },
    );
  }
}
