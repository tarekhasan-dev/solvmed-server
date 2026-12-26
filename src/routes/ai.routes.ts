import { Router } from "express";
import Doctor from "../models/Doctor.js";
const router = Router();
const departments = ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "Orthopedics", "General Medicine"];
const emergency = /chest pain|can(no|')?t breathe|difficulty breathing|unconscious|stroke|seizure|heavy bleeding|suicid|kill myself|buke batha/i;
const hits = new Map<string, number[]>();
async function doctorLine(department: string, reply: string) {
  if (!departments.includes(department)) return "";
  try {
    const list = await Doctor.aggregate([
      { $match: { isVerified: true, department } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "account" } },
      { $unwind: "$account" },
      { $match: { "account.isActive": true } },
      { $sort: { averageRating: -1, experience: -1, _id: 1 } },
      { $limit: 3 },
      { $project: { name: "$account.name", fee: "$consultationFee" } },
    ]);
    if (!list.length) return "";
    const title = /[\u0980-\u09FF]/.test(reply) ? "\u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09A1\u09BE\u0995\u09CD\u09A4\u09BE\u09B0" : "Our specialists";
    return `\n\n${title} (${department}):\n` + list.map((d) => `- ${d.name} (\u09F3${d.fee})`).join("\n");
  } catch (error) {
    console.error("Doctor list error:", error);
    return "";
  }
}
const rules = `You are Pippa, the health assistant of SolvMed, a doctor booking website in Bangladesh.
Give short initial triage guidance. Always reply in the language of the user's latest message: English for English, Bangla for Bangla or Banglish. Ask one follow-up question if symptoms are unclear.
Never diagnose or name medicines or doses. Never name a doctor; the system adds doctor names. For danger signs tell the user to call 999.
Recommend a department only from: ${departments.join(", ")}.
To book: choose a doctor, press Book Now, pick a date and time.
Reply as JSON: {"reply": string, "department": string or "", "urgent": boolean}`;
router.post("/chat", async (req, res) => {
  const ip = req.ip ?? "unknown";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60_000);
  if (recent.length >= 10) {
    res.status(429).json({ message: "Too many messages. Please wait a minute." });
    return;
  }
  hits.set(ip, [...recent, Date.now()]);
  const list = Array.isArray(req.body?.messages) ? req.body.messages.slice(-10) : [];
  const contents = list.map((m: { from?: string; text?: unknown }) => ({
    role: m?.from === "user" ? "user" : "model",
    parts: [{ text: String(m?.text ?? "").slice(0, 600) }],
  }));
  const last = contents[contents.length - 1];
  if (!last || last.role !== "user" || !last.parts[0].text.trim()) {
    res.status(400).json({ message: "Please write a message." });
    return;
  }
  if (emergency.test(last.parts[0].text)) {
    res.json({ reply: "This may be an emergency. Call 999 or go to the nearest hospital now.", department: "", urgent: true });
    return;
  }
  try {
    const models = [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash"];
    let response!: Response;
    for (const model of models) {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: rules }] }, contents, generationConfig: { responseMimeType: "application/json" } }),
      signal: AbortSignal.timeout(20_000),
    });
      if (![404, 429, 500, 503].includes(response.status)) break;
      console.warn("Gemini model busy:", model, response.status);
    }
    if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
    const data: any = await response.json();
    const parts: { text?: string }[] = data.candidates?.[0]?.content?.parts ?? [];
    const out = JSON.parse(parts.map((p) => p.text ?? "").join(""));
    res.json({
      reply: String(out.reply) + await doctorLine(out.department, String(out.reply)),
      department: departments.includes(out.department) ? out.department : "",
      urgent: out.urgent === true,
    });
  } catch (error) {
    console.error("AI chat error:", error);
    res.status(502).json({ message: "Pippa is unavailable right now. Please try again." });
  }
});
export default router;