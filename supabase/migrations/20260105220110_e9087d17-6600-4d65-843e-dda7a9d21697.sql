-- Add columns to sprint_tasks for saving notes and AI assistance
ALTER TABLE public.sprint_tasks 
ADD COLUMN IF NOT EXISTS ai_assistance TEXT,
ADD COLUMN IF NOT EXISTS founder_notes TEXT,
ADD COLUMN IF NOT EXISTS submitted_for_review BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS review_status TEXT DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected', 'revision_needed')),
ADD COLUMN IF NOT EXISTS reviewer_feedback TEXT,
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE;

-- Create task_submissions table for MintFactory vetting workflow
CREATE TABLE IF NOT EXISTS public.task_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES public.sprint_tasks(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  founder_id UUID NOT NULL,
  ai_assistance TEXT,
  founder_notes TEXT,
  submission_content TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision_needed')),
  reviewer_feedback TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on task_submissions
ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;

-- Founders can view their own submissions
CREATE POLICY "Founders can view their own submissions"
ON public.task_submissions
FOR SELECT
USING (auth.uid() = founder_id);

-- Founders can create submissions
CREATE POLICY "Founders can create submissions"
ON public.task_submissions
FOR INSERT
WITH CHECK (auth.uid() = founder_id);

-- Founders can update their pending submissions
CREATE POLICY "Founders can update pending submissions"
ON public.task_submissions
FOR UPDATE
USING (auth.uid() = founder_id AND status = 'pending');

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_task_submissions_project ON public.task_submissions(project_id);
CREATE INDEX IF NOT EXISTS idx_task_submissions_status ON public.task_submissions(status);

-- Fix investor visibility: Allow investors to see projects with is_investor_unlocked = true
DROP POLICY IF EXISTS "Investors can view unlocked projects" ON public.projects;
CREATE POLICY "Investors can view unlocked projects"
ON public.projects
FOR SELECT
USING (is_investor_unlocked = true);

-- Create investor_interests table to track which investors are interested in which projects
CREATE TABLE IF NOT EXISTS public.investor_interests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  investor_id UUID NOT NULL,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  interest_level TEXT DEFAULT 'interested' CHECK (interest_level IN ('interested', 'highly_interested', 'contacted')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(investor_id, project_id)
);

-- Enable RLS on investor_interests
ALTER TABLE public.investor_interests ENABLE ROW LEVEL SECURITY;

-- Investors can manage their own interests
CREATE POLICY "Investors can view their interests"
ON public.investor_interests
FOR SELECT
USING (auth.uid() = investor_id);

CREATE POLICY "Investors can create interests"
ON public.investor_interests
FOR INSERT
WITH CHECK (auth.uid() = investor_id);

CREATE POLICY "Investors can update their interests"
ON public.investor_interests
FOR UPDATE
USING (auth.uid() = investor_id);

CREATE POLICY "Investors can delete their interests"
ON public.investor_interests
FOR DELETE
USING (auth.uid() = investor_id);

-- Founders can see interests in their projects
CREATE POLICY "Founders can view interests in their projects"
ON public.investor_interests
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.projects
  WHERE projects.id = investor_interests.project_id
  AND projects.founder_id = auth.uid()
));

-- Add trigger for updated_at on task_submissions
CREATE TRIGGER update_task_submissions_updated_at
BEFORE UPDATE ON public.task_submissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for task_submissions
ALTER PUBLICATION supabase_realtime ADD TABLE public.task_submissions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.investor_interests;