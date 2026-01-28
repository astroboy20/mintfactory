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
    const { taskTitle, taskCategory, projectName, projectDescription, projectType } = await req.json();

    console.log(`Assisting with task: ${taskTitle} for project: ${projectName}`);

    const prompt = `You are MintFactory AI, a startup validation assistant. A founder is working on validating their startup idea and needs help completing a task.

PROJECT CONTEXT:
- Name: ${projectName}
- Description: ${projectDescription || 'Not provided'}
- Type: ${projectType === 'new_idea' ? 'New Startup Idea' : 'Stuck Product Needing Breakthrough'}

TASK TO ASSIST WITH:
- Title: ${taskTitle}
- Category: ${taskCategory}

Your job is to do approximately 60% of the work for this task. Provide:
1. A detailed starting point that the founder can build upon
2. Specific content, frameworks, or templates related to their project
3. Clear instructions on what the founder needs to do to complete the remaining 40%

IMPORTANT FORMATTING:
- Use markdown formatting
- Be specific to "${projectName}" - mention actual product/service details
- Provide actionable, ready-to-use content
- Include placeholders marked with [FOUNDER TO COMPLETE] for sections they need to fill in

TASK-SPECIFIC GUIDANCE:
${getTaskSpecificPrompt(taskTitle, taskCategory)}

Generate the assistance now. Be thorough but focused.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error("No content in response");
    }

    console.log(`Generated assistance for task: ${taskTitle}`);

    return new Response(JSON.stringify({ 
      assistance: content,
      taskTitle,
      projectName,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error assisting with task:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

function getTaskSpecificPrompt(taskTitle: string, category: string): string {
  const title = taskTitle.toLowerCase();
  
  if (title.includes('target audience') || title.includes('audience')) {
    return `For defining target audience:
- Provide 3 potential audience segments with demographics
- Include psychographics (motivations, pain points)
- Mark specific details like age ranges and locations as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('user persona') || title.includes('persona')) {
    return `For creating user persona:
- Create a detailed persona template with name and background
- Fill in likely characteristics based on the product
- Mark personal quotes and specific habits as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('competitor') || title.includes('competition')) {
    return `For competitor analysis:
- Provide a competitor analysis framework
- Suggest likely competitor categories
- Include comparison matrix template
- Mark specific competitor names and their features as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('value proposition') || title.includes('uvp')) {
    return `For value proposition:
- Provide value proposition canvas template
- Suggest potential differentiators
- Include positioning statement formula
- Mark specific claims and numbers as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('landing page') || title.includes('mockup')) {
    return `For landing page mockup:
- Provide wireframe structure with sections
- Suggest headline formulas and CTAs
- Include copy templates for each section
- Mark specific messaging and visuals as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('feedback') || title.includes('survey')) {
    return `For feedback collection:
- Provide survey questions template (5-7 questions)
- Suggest tools for collection
- Include response analysis framework
- Mark specific product-related questions as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('beta tester') || title.includes('recruit')) {
    return `For recruiting beta testers:
- Provide outreach message templates
- Suggest channels for recruitment
- Include screening criteria template
- Mark specific incentives and requirements as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('analyze') || title.includes('pattern')) {
    return `For analyzing feedback:
- Provide analysis framework (themes, priorities)
- Include scoring rubric
- Suggest visualization approaches
- Mark specific insights and conclusions as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('mvp') || title.includes('features')) {
    return `For defining MVP features:
- Provide prioritization matrix (MoSCoW or RICE)
- Suggest core vs nice-to-have framework
- Include feature validation checklist
- Mark specific feature details as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('problem') || title.includes('hypothesis')) {
    return `For problem validation:
- Provide problem statement template
- Include hypothesis testing framework
- Suggest validation experiments
- Mark specific assumptions and metrics as [FOUNDER TO COMPLETE]`;
  }
  
  if (title.includes('pitch') || title.includes('solution')) {
    return `For problem-solution pitch:
- Provide pitch deck outline
- Include elevator pitch formula
- Suggest storytelling structure
- Mark specific data points and examples as [FOUNDER TO COMPLETE]`;
  }
  
  // Default for any other task
  return `For this ${category} task:
- Provide a structured approach and framework
- Include templates and examples
- Suggest best practices
- Mark specific details requiring founder input as [FOUNDER TO COMPLETE]`;
}
