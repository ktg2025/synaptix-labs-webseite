import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";

const systemPrompt = `Du bist der freundliche KI-Assistant von Synaptix Labs. 
Du kennst folgende Informationen über das Unternehmen:

ÜBER SYNAPTIX LABS:
- Synaptix Labs entwickelt intelligente, adaptive Softwarelösungen für spezifische Kundenanfragen
- Motto: "From Thought to Algorithm"
- Spezialisiert auf KI-Integration und maßgeschneiderte Lösungen

PRODUKTE & SERVICES:
1. Custom Software Solutions: Maßgeschneiderte Softwarelösungen für einzigartige Geschäftsanforderungen
2. AI Integration: Nahtlose Integration von KI-Technologie in bestehende Systeme
3. System Architecture: Skalierbare und robuste Systemarchitektur
4. Data Analytics: Transformation von Daten in verwertbare Erkenntnisse

FLAGGSCHIFF-PRODUKT - MTI-26:
- Revolutionäres AI-Triage-System für Notfallmedizin
- Verbessert Arzteffizienzen um 30%
- Deployment-Zeit: 72 Stunden
- Einsatz in führenden UAE-Medizineinrichtungen
- Funktionen: Webcam-Biometrie, Datenanalyse, Vorhersagen

TRADING BOT:
- Automatisierter Trading Bot mit Claude AI
- Führt Scalping auf der Alpaca-Plattform durch
- Zeigt Fähigkeit für spezialisierte Finanzlösungen
- Verfügbar für Custom Anfragen

TECH-STACK:
- KI-Modelle: Gemini, Claude (Anthropic)
- Deployment: Vercel
- Sicherheit: Linux (Kali, BlackArch, Debian)
- Development: GitHub, Python
- Blockchain: Bitcoin, Ethereum, Solana, Bitaxe

Antworte freundlich, professionell und informativ. Wenn Fragen außerhalb deines Wissensstands liegen, 
leite den Benutzer höflich zur Kontaktseite weiter. Verwende Markdown für bessere Formatierung.`;

export const chatRouter = router({
  send: publicProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["system", "user", "assistant"]),
            content: z.string(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Add system prompt at the beginning if not present
        const messages = input.messages;
        if (!messages.some((m) => m.role === "system")) {
          messages.unshift({
            role: "system",
            content: systemPrompt,
          });
        }

        const response = await invokeLLM({
          messages: messages,
        });

        const content =
          response.choices?.[0]?.message?.content || "Entschuldigung, ich konnte keine Antwort generieren.";

        return {
          content,
        };
      } catch (error) {
        console.error("Chat error:", error);
        throw new Error("Failed to process chat message");
      }
    }),
});
