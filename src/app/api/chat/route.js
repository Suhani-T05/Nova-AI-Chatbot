
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { messages } = await request.json();

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
         model: "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content:
                "You are Nova AI, a friendly and helpful assistant. Explain everything clearly and simply.",
            },
            ...messages,
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);
      return NextResponse.json(
        { error: data.error?.message || "API request failed" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      reply: data.choices[0].message.content,
    });

  } catch (error) {
    console.error("Chat error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
