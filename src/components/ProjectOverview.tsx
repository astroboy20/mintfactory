import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MintScore } from "@/components/MintScore";
import { useSprintTasks } from "@/hooks/useSprintTasks";
import { useTaskSubmissions } from "@/hooks/useTaskSubmissions";
import { useProjectInvestorInterests } from "@/hooks/useInvestorInterests";
import { useTestReviews } from "@/hooks/useTestReviews";
import { useTestApplications } from "@/hooks/useTestApplications";
import {
  Rocket,
  CheckCircle2,
  Clock,
  FileCheck,
  Users,
  TrendingUp,
  MessageSquare,
  Star,
} from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

interface ProjectOverviewProps {
  project: Tables<"projects">;
  onClick?: () => void;
  selected?: boolean;
}

export function ProjectOverview({ project, onClick, selected }: ProjectOverviewProps) {
  const { data: tasks } = useSprintTasks(project.id);
  const { data: submissions } = useTaskSubmissions(project.id);
  const { data: interests } = useProjectInvestorInterests(project.id);
  const { data: reviews } = useTestReviews(project.id);
  const { data: applications } = useTestApplications(project.id);

  const completedTasks = tasks?.filter((t) => t.status === "completed").length ?? 0;
  const totalTasks = tasks?.length ?? 0;
  const pendingSubmissions = submissions?.filter((s) => s.status === "pending").length ?? 0;
  const approvedSubmissions = submissions?.filter((s) => s.status === "approved").length ?? 0;
  const activeTesters = applications?.filter((a) => a.status === "accepted").length ?? 0;
  const totalReviews = reviews?.length ?? 0;
  const investorInterests = interests?.length ?? 0;

  const avgRating = reviews && reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  return (
    <Card
      className={`cursor-pointer transition-all hover:border-primary/50 ${
        selected ? "border-primary ring-2 ring-primary/20" : ""
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary" className="text-xs">
                {project.category || "Product"}
              </Badge>
              <Badge
                variant={project.stage === "sprint" ? "default" : "success"}
                className="text-xs"
              >
                {project.stage || "Sprint"}
              </Badge>
            </div>
            <CardTitle className="text-lg">{project.name}</CardTitle>
            {project.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {project.description}
              </p>
            )}
          </div>
          <MintScore score={project.mint_score || 0} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{project.progress_percentage || 0}%</span>
          </div>
          <Progress value={project.progress_percentage || 0} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">{completedTasks}/{totalTasks}</p>
              <p className="text-xs text-muted-foreground">Tasks Done</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <FileCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <p className="font-medium">{approvedSubmissions}/{pendingSubmissions + approvedSubmissions}</p>
              <p className="text-xs text-muted-foreground">Vetted</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-tester/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-tester" />
            </div>
            <div>
              <p className="font-medium">{activeTesters}</p>
              <p className="text-xs text-muted-foreground">Testers</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-investor/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-investor" />
            </div>
            <div>
              <p className="font-medium">{investorInterests}</p>
              <p className="text-xs text-muted-foreground">Interested</p>
            </div>
          </div>
        </div>

        {/* Feedback Summary */}
        {totalReviews > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <MessageSquare className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium">{totalReviews} Reviews</p>
            </div>
            {avgRating && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="font-medium">{avgRating}</span>
              </div>
            )}
          </div>
        )}

        {/* Unlock Status */}
        <div className="flex gap-2">
          {project.is_community_unlocked && (
            <Badge variant="tester" className="text-xs">
              <Users className="w-3 h-3 mr-1" />
              Community
            </Badge>
          )}
          {project.is_investor_unlocked && (
            <Badge variant="investor" className="text-xs">
              <TrendingUp className="w-3 h-3 mr-1" />
              Investors
            </Badge>
          )}
          {!project.is_community_unlocked && !project.is_investor_unlocked && (
            <Badge variant="secondary" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              In Progress
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
