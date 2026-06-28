import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// ─── Types ────────────────────────────────────────────────────────────────────

interface GitHubPR {
  title: string;
  body: string | null;
  merged: boolean;
  html_url: string;
  user: { login: string };
}

interface GitHubWebhookPayload {
  action: string;
  pull_request: GitHubPR;
}

interface DecisionTrace {
  title: string;
  rationale: string;
  actors: string[];
  confidence: number;
}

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

async function extractDecisionWithGranite(
  prTitle: string,
  prBody: string,
  prAuthor: string
): Promise<DecisionTrace> {
  const apiKey = process.env.WATSONX_API_KEY!;
  const projectId = process.env.WATSONX_PROJECT_ID!;
  const watsonxUrl = process.env.WATSONX_URL!;

  const iamToken = await getIAMToken(apiKey);

  const prompt = `You are an AI architect analyzing a merged GitHub Pull Request.
Extract the core architectural or business decision made in this PR.
Return ONLY a valid JSON object with exactly these keys:
- "title": a concise one-line decision title (string)
- "rationale": the reasoning behind the decision (string)
- "actors": the people involved, starting with the PR author (array of strings)
- "confidence": your confidence in the extraction, between 0 and 1 (number)

PR Author: ${prAuthor}
PR Title: ${prTitle}
PR Description:
${prBody || "(no description provided)"}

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
    const text = await res.text();
    throw new Error(`Watsonx generation failed (${res.status}): ${text}`);
  }

  const watsonxData = await res.json();
  const generatedText: string =
    watsonxData.results?.[0]?.generated_text ?? "";

  // Strip any markdown fences the model may have added
  const cleaned = generatedText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  // Find the first {...} block in the output
  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error(
      `Granite did not return valid JSON. Raw output: ${generatedText}`
    );
  }

  const decision: DecisionTrace = JSON.parse(
    cleaned.slice(jsonStart, jsonEnd + 1)
  );
  return decision;
}

// ─── POST Handler ─────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-hub-signature-256");
    const secret = process.env.GITHUB_WEBHOOK_SECRET;

    if (secret) {
      if (!signature) {
        console.error("[PAAC] GitHub signature verification failed: Missing x-hub-signature-256 header");
        return NextResponse.json({ success: false, error: "Missing signature" }, { status: 401 });
      }

      const hmac = crypto.createHmac("sha256", secret);
      const computed = "sha256=" + hmac.update(rawBody).digest("hex");
      
      try {
        if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(computed))) {
          console.error("[PAAC] GitHub signature verification failed: Signatures do not match");
          return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 401 });
        }
      } catch (err) {
        console.error("[PAAC] GitHub signature verification failed: Buffer comparison error");
        return NextResponse.json({ success: false, error: "Signature verification error" }, { status: 401 });
      }
      console.log("[PAAC] GitHub webhook signature verified successfully");
    } else {
      console.warn("[PAAC] GITHUB_WEBHOOK_SECRET is not set in environment variables. Webhook verification bypassed.");
    }

    // 1. Parse incoming GitHub webhook payload
    const payload: GitHubWebhookPayload = JSON.parse(rawBody);
    const { action, pull_request: pr } = payload;

    // Only process merged PRs — ignore everything else silently
    if (action !== "closed" || !pr.merged) {
      return NextResponse.json(
        { skipped: true, reason: "PR was closed without merging" },
        { status: 200 }
      );
    }

    console.log(`[PAAC] Merged PR received: "${pr.title}" by @${pr.user.login}`);

    // 2. Extract decision via IBM Granite on watsonx
    const decision = await extractDecisionWithGranite(
      pr.title,
      pr.body ?? "",
      pr.user.login
    );

    console.log("[PAAC] Extracted decision:", JSON.stringify(decision, null, 2));

    // 3. Persist to Supabase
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
        source_url: pr.html_url,
        source: "github",
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError) {
      throw new Error(`Supabase insert failed: ${dbError.message}`);
    }

    console.log("[PAAC] Decision saved to Supabase:", savedDecision.id);

    return NextResponse.json({ success: true, data: savedDecision });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[PAAC] Extraction pipeline error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
