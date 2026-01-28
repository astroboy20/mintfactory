import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useAdminSubmissions, useReviewSubmission, AdminSubmission } from "@/hooks/useAdminSubmissions";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Loader2,
  User,
  Folder,
  Sparkles,
  MessageSquare,
  AlertTriangle,
} from "lucide-react";

export default function Admin() {
  const [selectedSubmission, setSelectedSubmission] = useState<AdminSubmission | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [reviewAction, setReviewAction] = useState<"approved" | "rejected" | "revision_needed" | null>(null);

  const { user, loading: authLoading } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole();
  const { data: submissions, isLoading: submissionsLoading } = useAdminSubmissions();
  const reviewSubmission = useReviewSubmission();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Filter submissions by status
  const pendingSubmissions = submissions?.filter(s => s.status === "pending") || [];
  const reviewedSubmissions = submissions?.filter(s => s.status !== "pending") || [];

  const handleReview = (submission: AdminSubmission, action: "approved" | "rejected" | "revision_needed") => {
    setSelectedSubmission(submission);
    setReviewAction(action);
    setFeedback("");
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedSubmission || !reviewAction) return;

    try {
      await reviewSubmission.mutateAsync({
        submissionId: selectedSubmission.id,
        taskId: selectedSubmission.task_id,
        projectId: selectedSubmission.project_id,
        status: reviewAction,
        feedback,
      });

      toast({
        title: `Submission ${reviewAction}!`,
        description: reviewAction === "approved" 
          ? "The task has been marked as completed and the founder's Mint Score has been updated."
          : reviewAction === "rejected"
          ? "The submission has been rejected."
          : "The founder has been asked to revise their work.",
      });

      setReviewDialogOpen(false);
      setSelectedSubmission(null);
      setReviewAction(null);
      setFeedback("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Review failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  // Loading state
  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    navigate("/auth");
    return null;
  }

  // Not admin - show access denied
  if (userRole?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 pb-12">
          <div className="container mx-auto px-4">
            <div className="max-w-md mx-auto text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-6">
                <Shield className="w-10 h-10 text-destructive" />
              </div>
              <h1 className="text-2xl font-display font-bold mb-4">Access Denied</h1>
              <p className="text-muted-foreground mb-6">
                You don't have permission to access the admin panel. This area is restricted to MintFactory administrators.
              </p>
              <Button onClick={() => navigate("/dashboard")}>
                Return to Dashboard
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
            <div>
              <Badge className="mb-2 bg-primary/10 text-primary border-primary/20">
                <Shield className="w-3 h-3 mr-1" />
                Admin Panel
              </Badge>
              <h1 className="text-3xl font-display font-bold mb-1">MintFactory Vetting</h1>
              <p className="text-muted-foreground">
                Review and vet founder task submissions to ensure quality and prevent gaming.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Card className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="font-semibold">{pendingSubmissions.length}</span>
                  <span className="text-muted-foreground text-sm">Pending</span>
                </div>
              </Card>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{pendingSubmissions.length}</p>
                  <p className="text-xs text-muted-foreground">Pending Review</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {submissions?.filter(s => s.status === "approved").length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Approved</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {submissions?.filter(s => s.status === "rejected").length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Rejected</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {submissions?.filter(s => s.status === "revision_needed").length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Revisions</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Submissions Tabs */}
          <Tabs defaultValue="pending">
            <TabsList className="mb-6">
              <TabsTrigger value="pending" className="gap-2">
                <Clock className="w-4 h-4" />
                Pending ({pendingSubmissions.length})
              </TabsTrigger>
              <TabsTrigger value="reviewed" className="gap-2">
                <FileCheck className="w-4 h-4" />
                Reviewed ({reviewedSubmissions.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending">
              {submissionsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : pendingSubmissions.length === 0 ? (
                <Card className="p-12 text-center">
                  <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
                  <p className="text-muted-foreground">No pending submissions to review.</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingSubmissions.map((submission) => (
                    <SubmissionCard
                      key={submission.id}
                      submission={submission}
                      onApprove={() => handleReview(submission, "approved")}
                      onReject={() => handleReview(submission, "rejected")}
                      onRequestRevision={() => handleReview(submission, "revision_needed")}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="reviewed">
              {submissionsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : reviewedSubmissions.length === 0 ? (
                <Card className="p-12 text-center">
                  <FileCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No reviewed submissions</h3>
                  <p className="text-muted-foreground">Reviewed submissions will appear here.</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {reviewedSubmissions.map((submission) => (
                    <SubmissionCard
                      key={submission.id}
                      submission={submission}
                      readOnly
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {reviewAction === "approved" && <CheckCircle2 className="w-5 h-5 text-green-500" />}
              {reviewAction === "rejected" && <XCircle className="w-5 h-5 text-red-500" />}
              {reviewAction === "revision_needed" && <RefreshCw className="w-5 h-5 text-orange-500" />}
              {reviewAction === "approved" && "Approve Submission"}
              {reviewAction === "rejected" && "Reject Submission"}
              {reviewAction === "revision_needed" && "Request Revision"}
            </DialogTitle>
            <DialogDescription>
              {reviewAction === "approved" && "This will mark the task as completed and update the founder's Mint Score."}
              {reviewAction === "rejected" && "The founder will be notified that their submission was rejected."}
              {reviewAction === "revision_needed" && "The founder will be asked to revise and resubmit their work."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {(reviewAction === "rejected" || reviewAction === "revision_needed") && (
              <Alert className="border-amber-500/30 bg-amber-500/5">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-sm">
                  Please provide constructive feedback to help the founder improve.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Feedback {reviewAction !== "approved" && "(Required)"}
              </label>
              <Textarea
                placeholder={
                  reviewAction === "approved"
                    ? "Optional: Add any positive feedback or suggestions..."
                    : reviewAction === "rejected"
                    ? "Explain why this submission was rejected..."
                    : "Explain what needs to be revised..."
                }
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={reviewAction === "approved" ? "default" : reviewAction === "rejected" ? "destructive" : "outline"}
              onClick={handleSubmitReview}
              disabled={
                reviewSubmission.isPending ||
                (reviewAction !== "approved" && !feedback.trim())
              }
            >
              {reviewSubmission.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {reviewAction === "approved" && <CheckCircle2 className="w-4 h-4 mr-2" />}
                  {reviewAction === "rejected" && <XCircle className="w-4 h-4 mr-2" />}
                  {reviewAction === "revision_needed" && <RefreshCw className="w-4 h-4 mr-2" />}
                  Confirm
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Submission Card Component
function SubmissionCard({
  submission,
  onApprove,
  onReject,
  onRequestRevision,
  readOnly = false,
}: {
  submission: AdminSubmission;
  onApprove?: () => void;
  onReject?: () => void;
  onRequestRevision?: () => void;
  readOnly?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  const getStatusBadge = () => {
    switch (submission.status) {
      case "approved":
        return <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case "revision_needed":
        return <Badge className="bg-orange-500/10 text-orange-600 border-orange-500/20"><RefreshCw className="w-3 h-3 mr-1" />Revision Needed</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="secondary">{submission.task?.category}</Badge>
              {getStatusBadge()}
            </div>
            <CardTitle className="text-lg">{submission.task?.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {submission.task?.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            {submission.founder?.full_name || submission.founder?.email || "Unknown"}
          </div>
          <div className="flex items-center gap-1">
            <Folder className="w-4 h-4" />
            {submission.project?.name || "Unknown Project"}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {submission.submitted_at ? new Date(submission.submitted_at).toLocaleDateString() : "N/A"}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className="mb-3"
        >
          {expanded ? "Hide Details" : "Show Details"}
        </Button>

        {expanded && (
          <div className="space-y-4 border-t pt-4">
            {submission.ai_assistance && (
              <div className="space-y-2">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI Assistance Provided
                </h4>
                <ScrollArea className="h-40 border rounded-lg p-3 bg-muted/30">
                  <div className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {submission.ai_assistance}
                  </div>
                </ScrollArea>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-founder" />
                Founder's Work
              </h4>
              <ScrollArea className="h-40 border rounded-lg p-3 bg-founder/5">
                <div className="whitespace-pre-wrap text-sm">
                  {submission.founder_notes || "No notes provided"}
                </div>
              </ScrollArea>
            </div>

            {submission.reviewer_feedback && (
              <div className="space-y-2">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Reviewer Feedback
                </h4>
                <div className="border rounded-lg p-3 bg-muted/30">
                  <p className="text-sm">{submission.reviewer_feedback}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {!readOnly && submission.status === "pending" && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t">
            <Button variant="outline" size="sm" onClick={onRequestRevision}>
              <RefreshCw className="w-4 h-4 mr-1" />
              Request Revision
            </Button>
            <Button variant="destructive" size="sm" onClick={onReject}>
              <XCircle className="w-4 h-4 mr-1" />
              Reject
            </Button>
            <Button variant="default" size="sm" onClick={onApprove} className="ml-auto">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Approve
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
