import { NextResponse } from "next/server";
import { getProfessors } from "@/lib/fetchProfessors";

export async function GET() {
  const professors = await getProfessors();
  return NextResponse.json(professors);
}
