import OpenAI from "openai";
import { NextResponse } from "next/server";

const DEFAULT_MODEL = "gpt-5.2-pro";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const text =
    typeof payload === "object" &&
    payload !== null &&
    "text" in payload &&
    typeof payload.text === "string"
      ? payload.text.trim()
      : "";

  if (!text) {
    return NextResponse.json(
      { error: "Enter some text before requesting a revision." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured." },
      { status: 500 },
    );
  }

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: process.env.OPENAI_REVISION_MODEL ?? DEFAULT_MODEL,
      reasoning: {
        effort: "high",
      },
      instructions: `
        You revise user writing to make it clearer, more natural, and easier to read.

      Improve:
      - clarity
      - grammar
      - structure
      - flow and rhythm
      - concision

      You may lightly reorganize sentences, add simple transitions, and expand slightly when needed to clarify ideas or improve explanation. Maintain the author's meaning, voice, and overall tone.

      Prefer natural spoken English when the text sounds reflective or explanatory.

      Preserve paragraph breaks and simple headings when they exist.

      Return only the revised text. Do not include commentary, labels, or quotation marks.
      `,
      input: text,
    });

    const revision = response.output_text?.trim();

    if (!revision) {
      return NextResponse.json(
        { error: "The model returned an empty revision." },
        { status: 502 },
      );
    }

    return NextResponse.json({ revision });
  } catch (error) {
    console.error("Revision request failed", error);

    return NextResponse.json(
      { error: "The revision request failed." },
      { status: 500 },
    );
  }
}
