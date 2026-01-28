import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { TesterScoreCard } from "@/components/TesterScoreCard";
import { RewardCard } from "@/components/RewardCard";
import { SubmitReviewDialog } from "@/components/SubmitReviewDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useTesterScore } from "@/hooks/useTesterScore";
import { useMyTestApplications, useAvailableProjectsForTesting, useApplyToTest } from "@/hooks/useTestApplications";
import { useRewards, useRedeemReward } from "@/hooks/useRewards";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Search,
  Rocket,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  Gift,
  FileSearch,
  Trophy,
  Star,
  TrendingUp,
} from "lucide-react";

export default function TesterDashboard() {
  const [reviewDialog, setReviewDialog] = useState<{
    open: boolean;
    applicationId: string;
    projectId: string;
    projectName: string;
  }>({ open: false, applicationId: "", projectId: "", projectName: "" });

  const { user, loading: authLoading } = useAuth();
  const { data: userRole } = useUserRole();
  const { data: testerScore, isLoading: scoreLoading } = useTesterScore();
  const { data: applications, isLoading: applicationsLoading } = useMyTestApplications();
  const { data: availableProjects, isLoading: projectsLoading } = useAvailableProjectsForTesting();
  const { data: rewards, isLoading: rewardsLoading } = useRewards();
  const applyToTest = useApplyToTest();
  const redeemReward = useRedeemReward();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleApply = async (projectId: string) => {
    try {
      await applyToTest.mutateAsync(projectId);
      toast({
        title: "Application Submitted!",
        description: "You'll be notified when you're accepted.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to apply. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRedeem = async (reward: { id: string; score_cost: number; name: string }) => {
    try {
      await redeemReward.mutateAsync({
        rewardId: reward.id,
        scoreCost: reward.score_cost,
      });
      toast({
        title: "Reward Redeemed!",
        description: `You've successfully redeemed ${reward.name}.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to redeem reward.",
        variant: "destructive",
      });
    }
  };

  const openReviewDialog = (applicationId: string, projectId: string, projectName: string) => {
    setReviewDialog({ open: true, applicationId, projectId, projectName });
  };

  if (authLoading || scoreLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Tester";
  const activeTests = applications?.filter(a => a.status === "in_progress" || a.status === "accepted") ?? [];
  const completedTests = applications?.filter(a => a.status === "completed") ?? [];
  const pendingApplications = applications?.filter(a => a.status === "applied") ?? [];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "outline" | "destructive"; icon: React.ReactNode }> = {
      applied: { variant: "secondary", icon: <Clock className="w-3 h-3" /> },
      accepted: { variant: "default", icon: <CheckCircle2 className="w-3 h-3" /> },
      in_progress: { variant: "default", icon: <Play className="w-3 h-3" /> },
      completed: { variant: "outline", icon: <CheckCircle2 className="w-3 h-3" /> },
      rejected: { variant: "destructive", icon: <XCircle className="w-3 h-3" /> },
    };
    const { variant, icon } = variants[status] ?? variants.applied;
    return (
      <Badge variant={variant} className="gap-1">
        {icon}
        {status.charAt(0).toUpperCase() + status.slice(1).replace("_", " ")}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
            <div>
              <Badge variant="tester" className="mb-2">Tester Dashboard</Badge>
              <h1 className="text-3xl font-display font-bold mb-1">Welcome back, {displayName}</h1>
              <p className="text-muted-foreground">
                Test products, earn MintScore, and redeem awesome rewards!
              </p>
            </div>
            {testerScore && <TesterScoreCard score={testerScore} compact />}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-tester/10 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-tester" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{testerScore?.total_score ?? 0}</p>
                  <p className="text-xs text-muted-foreground">MintScore</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedTests.length}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Play className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeTests.length}</p>
                  <p className="text-xs text-muted-foreground">Active Tests</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{testerScore?.level ?? "Rookie"}</p>
                  <p className="text-xs text-muted-foreground">Level</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="discover" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
              <TabsTrigger value="discover" className="gap-2">
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Discover</span>
              </TabsTrigger>
              <TabsTrigger value="active" className="gap-2">
                <Play className="w-4 h-4" />
                <span className="hidden sm:inline">Active</span>
                {activeTests.length > 0 && (
                  <Badge variant="secondary" className="ml-1">{activeTests.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <FileSearch className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </TabsTrigger>
              <TabsTrigger value="rewards" className="gap-2">
                <Gift className="w-4 h-4" />
                <span className="hidden sm:inline">Rewards</span>
              </TabsTrigger>
            </TabsList>

            {/* Discover Tab */}
            <TabsContent value="discover" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Available Projects</h2>
                <Badge variant="outline">{availableProjects?.length ?? 0} projects</Badge>
              </div>

              {projectsLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : availableProjects && availableProjects.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableProjects.map((project) => (
                    <Card key={project.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{project.name}</CardTitle>
                            {project.category && (
                              <Badge variant="outline" className="mt-1 text-xs">
                                {project.category}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10">
                            <Star className="w-3 h-3 text-primary fill-primary" />
                            <span className="text-xs font-medium">{project.mint_score}%</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {project.description || "No description available"}
                        </p>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            +50 pts base
                          </Badge>
                          <Button
                            size="sm"
                            onClick={() => handleApply(project.id)}
                            disabled={applyToTest.isPending}
                          >
                            {applyToTest.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Rocket className="w-4 h-4 mr-1" />
                                Apply
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Projects Available</h3>
                  <p className="text-muted-foreground">
                    Check back soon for new testing opportunities!
                  </p>
                </Card>
              )}

              {/* Pending Applications */}
              {pendingApplications.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4">Pending Applications</h3>
                  <div className="space-y-3">
                    {pendingApplications.map((app: any) => (
                      <Card key={app.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{app.project?.name ?? "Unknown Project"}</h4>
                            <p className="text-sm text-muted-foreground">
                              Applied {new Date(app.applied_at).toLocaleDateString()}
                            </p>
                          </div>
                          {getStatusBadge(app.status)}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Active Tests Tab */}
            <TabsContent value="active" className="space-y-4">
              <h2 className="text-xl font-semibold">Active Tests</h2>

              {applicationsLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : activeTests.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {activeTests.map((app: any) => (
                    <Card key={app.id} className="border-tester/30">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-lg">{app.project?.name ?? "Unknown Project"}</CardTitle>
                          {getStatusBadge(app.status)}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                          {app.project?.description || "No description"}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Started {new Date(app.accepted_at || app.applied_at).toLocaleDateString()}
                          </span>
                          <Button
                            size="sm"
                            onClick={() => openReviewDialog(app.id, app.project_id, app.project?.name ?? "Project")}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Submit Review
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <Play className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Active Tests</h3>
                  <p className="text-muted-foreground mb-4">
                    Apply to projects in the Discover tab to start testing!
                  </p>
                  <Button variant="outline">
                    <Search className="w-4 h-4 mr-2" />
                    Find Projects
                  </Button>
                </Card>
              )}
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Testing History</h2>
                <Badge variant="outline">{completedTests.length} completed</Badge>
              </div>

              {completedTests.length > 0 ? (
                <div className="space-y-3">
                  {completedTests.map((app: any) => (
                    <Card key={app.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          </div>
                          <div>
                            <h4 className="font-medium">{app.project?.name ?? "Unknown Project"}</h4>
                            <p className="text-sm text-muted-foreground">
                              Completed {new Date(app.completed_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary" className="text-tester">
                            +{app.score_earned ?? 0} pts
                          </Badge>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <FileSearch className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Completed Tests Yet</h3>
                  <p className="text-muted-foreground">
                    Complete your first test to see it here!
                  </p>
                </Card>
              )}
            </TabsContent>

            {/* Rewards Tab */}
            <TabsContent value="rewards" className="space-y-6">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Score Card */}
                <div className="lg:col-span-1">
                  {testerScore && <TesterScoreCard score={testerScore} />}
                </div>

                {/* Rewards Grid */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Redeem Rewards</h2>
                    <Badge variant="outline">{rewards?.length ?? 0} available</Badge>
                  </div>

                  {rewardsLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : rewards && rewards.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-4">
                      {rewards.map((reward) => (
                        <RewardCard
                          key={reward.id}
                          reward={reward}
                          userScore={testerScore?.total_score ?? 0}
                          onRedeem={handleRedeem}
                          isRedeeming={redeemReward.isPending}
                        />
                      ))}
                    </div>
                  ) : (
                    <Card className="p-12 text-center">
                      <Gift className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Rewards Available</h3>
                      <p className="text-muted-foreground">
                        Check back soon for new rewards!
                      </p>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <SubmitReviewDialog
        open={reviewDialog.open}
        onOpenChange={(open) => setReviewDialog({ ...reviewDialog, open })}
        applicationId={reviewDialog.applicationId}
        projectId={reviewDialog.projectId}
        projectName={reviewDialog.projectName}
      />
    </div>
  );
}
