-- Create test status enum
CREATE TYPE public.test_status AS ENUM ('applied', 'accepted', 'in_progress', 'completed', 'rejected');

-- Create reward type enum
CREATE TYPE public.reward_type AS ENUM ('cash', 'merch', 'internship', 'gift_card', 'exclusive_access', 'badge');

-- Create tester scores table to track tester MintScores
CREATE TABLE public.tester_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  total_score INTEGER DEFAULT 0,
  tests_completed INTEGER DEFAULT 0,
  reviews_submitted INTEGER DEFAULT 0,
  bugs_reported INTEGER DEFAULT 0,
  level TEXT DEFAULT 'Rookie',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id)
);

-- Create test applications table
CREATE TABLE public.test_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  tester_id UUID NOT NULL,
  status test_status DEFAULT 'applied',
  applied_at TIMESTAMPTZ DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  score_earned INTEGER DEFAULT 0,
  UNIQUE (project_id, tester_id)
);

-- Create test reviews table
CREATE TABLE public.test_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.test_applications(id) ON DELETE CASCADE,
  tester_id UUID NOT NULL,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  usability_score INTEGER CHECK (usability_score >= 1 AND usability_score <= 10),
  feedback TEXT,
  bugs_found TEXT[],
  suggestions TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create rewards catalog table
CREATE TABLE public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  reward_type reward_type NOT NULL,
  score_cost INTEGER NOT NULL,
  quantity_available INTEGER,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create redemptions table
CREATE TABLE public.reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  reward_id UUID NOT NULL REFERENCES public.rewards(id),
  score_spent INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  redeemed_at TIMESTAMPTZ DEFAULT now(),
  fulfilled_at TIMESTAMPTZ
);

-- Enable RLS on all tables
ALTER TABLE public.tester_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;

-- Tester scores policies
CREATE POLICY "Users can view their own tester score"
  ON public.tester_scores FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tester score"
  ON public.tester_scores FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tester score"
  ON public.tester_scores FOR UPDATE
  USING (auth.uid() = user_id);

-- Test applications policies
CREATE POLICY "Testers can view their own applications"
  ON public.test_applications FOR SELECT
  USING (auth.uid() = tester_id);

CREATE POLICY "Founders can view applications for their projects"
  ON public.test_applications FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = test_applications.project_id AND projects.founder_id = auth.uid()
  ));

CREATE POLICY "Testers can create applications"
  ON public.test_applications FOR INSERT
  WITH CHECK (auth.uid() = tester_id);

CREATE POLICY "Founders can update applications for their projects"
  ON public.test_applications FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = test_applications.project_id AND projects.founder_id = auth.uid()
  ));

CREATE POLICY "Testers can update their own applications"
  ON public.test_applications FOR UPDATE
  USING (auth.uid() = tester_id);

-- Test reviews policies
CREATE POLICY "Testers can view their own reviews"
  ON public.test_reviews FOR SELECT
  USING (auth.uid() = tester_id);

CREATE POLICY "Founders can view reviews for their projects"
  ON public.test_reviews FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = test_reviews.project_id AND projects.founder_id = auth.uid()
  ));

CREATE POLICY "Testers can create reviews"
  ON public.test_reviews FOR INSERT
  WITH CHECK (auth.uid() = tester_id);

-- Rewards policies (public read)
CREATE POLICY "Anyone can view active rewards"
  ON public.rewards FOR SELECT
  USING (is_active = true);

-- Redemptions policies
CREATE POLICY "Users can view their own redemptions"
  ON public.reward_redemptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create redemptions"
  ON public.reward_redemptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create triggers for updated_at
CREATE TRIGGER update_tester_scores_updated_at
  BEFORE UPDATE ON public.tester_scores
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to calculate tester level based on score
CREATE OR REPLACE FUNCTION public.get_tester_level(score INTEGER)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
BEGIN
  IF score >= 10000 THEN RETURN 'Legend';
  ELSIF score >= 5000 THEN RETURN 'Elite';
  ELSIF score >= 2500 THEN RETURN 'Expert';
  ELSIF score >= 1000 THEN RETURN 'Pro';
  ELSIF score >= 500 THEN RETURN 'Rising';
  ELSIF score >= 100 THEN RETURN 'Apprentice';
  ELSE RETURN 'Rookie';
  END IF;
END;
$$;

-- Seed some rewards
INSERT INTO public.rewards (name, description, reward_type, score_cost, quantity_available) VALUES
  ('$10 Gift Card', 'Redeem your MintScore for a $10 Amazon gift card', 'gift_card', 500, 100),
  ('$25 Gift Card', 'Redeem your MintScore for a $25 Amazon gift card', 'gift_card', 1000, 50),
  ('MintFactory T-Shirt', 'Exclusive MintFactory branded t-shirt', 'merch', 750, 200),
  ('MintFactory Hoodie', 'Premium MintFactory hoodie', 'merch', 1500, 100),
  ('Beta Tester Badge', 'Exclusive badge for your profile', 'badge', 100, NULL),
  ('Top Tester Badge', 'Awarded to elite testers', 'badge', 2500, NULL),
  ('Startup Internship', 'Get matched with a startup for an internship opportunity', 'internship', 5000, 20),
  ('Early Access Pass', 'Get early access to new features and products', 'exclusive_access', 300, NULL),
  ('$50 Cash Payout', 'Direct cash payment via PayPal', 'cash', 2000, 50),
  ('$100 Cash Payout', 'Direct cash payment via PayPal', 'cash', 3500, 25);

-- Policy for testers to view projects that are community unlocked
CREATE POLICY "Testers can view community unlocked projects"
  ON public.projects FOR SELECT
  USING (is_community_unlocked = true);