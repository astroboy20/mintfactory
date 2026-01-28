import { Navbar } from "@/components/Navbar";
import { RoleCard } from "@/components/RoleCard";
import { WaitlistForm } from "@/components/WaitlistForm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Rocket, 
  Users, 
  TrendingUp, 
  ArrowRight, 
  Zap, 
  Target, 
  CheckCircle2,
  Leaf,
  ExternalLink
} from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold mb-6 animate-slide-up">
              Where Ideas Get{" "}
              <span className="text-gradient-primary">Validated</span>
              <br />
              Before They Launch
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              MintFactory connects founders with real testers and investors. 
              Build with AI guidance, get community feedback at 70%, and access funding at 80%.
            </p>

            {/* Waitlist Form */}
            <div className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <WaitlistForm />
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-8 mt-12 animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-sm">No credit card required</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-sm">AI-powered guidance</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-sm">Export to vibecoding tools</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">How it works</Badge>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              From Idea to Funded Product
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A systematic approach to product validation that replaces guesswork with real data
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                step: "01",
                title: "Build",
                description: "Complete guided sprints with AI assistance to validate your idea",
                icon: <Zap className="w-6 h-6" />,
              },
              {
                step: "02",
                title: "Test",
                description: "At 70%, unlock real user testing from our community of testers",
                icon: <Users className="w-6 h-6" />,
              },
              {
                step: "03",
                title: "Iterate",
                description: "Refine your product based on authentic feedback and data",
                icon: <Target className="w-6 h-6" />,
              },
              {
                step: "04",
                title: "Fund",
                description: "At 80%, connect with investors who trust community-validated products",
                icon: <TrendingUp className="w-6 h-6" />,
              },
            ].map((item, index) => (
              <div
                key={item.step}
                className="relative group"
              >
                {index < 3 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-border to-transparent z-0" />
                )}
                <div className="relative bg-card border border-border rounded-xl p-6 hover:border-primary/40 transition-all duration-300 h-full">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <div className="text-xs text-primary font-mono mb-2">{item.step}</div>
                  <h3 className="text-lg font-display font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">For everyone</Badge>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              One Platform, Three Roles
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Whether you're building, testing, or investing - MintFactory has a place for you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <RoleCard
              title="Founder"
              description="Build your product with AI-powered guidance and unlock real users at key milestones."
              features={[
                "Sprint-based development",
                "AI task templates",
                "Community testing at 70%",
                "Investor access at 80%",
              ]}
              icon={<Rocket className="w-6 h-6" />}
              role="founder"
              cta="Start Building"
            />
            <RoleCard
              title="Tester"
              description="Get early access to innovative products and earn rewards for your valuable feedback."
              features={[
                "Early product access",
                "Earn tokens & rewards",
                "Shape future products",
                "Back promising ideas",
              ]}
              icon={<Users className="w-6 h-6" />}
              role="tester"
              cta="Start Testing"
            />
            <RoleCard
              title="Investor"
              description="Discover community-validated products with proven traction before they hit the market."
              features={[
                "Pre-vetted opportunities",
                "Real user data",
                "Community signals",
                "Direct founder access",
              ]}
              icon={<TrendingUp className="w-6 h-6" />}
              role="investor"
              cta="Explore Deals"
            />
          </div>
        </div>
      </section>

      {/* Integration Hub Teaser */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
            
            <div className="relative grid md:grid-cols-2 gap-8 items-center">
              <div>
                <Badge variant="success" className="mb-4">Coming Soon</Badge>
                <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
                  Export to Your Favorite Tools
                </h2>
                <p className="text-muted-foreground mb-6">
                  At 90% completion, export your validated requirements directly to vibecoding tools like Bolt.new, Lovable, Cursor, and more.
                </p>
                <Button variant="hero-outline">
                  Learn More
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-3 justify-center md:justify-end">
                {["Bolt.new", "Lovable", "Cursor", "Replit", "v0"].map((tool) => (
                  <div
                    key={tool}
                    className="px-4 py-2 bg-muted rounded-lg text-sm font-medium text-muted-foreground border border-border"
                  >
                    {tool}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Ready to Validate Your Idea?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8">
            Join thousands of founders who are building products with real community validation.
          </p>
          <Button variant="hero" size="xl">
            Join the Waitlist
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Leaf className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-bold">MintFactory</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 MintFactory. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <a href="#" className="hover:text-foreground transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
