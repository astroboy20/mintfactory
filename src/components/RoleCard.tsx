import { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RoleCardProps {
  title: string;
  description: string;
  features: string[];
  icon: ReactNode;
  role: "founder" | "tester" | "investor";
  cta: string;
  onClick?: () => void;
}

export function RoleCard({
  title,
  description,
  features,
  icon,
  role,
  cta,
  onClick,
}: RoleCardProps) {
  const roleStyles = {
    founder: {
      badge: "founder" as const,
      button: "founder" as const,
      card: "founder" as const,
      gradient: "text-gradient-founder",
      glow: "group-hover:glow-founder",
    },
    tester: {
      badge: "tester" as const,
      button: "tester" as const,
      card: "tester" as const,
      gradient: "text-gradient-tester",
      glow: "group-hover:glow-tester",
    },
    investor: {
      badge: "investor" as const,
      button: "investor" as const,
      card: "investor" as const,
      gradient: "text-gradient-investor",
      glow: "group-hover:glow-investor",
    },
  };

  const styles = roleStyles[role];

  return (
    <Card
      variant={styles.card}
      className={cn(
        "group p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1",
        styles.glow
      )}
      onClick={onClick}
    >
      <CardContent className="p-0">
        {/* Icon and Badge */}
        <div className="flex items-start justify-between mb-4">
          <div
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center",
              role === "founder" && "bg-founder/10 text-founder",
              role === "tester" && "bg-tester/10 text-tester",
              role === "investor" && "bg-investor/10 text-investor"
            )}
          >
            {icon}
          </div>
          <Badge variant={styles.badge}>{title}</Badge>
        </div>

        {/* Title */}
        <h3
          className={cn(
            "text-xl font-display font-bold mb-2",
            styles.gradient
          )}
        >
          {title}
        </h3>

        {/* Description */}
        <p className="text-muted-foreground text-sm mb-4">{description}</p>

        {/* Features */}
        <ul className="space-y-2 mb-6">
          {features.map((feature, index) => (
            <li
              key={index}
              className="flex items-center gap-2 text-sm text-foreground/80"
            >
              <div
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  role === "founder" && "bg-founder",
                  role === "tester" && "bg-tester",
                  role === "investor" && "bg-investor"
                )}
              />
              {feature}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Button variant={styles.button} className="w-full group/btn">
          {cta}
          <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
        </Button>
      </CardContent>
    </Card>
  );
}
