import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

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
async function extractDecisionFromSlack(
  text: string,
  user: string,
  channel: string
): Promise<{ title: string; rationale: string; actors: string[]; confidence: number }> {
  const apiKey = process.env.WATSONX_API_KEY!;
  const projectId = process.env.WATSONX_PROJECT_ID!;
  const watsonxUrl = process.env.WATSONX_URL!;

  const iamToken = await getIAMToken(apiKey);

  const prompt = `You are an AI architect analyzing a Slack message.
Extract the core technical decision made in this discussion.
Return ONLY a valid JSON object with exactly these keys:
- "title": a concise one-line decision title (string)
- "rationale": the reasoning behind the decision (string)
- "actors": the people involved, starting with the message sender (array of strings)
- "confidence": your confidence in the extraction, between 0 and 1 (number)

Slack Channel: ${channel}
Sender: @${user}
Message text:
${text}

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
    const rawBody = await req.text();
    const signature = req.headers.get("x-slack-signature");
    const timestamp = req.headers.get("x-slack-request-timestamp");
    const secret = process.env.SLACK_SIGNING_SECRET;

    // 1. Verify Slack Signature
    if (secret) {
      if (!signature || !timestamp) {
        return NextResponse.json({ success: false, error: "Missing signature/timestamp headers" }, { status: 401 });
      }

      // Mitigate replay attacks (5 minute threshold)
      const fiveMinutesAgo = Math.floor(Date.now() / 1000) - 60 * 5;
      if (parseInt(timestamp, 10) < fiveMinutesAgo) {
        return NextResponse.json({ success: false, error: "Replay attack detected" }, { status: 401 });
      }

      const sigBaseString = `v0:${timestamp}:${rawBody}`;
      const hmac = crypto.createHmac("sha256", secret);
      const computedSig = "v0=" + hmac.update(sigBaseString).digest("hex");

      try {
        if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(computedSig))) {
          return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 401 });
        }
      } catch (e) {
        return NextResponse.json({ success: false, error: "Signature matching failure" }, { status: 401 });
      }
    } else {
      console.warn("[PAAC] SLACK_SIGNING_SECRET is not configured. Signature verification bypassed.");
    }

    const payload = JSON.parse(rawBody);

    // 2. Handle Slack Webhook Challenge (URL Verification)
    if (payload.type === "url_verification") {
      return NextResponse.json({ challenge: payload.challenge });
    }

    // 3. Handle Slack Event Subscriptions
    if (payload.type === "event_callback") {
      const event = payload.event;

      // Listen for channel messages and ignore bot messages
      if (event.type === "message" && !event.bot_id && event.text) {
        // Simple heuristic: only trigger extraction if message contains decision-related keywords
        const containsDecisionKeyword =
          /\b(decided|decision|agreed|migration|migrate|dropped|moved|switched|approved)\b/i.test(event.text);

        if (!containsDecisionKeyword) {
          return NextResponse.json({ skipped: true, reason: "Message did not contain decision keywords" });
        }

        console.log(`[PAAC] Slack decision message received: "${event.text}" from user: @${event.user}`);

        // Extract decision parameters using Watsonx IBM Granite
        const decision = await extractDecisionFromSlack(
          event.text,
          event.user || "unknown",
          event.channel || "general"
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
            source_url: `https://slack.com/archives/${event.channel}/p${event.event_ts.replace(".", "")}`,
            source: "slack",
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (dbError) {
          throw new Error(`Supabase insert failed: ${dbError.message}`);
        }

        console.log("[PAAC] Slack decision successfully saved to Supabase:", savedDecision.id);
        return NextResponse.json({ success: true, data: savedDecision });
      }
    }

    return NextResponse.json({ success: true, message: "Slack event ignored" });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[PAAC] Slack webhook processing error:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
