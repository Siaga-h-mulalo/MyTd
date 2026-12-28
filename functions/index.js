const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const OpenAI = require("openai");

const openaiApiKey = defineSecret("OPENAI_API_KEY");

exports.askMyTertiaryAI = onCall(
  { secrets: [openaiApiKey], timeoutSeconds: 60, memory: "256MiB" },
  async (request) => {
    const messages = request.data?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 10) {
      throw new HttpsError("invalid-argument", "Please send a valid conversation.");
    }

    const safeMessages = messages.map((message) => {
      if (!message || !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string" || !message.content.trim() ||
          message.content.length > 1200) {
        throw new HttpsError("invalid-argument", "A message is invalid or too long.");
      }
      return { role: message.role, content: message.content.trim() };
    });

    const openai = new OpenAI({ apiKey: openaiApiKey.value() });
    try {
      const result = await openai.responses.create({
        model: "gpt-4.1-mini",
        instructions: [
          "You are MyTertiary AI, a helpful guide to South African tertiary education.",
          "Help visitors understand universities, universities of technology, courses, APS, applications and student funding.",
          "Be clear, friendly and concise. Use South African context and rand when relevant.",
          "Never invent admission requirements, application dates, fees, funding rules or course availability.",
          "When information may change or is not supplied, say so and direct the student to the institution's official website.",
          "Do not claim to submit applications, access student records or perform actions you cannot actually perform.",
          "You are an AI assistant for MyTertiary ZA, an independent information platform."
        ].join(" "),
        input: safeMessages,
        max_output_tokens: 500
      });
      return { reply: result.output_text || "I couldn't find a useful answer. Please try rephrasing your question." };
    } catch (error) {
      console.error("OpenAI request failed:", error.message);
      throw new HttpsError("internal", "The assistant is temporarily unavailable. Please try again.");
    }
  }
);
