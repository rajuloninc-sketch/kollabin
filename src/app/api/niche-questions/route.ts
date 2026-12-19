import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const niche = searchParams.get("niche");

  if (!niche) {
    return NextResponse.json(
      { error: "niche query parameter is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ questions: [] });
  }

  const { data, error } = await supabase
    .from("niche_questions")
    .select("*")
    .eq("niche", niche)
    .order("question_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ questions: data ?? [] });
}
