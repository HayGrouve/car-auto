import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/jwt-verify";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tm_jwt")?.value;
  if (!token) {
    return new NextResponse(null, { status: 401 });
  }

  const payload = await verifyJwt(token);
  if (!payload) {
    return new NextResponse(null, { status: 401 });
  }

  return NextResponse.json({ token });
}
