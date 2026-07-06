import { NextResponse } from "next/server";
import { APIError } from "openai";
import { generateWorld } from "@/lib/openai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const premise = typeof body.premise === "string" ? body.premise.trim() : "";

    if (!premise || premise.length < 10) {
      return NextResponse.json(
        { error: "Please enter a premise of at least 10 characters." },
        { status: 400 }
      );
    }

    if (premise.length > 500) {
      return NextResponse.json(
        { error: "Premise must be 500 characters or fewer." },
        { status: 400 }
      );
    }

    const world = await generateWorld(premise);
    return NextResponse.json({ premise, world });
  } catch (error) {
    console.error("World generation error:", error);
    if (error instanceof APIError) {
      return NextResponse.json(
        {
          status: error.status,
          code: error.code,
          type: error.type,
          message: error.message,
        },
        { status: error.status ?? 500 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to generate world";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
