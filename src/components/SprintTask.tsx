import { Check, Clock, ArrowRight, Sparkles, Send, FileCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SprintTaskProps {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "pending" | "in-progress" | "completed";
  estimatedTime?: string;
  submittedForReview?: boolean;
  reviewStatus?: "pending" | "approved" | "rejected" | "revision_needed";
  onStart?: () => void;
  onComplete?: () => void;
  onGetHelp?: () => void;
  onSubmitForReview?: () => void;
}

export function SprintTask({
  title,
  description,
  category,
  status,
  estimatedTime,
  submittedForReview,
  reviewStatus,
  onStart,
  onComplete,
  onGetHelp,
  onSubmitForReview,
}: SprintTaskProps) {
  const getReviewBadge = () => {
    if (!submittedForReview) return null;
    
    switch (reviewStatus) {
      case "approved":
        return <Badge variant="success" className="text-xs"><FileCheck className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive" className="text-xs">Rejected</Badge>;
      case "revision_needed":
        return <Badge variant="secondary" className="text-xs bg-amber-500/10 text-amber-600 border-amber-500/20">Revision Needed</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs"><Clock className="w-3 h-3 mr-1" />Under Review</Badge>;
    }
  };

  return (
    <Card
      variant={status === "completed" ? "founder" : "elevated"}
      className={cn(
        "group cursor-pointer",
        status === "completed" && "opacity-80"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Status indicator */}
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors",
              status === "completed"
                ? "bg-primary text-primary-foreground"
                : status === "in-progress"
                ? "bg-primary/20 border-2 border-primary"
                : "bg-muted border-2 border-border"
            )}
          >
            {status === "completed" && <Check className="w-4 h-4" />}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant="secondary" className="text-[10px]">
                {category}
              </Badge>
              {estimatedTime && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {estimatedTime}
                </span>
              )}
              {getReviewBadge()}
            </div>
            <h4
              className={cn(
                "font-medium text-sm mb-1",
                status === "completed" && "line-through text-muted-foreground"
              )}
            >
              {title}
            </h4>
            <p className="text-xs text-muted-foreground line-clamp-2">
              {description}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {status === "pending" && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={onGetHelp}
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  Get Help
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={onStart}
                >
                  Start
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </>
            )}
            {status === "in-progress" && !submittedForReview && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onGetHelp}
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  Get Help
                </Button>
                <Button 
                  variant="founder" 
                  size="sm" 
                  onClick={onSubmitForReview}
                >
                  <Send className="w-4 h-4 mr-1" />
                  Submit
                </Button>
              </>
            )}
            {status === "in-progress" && submittedForReview && reviewStatus === "pending" && (
              <Badge variant="secondary" className="text-xs">
                <Clock className="w-3 h-3 mr-1" />
                Awaiting Review
              </Badge>
            )}
            {status === "in-progress" && submittedForReview && reviewStatus === "revision_needed" && (
              <Button
                variant="outline"
                size="sm"
                onClick={onGetHelp}
              >
                <Sparkles className="w-4 h-4 mr-1" />
                Revise
              </Button>
            )}
            {status === "completed" && submittedForReview && reviewStatus === "approved" && (
              <Badge variant="success" className="text-xs">
                <Check className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
