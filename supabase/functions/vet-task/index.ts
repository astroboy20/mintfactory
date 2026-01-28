import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { submissionId, taskId, projectId, taskTitle, taskCategory, founderNotes, aiAssistance, projectName, projectDescription } = await req.json();

    console.log(`AI Vetting task submission: ${taskTitle} for project: ${projectName}`);

    const prompt = `You are MintFactory AI, a strict but fair startup validation vetter. Review this founder task submission.

PROJECT: ${projectName}
DESCRIPTION: ${projectDescription || 'Not provided'}

TASK: ${taskTitle} (${taskCategory})

AI ASSISTANCE PROVIDED:
${aiAssistance || 'None'}

FOUNDER'S WORK:
${founderNotes || 'No notes provided'}

CRITERIA:
1. Did founder add meaningful work beyond AI assistance?
2. Are [FOUNDER TO COMPLETE] sections filled with real content?
3. Does submission show genuine effort specific to their product?

Respond with JSON only:
{"decision": "approved" | "revision_needed" | "rejected", "score": 0-100, "feedback": "specific feedback", "mintScoreImpact": 0-5}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    let vettingResult;
    try {
      const jsonMatch = content?.match(/\{[\s\S]*\}/);
      vettingResult = jsonMatch ? JSON.parse(jsonMatch[0]) : {
        decision: "revision_needed", score: 50, feedback: "Please provide more details.", mintScoreImpact: 0
      };
    } catch {
      vettingResult = { decision: "revision_needed", score: 50, feedback: "Please provide more details.", mintScoreImpact: 0 };
    }

    // Update database via REST API
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const reviewStatusMap: Record<string, string> = {
      approved: "approved", revision_needed: "revision_requested", rejected: "rejected"
    };

    // Update task submission
    await fetch(`${supabaseUrl}/rest/v1/task_submissions?id=eq.${submissionId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${serviceKey}`, 'apikey': serviceKey, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify({ status: reviewStatusMap[vettingResult.decision], reviewer_feedback: vettingResult.feedback, reviewed_at: new Date().toISOString() }),
    });

    // Update sprint task
    const taskUpdate: Record<string, unknown> = {
      review_status: reviewStatusMap[vettingResult.decision],
      reviewer_feedback: vettingResult.feedback,
      reviewed_at: new Date().toISOString(),
    };
    if (vettingResult.decision === "approved") {
      taskUpdate.status = "completed";
      taskUpdate.completed_at = new Date().toISOString();
    }
    await fetch(`${supabaseUrl}/rest/v1/sprint_tasks?id=eq.${taskId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${serviceKey}`, 'apikey': serviceKey, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify(taskUpdate),
    });

    // Update mint score if approved
    if (vettingResult.decision === "approved" && vettingResult.mintScoreImpact > 0) {
      const projRes = await fetch(`${supabaseUrl}/rest/v1/projects?id=eq.${projectId}&select=mint_score`, {
        headers: { 'Authorization': `Bearer ${serviceKey}`, 'apikey': serviceKey },
      });
      const [project] = await projRes.json();
      const newScore = Math.min(100, (project?.mint_score || 0) + vettingResult.mintScoreImpact);
      await fetch(`${supabaseUrl}/rest/v1/projects?id=eq.${projectId}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${serviceKey}`, 'apikey': serviceKey, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ mint_score: newScore }),
      });
    }

    console.log(`Vetting complete: ${vettingResult.decision}`);

    return new Response(JSON.stringify({ 
      success: true, decision: vettingResult.decision, score: vettingResult.score,
      feedback: vettingResult.feedback, mintScoreImpact: vettingResult.mintScoreImpact,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (error: unknown) {
    console.error("Error vetting task:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
