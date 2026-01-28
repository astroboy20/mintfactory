import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Milestone {
  id: string;
  title: string;
  description: string;
  percentage: number;
  unlocks?: string;
}

interface ProgressMilestoneProps {
  milestones: Milestone[];
  currentProgress: number;
}

export function ProgressMilestone({ milestones, currentProgress }: ProgressMilestoneProps) {
  return (
    <div className="relative">
      {/* Progress bar background */}
      <div className="absolute top-5 left-5 right-5 h-1 bg-muted rounded-full" />
      
      {/* Progress bar fill */}
      <div 
        className="absolute top-5 left-5 h-1 bg-gradient-primary rounded-full transition-all duration-1000"
        style={{ width: `calc(${Math.min(currentProgress, 100)}% - 40px)` }}
      />

      {/* Milestones */}
      <div className="relative flex justify-between">
        {milestones.map((milestone, index) => {
          const isCompleted = currentProgress >= milestone.percentage;
          const isCurrent = currentProgress >= milestone.percentage - 10 && currentProgress < milestone.percentage;
          
          return (
            <div
              key={milestone.id}
              className={cn(
                "flex flex-col items-center",
                index === 0 && "items-start",
                index === milestones.length - 1 && "items-end"
              )}
            >
              {/* Milestone marker */}
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                  isCompleted
                    ? "bg-primary border-primary text-primary-foreground"
                    : isCurrent
                    ? "bg-muted border-primary text-primary animate-pulse"
                    : "bg-muted border-border text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
              </div>

              {/* Milestone info */}
              <div className={cn(
                "mt-3 text-center max-w-[100px]",
                index === 0 && "text-left",
                index === milestones.length - 1 && "text-right"
              )}>
                <p className={cn(
                  "text-sm font-medium",
                  isCompleted ? "text-foreground" : "text-muted-foreground"
                )}>
                  {milestone.percentage}%
                </p>
                <p className={cn(
                  "text-xs mt-0.5",
                  isCompleted ? "text-foreground" : "text-muted-foreground"
                )}>
                  {milestone.title}
                </p>
                {milestone.unlocks && (
                  <p className={cn(
                    "text-xs mt-1",
                    isCompleted ? "text-primary" : "text-muted-foreground/60"
                  )}>
                    {isCompleted ? "✓ Unlocked" : `Unlocks: ${milestone.unlocks}`}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
