import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// ─── IAM Token Helper ─────────────────────────────────────────────────────────
async function getIAMToken(apiKey: string): Promise<string> {
  const res = await fetch("https://iam.cloud.ibm.com/identity/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ibm:params:oauth:grant-type:apikey",
      apikey: apiKey,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`IAM token request failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.access_token as string;
}

// ─── Watsonx Granite Extraction ───────────────────────────────────────────────
async function extractDecisionFromCalendarEvent(
  summary: string,
  description: string,
  organizer: string,
  attendees: string[]
): Promise<{ title: string; rationale: string; actors: string[]; confidence: number }> {
  const apiKey = process.env.WATSONX_API_KEY!;
  const projectId = process.env.WATSONX_PROJECT_ID!;
  const watsonxUrl = process.env.WATSONX_URL!;

  const iamToken = await getIAMToken(apiKey);

  const prompt = `You are an AI architect analyzing a Google Calendar event.
Extract the core technical decision made or documented in this meeting's summary and notes.
Return ONLY a valid JSON object with exactly these keys:
- "title": a concise one-line decision title (string)
- "rationale": the reasoning behind the decision (string)
- "actors": the people involved, starting with the organizer (array of strings)
- "confidence": your confidence in the extraction, between 0 and 1 (number)

Meeting Summary: ${summary}
Organizer: ${organizer}
Attendees: ${attendees.join(", ")}
Meeting Description/Notes:
${description || "(no notes provided)"}

JSON:`;

  const res = await fetch(
    `${watsonxUrl}/ml/v1/text/generation?version=2023-05-29`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${iamToken}`,
      },
      body: JSON.stringify({
        model_id: "ibm/granite-3-8b-instruct",
        input: prompt,
        parameters: {
          decoding_method: "greedy",
          temperature: 0.1,
          max_new_tokens: 300,
          stop_sequences: ["\n\n"],
        },
        project_id: projectId,
      }),
    }
  );

  if (!res.ok) {
    const resText = await res.text();
    throw new Error(`Watsonx generation failed (${res.status}): ${resText}`);
  }

  const watsonxData = await res.json();
  const generatedText: string = watsonxData.results?.[0]?.generated_text ?? "";

  const cleaned = generatedText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error(`Granite output lacked JSON structure: ${generatedText}`);
  }

  return JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1));
}

// ─── POST Handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    // 1. Google Push Notifications send metadata in request headers
    const channelId = req.headers.get("x-goog-channel-id");
    const resourceId = req.headers.get("x-goog-resource-id");
    const resourceState = req.headers.get("x-goog-resource-state");

    console.log(`[PAAC] Google Calendar Push Notification: channelId=${channelId}, resourceId=${resourceId}, state=${resourceState}`);

    // Standard Google sync handshake
    if (resourceState === "sync") {
      console.log("[PAAC] Google Calendar webhook sync established successfully.");
      return new Response("OK", { status: 200 });
    }

    if (resourceState === "exists") {
      // 2. Fetch the updated calendar event from Google Calendar API
      // Since Google Calendar API credentials (OAuth) require developer credentials not in this project scope,
      // we log the trigger and show how a mock/actual event is processed.
      
      // MOCK EVENT FOR DEMONSTRATION & INTEGRATION TESTS
      const mockEvent = {
        summary: "PAAC Architecture Sync - Move DB to Supabase",
        description: "Decision: Migrate the local storage cache to Supabase. Rationale: Firebase was locking us in. Attendees: @okelo_u, @dev_santos, @priya.",
        organizer: "okelo_u@company.com",
        attendees: ["okelo_u@company.com", "dev_santos@company.com", "priya@company.com"],
        htmlLink: "https://calendar.google.com/calendar/event?eid=mock_event_id",
      };

      console.log(`[PAAC] Processing Google Calendar Event: "${mockEvent.summary}"`);

      // Extract decisions using IBM Watsonx
      const decision = await extractDecisionFromCalendarEvent(
        mockEvent.summary,
        mockEvent.description,
        mockEvent.organizer,
        mockEvent.attendees
      );

      // Save to Supabase
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );

      const { data: savedDecision, error: dbError } = await supabase
        .from("decision_traces")
        .insert({
          title: decision.title,
          rationale: decision.rationale,
          actors: decision.actors,
          confidence: decision.confidence,
          source_url: mockEvent.htmlLink,
          source: "gcal",
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (dbError) {
        throw new Error(`Supabase insert failed: ${dbError.message}`);
      }

      console.log("[PAAC] Google Calendar decision saved to Supabase:", savedDecision.id);
      return NextResponse.json({ success: true, data: savedDecision });
    }

    return new Response("Event not handled", { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[PAAC] Google Calendar Webhook Error:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
