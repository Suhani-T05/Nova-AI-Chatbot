
import { NextResponse } from "next/server";
import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing from .env.local" },
        { status: 500 }
      );
    }

    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    // Initialize Groq model through LangChain
    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: "openai/gpt-oss-20b",
      temperature: 0.7,
    });

    // Create the chat prompt
    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        `You are Nova AI, a friendly and intelligent AI assistant.
         Answer questions clearly and help users with coding,
         education, technology and general knowledge.
         Explain difficult concepts in simple language.`
      ],
      new MessagesPlaceholder("history"),
    ]);

    // Create LangChain pipeline
    const chain = prompt
      .pipe(model)
      .pipe(new StringOutputParser());

    // Convert frontend messages into LangChain messages
    const history = messages.slice(-20).map((message) => {
      return [
        message.role === "user" ? "human" : "ai",
        message.content,
      ];
    });

    // Generate AI response
    const reply = await chain.invoke({ history });

    return NextResponse.json({ reply });

  } catch (error) {
    console.error("LangChain error:", error);

    return NextResponse.json(
      { error: error.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
