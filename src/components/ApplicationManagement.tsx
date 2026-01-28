import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProjectApplications, useUpdateApplicationStatus } from "@/hooks/useApplicationManagement";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Loader2, User, Star, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ApplicationManagementProps {
  projectId: string;
}

const statusColors: Record<string, string> = {
  applied: "bg-blue-500/10 text-blue-500",
  accepted: "bg-green-500/10 text-green-500",
  rejected: "bg-red-500/10 text-red-500",
  in_progress: "bg-yellow-500/10 text-yellow-500",
  completed: "bg-primary/10 text-primary",
};

export function ApplicationManagement({ projectId }: ApplicationManagementProps) {
  const { data: applications, isLoading } = useProjectApplications(projectId);
  const updateStatus = useUpdateApplicationStatus();
  const { toast } = useToast();

  const handleAccept = async (applicationId: string) => {
    try {
      await updateStatus.mutateAsync({
        applicationId,
        status: "accepted",
        projectId,
      });
      toast({
        title: "Application accepted",
        description: "The tester can now start testing your project.",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to accept application.",
        variant: "destructive",
      });
    }
  };

  const handleReject = async (applicationId: string) => {
    try {
      await updateStatus.mutateAsync({
        applicationId,
        status: "rejected",
        projectId,
      });
      toast({
        title: "Application rejected",
        description: "The tester has been notified.",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to reject application.",
        variant: "destructive",
      });
    }
  };

  const pendingApplications = applications?.filter((a) => a.status === "applied") || [];
  const otherApplications = applications?.filter((a) => a.status !== "applied") || [];

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending Applications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Pending Applications</span>
            {pendingApplications.length > 0 && (
              <Badge variant="secondary">{pendingApplications.length}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingApplications.length > 0 ? (
            <div className="space-y-3">
              {pendingApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors"
                >
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={app.profile?.avatar_url || undefined} />
                    <AvatarFallback>
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium truncate">
                        {app.profile?.full_name || app.profile?.email || "Anonymous"}
                      </span>
                      {app.tester_score && (
                        <Badge variant="outline" className="text-xs">
                          {app.tester_score.level}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {app.tester_score && (
                        <>
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {app.tester_score.total_score} MintScore
                          </span>
                          <span>{app.tester_score.tests_completed} tests completed</span>
                        </>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(app.applied_at), { addSuffix: true })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReject(app.id)}
                      disabled={updateStatus.isPending}
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                    <Button
                      variant="founder"
                      size="sm"
                      onClick={() => handleAccept(app.id)}
                      disabled={updateStatus.isPending}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Accept
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <User className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>No pending applications</p>
              <p className="text-sm">Applications will appear here when testers apply.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Applications */}
      {otherApplications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Application History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {otherApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={app.profile?.avatar_url || undefined} />
                    <AvatarFallback>
                      <User className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <span className="font-medium truncate">
                      {app.profile?.full_name || app.profile?.email || "Anonymous"}
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Applied {formatDistanceToNow(new Date(app.applied_at), { addSuffix: true })}
                    </p>
                  </div>

                  <Badge className={statusColors[app.status || "applied"]}>
                    {app.status?.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
