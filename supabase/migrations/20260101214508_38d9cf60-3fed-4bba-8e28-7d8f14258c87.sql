-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only view their own notifications
CREATE POLICY "Users can view their own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Allow inserts for authenticated users (for triggers/functions)
CREATE POLICY "System can create notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Create function to notify founder on new application
CREATE OR REPLACE FUNCTION public.notify_on_new_application()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  project_name TEXT;
  founder_id UUID;
BEGIN
  -- Get project details
  SELECT name, projects.founder_id INTO project_name, founder_id
  FROM projects WHERE id = NEW.project_id;

  -- Create notification for founder
  INSERT INTO notifications (user_id, type, title, message, project_id)
  VALUES (
    founder_id,
    'application',
    'New Tester Application',
    'A tester has applied to test ' || project_name,
    NEW.project_id
  );

  RETURN NEW;
END;
$$;

-- Create trigger for new applications
CREATE TRIGGER on_new_application
AFTER INSERT ON public.test_applications
FOR EACH ROW
EXECUTE FUNCTION public.notify_on_new_application();

-- Create function to notify founder on new review
CREATE OR REPLACE FUNCTION public.notify_on_new_review()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  project_name TEXT;
  founder_id UUID;
BEGIN
  -- Get project details
  SELECT name, projects.founder_id INTO project_name, founder_id
  FROM projects WHERE id = NEW.project_id;

  -- Create notification for founder
  INSERT INTO notifications (user_id, type, title, message, project_id)
  VALUES (
    founder_id,
    'review',
    'New Review Submitted',
    'A tester submitted a review for ' || project_name,
    NEW.project_id
  );

  RETURN NEW;
END;
$$;

-- Create trigger for new reviews
CREATE TRIGGER on_new_review
AFTER INSERT ON public.test_reviews
FOR EACH ROW
EXECUTE FUNCTION public.notify_on_new_review();