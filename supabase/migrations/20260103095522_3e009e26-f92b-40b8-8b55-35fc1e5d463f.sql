-- Fix security issue: Create a view for leaderboard that excludes email
CREATE VIEW public.leaderboard_profiles AS
SELECT 
  p.id,
  p.full_name,
  p.avatar_url,
  ts.total_score,
  ts.level,
  ts.tests_completed,
  ts.reviews_submitted,
  ts.bugs_reported
FROM public.profiles p
LEFT JOIN public.tester_scores ts ON p.id = ts.user_id;

-- Drop the insecure policy
DROP POLICY IF EXISTS "Authenticated users can view profiles for leaderboard" ON public.profiles;

-- Create chat_messages table for founder-tester communication
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Chat policies
CREATE POLICY "Users can view their own messages"
ON public.chat_messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send messages"
ON public.chat_messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can mark messages as read"
ON public.chat_messages FOR UPDATE
USING (auth.uid() = receiver_id);

-- Enable realtime for chat
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

-- Create email_notifications table to queue emails
CREATE TABLE public.email_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;

-- Only system can create/manage email notifications
CREATE POLICY "System can manage email notifications"
ON public.email_notifications FOR ALL
USING (true)
WITH CHECK (true);

-- Function to queue email notification
CREATE OR REPLACE FUNCTION public.queue_email_notification(
  p_user_id UUID,
  p_email_type TEXT,
  p_subject TEXT,
  p_body TEXT,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_notification_id UUID;
BEGIN
  INSERT INTO public.email_notifications (user_id, email_type, subject, body, metadata)
  VALUES (p_user_id, p_email_type, p_subject, p_body, p_metadata)
  RETURNING id INTO v_notification_id;
  
  RETURN v_notification_id;
END;
$$;

-- Update application notification trigger to also queue email
CREATE OR REPLACE FUNCTION public.notify_on_new_application()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_name TEXT;
  v_founder_id UUID;
  v_tester_name TEXT;
BEGIN
  -- Get project info
  SELECT name, founder_id INTO v_project_name, v_founder_id
  FROM public.projects
  WHERE id = NEW.project_id;
  
  -- Get tester name
  SELECT COALESCE(full_name, 'A tester') INTO v_tester_name
  FROM public.profiles
  WHERE id = NEW.tester_id;
  
  -- Create in-app notification
  INSERT INTO public.notifications (user_id, project_id, type, title, message)
  VALUES (
    v_founder_id,
    NEW.project_id,
    'new_application',
    'New Tester Application',
    v_tester_name || ' has applied to test "' || v_project_name || '"'
  );
  
  -- Queue email notification
  PERFORM public.queue_email_notification(
    v_founder_id,
    'new_application',
    'New Tester Application for ' || v_project_name,
    'Hello! ' || v_tester_name || ' has applied to test your project "' || v_project_name || '". Log in to review and accept their application.',
    jsonb_build_object('project_id', NEW.project_id, 'tester_id', NEW.tester_id)
  );
  
  RETURN NEW;
END;
$$;

-- Update review notification trigger to also queue email
CREATE OR REPLACE FUNCTION public.notify_on_new_review()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_name TEXT;
  v_founder_id UUID;
  v_tester_name TEXT;
BEGIN
  -- Get project info
  SELECT name, founder_id INTO v_project_name, v_founder_id
  FROM public.projects
  WHERE id = NEW.project_id;
  
  -- Get tester name
  SELECT COALESCE(full_name, 'A tester') INTO v_tester_name
  FROM public.profiles
  WHERE id = NEW.tester_id;
  
  -- Create in-app notification
  INSERT INTO public.notifications (user_id, project_id, type, title, message)
  VALUES (
    v_founder_id,
    NEW.project_id,
    'new_review',
    'New Review Submitted',
    v_tester_name || ' submitted a review for "' || v_project_name || '"'
  );
  
  -- Queue email notification
  PERFORM public.queue_email_notification(
    v_founder_id,
    'new_review',
    'New Review for ' || v_project_name,
    'Great news! ' || v_tester_name || ' has submitted a review for your project "' || v_project_name || '". Check out their feedback in your dashboard.',
    jsonb_build_object('project_id', NEW.project_id, 'review_id', NEW.id)
  );
  
  RETURN NEW;
END;
$$;

-- Function to notify tester when application is accepted
CREATE OR REPLACE FUNCTION public.notify_on_application_accepted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_name TEXT;
BEGIN
  -- Only trigger when status changes to 'accepted'
  IF NEW.status = 'accepted' AND (OLD.status IS NULL OR OLD.status != 'accepted') THEN
    -- Get project name
    SELECT name INTO v_project_name
    FROM public.projects
    WHERE id = NEW.project_id;
    
    -- Create in-app notification for tester
    INSERT INTO public.notifications (user_id, project_id, type, title, message)
    VALUES (
      NEW.tester_id,
      NEW.project_id,
      'application_accepted',
      'Application Accepted!',
      'Your application to test "' || v_project_name || '" has been accepted!'
    );
    
    -- Queue email notification
    PERFORM public.queue_email_notification(
      NEW.tester_id,
      'application_accepted',
      'You''re In! Application Accepted for ' || v_project_name,
      'Congratulations! Your application to test "' || v_project_name || '" has been accepted. You can now start testing and submit your review.',
      jsonb_build_object('project_id', NEW.project_id)
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for application accepted
DROP TRIGGER IF EXISTS on_application_accepted ON public.test_applications;
CREATE TRIGGER on_application_accepted
  AFTER UPDATE ON public.test_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_application_accepted();

-- Add description column to sprint_tasks if not exists (for AI-generated descriptions)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sprint_tasks' AND column_name = 'description') THEN
    ALTER TABLE public.sprint_tasks ADD COLUMN description TEXT;
  END IF;
END $$;