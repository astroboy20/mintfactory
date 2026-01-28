import { useSubmissionHistory, SubmissionHistoryItem } from "@/hooks/useSubmissionHistory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formatDistanceToNow } from "date-fns";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ChevronDown,
  FileText,
  Sparkles,
  MessageSquare,
  Loader2,
  History,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SubmissionHistoryProps {
  projectId?: string;
}

const statusConfig: Record<string, { icon: React.ReactNode; label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  approved: {
    icon: <CheckCircle2 className="w-4 h-4" />,
    label: "Approved",
    variant: "default",
  },
  rejected: {
    icon: <XCircle className="w-4 h-4" />,
    label: "Rejected",
    variant: "destructive",
  },
  revision_needed: {
    icon: <AlertTriangle className="w-4 h-4" />,
    label: "Revision Needed",
    variant: "secondary",
  },
  pending: {
    icon: <Clock className="w-4 h-4" />,
    label: "Pending Review",
    variant: "outline",
  },
};

function SubmissionCard({ submission }: { submission: SubmissionHistoryItem }) {
  const [isOpen, setIsOpen] = useState(false);
  const status = submission.status || "pending";
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className={cn(
        "transition-all",
        status === "approved" && "border-primary/30 bg-primary/5",
        status === "rejected" && "border-destructive/30 bg-destructive/5",
        status === "revision_needed" && "border-amber-500/30 bg-amber-500/5"
      )}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-xs">
                    {submission.task?.category || "Task"}
                  </Badge>
                  {submission.project && (
                    <span className="text-xs text-muted-foreground">
                      {submission.project.name}
                    </span>
                  )}
                </div>
                <CardTitle className="text-base font-medium truncate">
                  {submission.task?.title || "Unknown Task"}
                </CardTitle>
                {submission.submitted_at && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Submitted {formatDistanceToNow(new Date(submission.submitted_at), { addSuffix: true })}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={config.variant} className="flex items-center gap-1">
                  {config.icon}
                  {config.label}
                </Badge>
                <ChevronDown className={cn(
                  "w-4 h-4 text-muted-foreground transition-transform",
                  isOpen && "rotate-180"
                )} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {submission.reviewer_feedback && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI Vetting Feedback
                </div>
                <div className={cn(
                  "p-3 rounded-lg text-sm",
                  status === "approved" && "bg-primary/10 border border-primary/20",
                  status === "rejected" && "bg-destructive/10 border border-destructive/20",
                  status === "revision_needed" && "bg-amber-500/10 border border-amber-500/20",
                  status === "pending" && "bg-muted"
                )}>
                  {submission.reviewer_feedback}
                </div>
              </div>
            )}

            {submission.founder_notes && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  Your Submission Notes
                </div>
                <div className="p-3 rounded-lg bg-muted text-sm text-muted-foreground">
                  {submission.founder_notes}
                </div>
              </div>
            )}

            {submission.ai_assistance && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <MessageSquare className="w-4 h-4 text-muted-foreground" />
                  AI Assistance Used
                </div>
                <ScrollArea className="h-24">
                  <div className="p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                    {submission.ai_assistance.slice(0, 500)}
                    {submission.ai_assistance.length > 500 && "..."}
                  </div>
                </ScrollArea>
              </div>
            )}

            {submission.reviewed_at && (
              <p className="text-xs text-muted-foreground">
                Reviewed {formatDistanceToNow(new Date(submission.reviewed_at), { addSuffix: true })}
              </p>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export function SubmissionHistory({ projectId }: SubmissionHistoryProps) {
  const { data: submissions, isLoading } = useSubmissionHistory(projectId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!submissions || submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <History className="w-12 h-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-medium mb-1">No submissions yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Complete tasks and submit them for AI vetting to see your submission history here.
        </p>
      </div>
    );
  }

  const stats = {
    total: submissions.length,
    approved: submissions.filter(s => s.status === "approved").length,
    pending: submissions.filter(s => !s.status || s.status === "pending").length,
    revisions: submissions.filter(s => s.status === "revision_needed").length,
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-xs text-muted-foreground">Total Submissions</div>
        </Card>
        <Card className="p-4 border-primary/30 bg-primary/5">
          <div className="text-2xl font-bold text-primary">{stats.approved}</div>
          <div className="text-xs text-muted-foreground">Approved</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-bold">{stats.pending}</div>
          <div className="text-xs text-muted-foreground">Pending</div>
        </Card>
        <Card className="p-4 border-amber-500/30 bg-amber-500/5">
          <div className="text-2xl font-bold text-amber-600">{stats.revisions}</div>
          <div className="text-xs text-muted-foreground">Need Revision</div>
        </Card>
      </div>

      {/* Submissions List */}
      <div className="space-y-3">
        {submissions.map((submission) => (
          <SubmissionCard key={submission.id} submission={submission} />
        ))}
      </div>
    </div>
  );
}
