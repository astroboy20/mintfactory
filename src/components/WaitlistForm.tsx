import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, ArrowRight } from "lucide-react";

type Role = "founder" | "tester" | "investor";

export function WaitlistForm() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const navigate = useNavigate();

  const roles: { id: Role; label: string }[] = [
    { id: "founder", label: "Founder" },
    { id: "tester", label: "Tester" },
    { id: "investor", label: "Investor" },
  ];

  const handleGetStarted = () => {
    navigate("/auth");
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="space-y-4">
        {/* Role Selection */}
        <div>
          <p className="text-sm text-muted-foreground mb-2">I am a...</p>
          <div className="flex gap-2">
            {roles.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={cn(
                  "flex-1 py-2 px-4 rounded-lg border text-sm font-medium transition-all duration-200",
                  selectedRole === role.id
                    ? role.id === "founder"
                      ? "bg-founder/10 border-founder text-founder"
                      : role.id === "tester"
                      ? "bg-tester/10 border-tester text-tester"
                      : "bg-investor/10 border-investor text-investor"
                    : "bg-muted/50 border-border text-muted-foreground hover:border-primary/50"
                )}
              >
                {selectedRole === role.id && (
                  <Check className="w-3 h-3 inline-block mr-1" />
                )}
                {role.label}
              </button>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <Button 
          onClick={handleGetStarted} 
          variant="hero" 
          className="w-full"
          size="lg"
        >
          Get Started Free
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Join <span className="text-primary font-medium">2,400+</span> founders, testers, and investors already building
        </p>
      </div>
    </div>
  );
}
