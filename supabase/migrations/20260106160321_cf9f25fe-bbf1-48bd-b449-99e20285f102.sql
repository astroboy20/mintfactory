-- Create RLS policy for admin to view all task submissions
CREATE POLICY "Admins can view all task submissions" 
ON public.task_submissions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  )
);

-- Create RLS policy for admin to update all task submissions
CREATE POLICY "Admins can update all task submissions" 
ON public.task_submissions 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  )
);

-- Create RLS policy for admin to view all sprint tasks
CREATE POLICY "Admins can view all sprint tasks" 
ON public.sprint_tasks 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  )
);

-- Create RLS policy for admin to update all sprint tasks (for approving submissions)
CREATE POLICY "Admins can update all sprint tasks" 
ON public.sprint_tasks 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  )
);

-- Create RLS policy for admin to view all projects
CREATE POLICY "Admins can view all projects" 
ON public.projects 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  )
);

-- Create RLS policy for admin to update all projects (for updating mint score)
CREATE POLICY "Admins can update all projects" 
ON public.projects 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  )
);