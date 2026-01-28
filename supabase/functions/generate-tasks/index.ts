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
    const { projectName, projectDescription, projectType, category } = await req.json();

    console.log(`Generating tasks for project: ${projectName}, type: ${projectType}`);

    const prompt = `You are a startup mentor helping founders validate their ideas. Generate 10-12 actionable sprint tasks for a ${projectType === 'new_idea' ? 'new startup idea' : 'stuck product that needs a breakthrough'}.

Project: ${projectName}
Description: ${projectDescription || 'No description provided'}
Category: ${category || 'General'}

Generate specific, actionable tasks tailored to THIS project. Each task should:
1. Be specific to the project idea (not generic)
2. Have a clear deliverable
3. Be completable in 1-4 hours
4. Help validate/improve the specific product

Return ONLY a valid JSON array with objects containing:
- title: Short task title (max 50 chars)
- description: Specific description mentioning the project details (max 150 chars)
- category: One of "Research", "Validation", "Design", "Strategy", "Analysis", "Development", "Marketing"
- estimated_time: Time estimate like "2 hours", "3 hours"
- order_index: Number 1-12

Example format:
[
  {
    "title": "Interview 5 potential users",
    "description": "Find and interview 5 people who might use ${projectName} to understand their pain points",
    "category": "Validation",
    "estimated_time": "3 hours",
    "order_index": 1
  }
]

Make tasks SPECIFIC to "${projectName}" - reference the actual product in descriptions. Do not be generic. Return ONLY the JSON array, no other text.`;

    // Use Lovable AI endpoint
    const response = await fetch("https://lovable.dev/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Lovable AI error:", errorText);
      throw new Error(`Lovable AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log("Lovable AI response received");
    
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error("No content in response:", JSON.stringify(data));
      throw new Error("No content in response");
    }

    // Parse the JSON response
    let tasks;
    try {
      // Try to parse directly first
      tasks = JSON.parse(content);
      if (!Array.isArray(tasks)) {
        tasks = tasks.tasks || [];
      }
    } catch (e) {
      console.log("Direct parse failed, trying to extract JSON array");
      // Try to extract JSON array from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        tasks = JSON.parse(jsonMatch[0]);
      } else {
        console.error("Could not find JSON array in response:", content);
        throw new Error("Could not parse tasks from response");
      }
    }

    // Validate and clean tasks
    tasks = tasks.map((task: any, index: number) => ({
      title: String(task.title || "Task").slice(0, 50),
      description: String(task.description || "").slice(0, 150),
      category: ["Research", "Validation", "Design", "Strategy", "Analysis", "Development", "Marketing"].includes(task.category) 
        ? task.category 
        : "Strategy",
      estimated_time: task.estimated_time || "2 hours",
      order_index: task.order_index || index + 1,
    }));

    console.log(`Generated ${tasks.length} tasks for project: ${projectName}`);

    return new Response(JSON.stringify({ tasks }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error generating tasks:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
