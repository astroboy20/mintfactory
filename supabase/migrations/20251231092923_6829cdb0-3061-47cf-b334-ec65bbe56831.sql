-- Add auto_accept_testers column to projects table
ALTER TABLE public.projects 
ADD COLUMN auto_accept_testers boolean DEFAULT false;