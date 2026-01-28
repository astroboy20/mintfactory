import { useState, useEffect } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  storageKey: string;
  side?: "top" | "right" | "bottom" | "left";
  showOnce?: boolean;
  forceShow?: boolean;
}

export function OnboardingTooltip({
  children,
  content,
  storageKey,
  side = "right",
  showOnce = true,
  forceShow = false,
}: OnboardingTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (showOnce) {
      const wasDismissed = localStorage.getItem(`onboarding_${storageKey}`);
      if (wasDismissed) {
        setDismissed(true);
      } else if (forceShow) {
        setIsOpen(true);
      }
    } else if (forceShow) {
      setIsOpen(true);
    }
  }, [storageKey, showOnce, forceShow]);

  const handleDismiss = () => {
    setIsOpen(false);
    setDismissed(true);
    if (showOnce) {
      localStorage.setItem(`onboarding_${storageKey}`, "true");
    }
  };

  if (dismissed && !forceShow) {
    return <>{children}</>;
  }

  return (
    <Tooltip open={isOpen} onOpenChange={setIsOpen}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        className={cn(
          "max-w-xs p-4 bg-primary text-primary-foreground border-primary",
          "relative"
        )}
      >
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 text-primary-foreground/70 hover:text-primary-foreground"
        >
          <X className="w-3 h-3" />
        </button>
        <div className="pr-4">{content}</div>
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 w-full"
          onClick={handleDismiss}
        >
          Got it!
        </Button>
      </TooltipContent>
    </Tooltip>
  );
}
