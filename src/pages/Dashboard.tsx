import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { MintScore } from "@/components/MintScore";
import { ProgressMilestone } from "@/components/ProgressMilestone";
import { SprintTask } from "@/components/SprintTask";
import { StatCard } from "@/components/StatCard";
import { ApplicationManagement } from "@/components/ApplicationManagement";
import { ProjectAnalytics } from "@/components/ProjectAnalytics";
import { TaskAssistanceDialog } from "@/components/TaskAssistanceDialog";
import { SubmitTaskDialog } from "@/components/SubmitTaskDialog";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import { InvestorInterestPanel } from "@/components/InvestorInterestPanel";
import { ChatPanel } from "@/components/ChatPanel";
import { ProjectOverview } from "@/components/ProjectOverview";
import { OnboardingTooltip } from "@/components/OnboardingTooltip";
import { SubmissionHistory } from "@/components/SubmissionHistory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateProjectDialog } from "@/components/CreateProjectDialog";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { useSprintTasks, useUpdateTaskStatus } from "@/hooks/useSprintTasks";
import { useGenerateTasks } from "@/hooks/useGenerateTasks";
import { useUserRole } from "@/hooks/useUserRole";
import { useUpdateProject } from "@/hooks/useUpdateProject";
import { useVettingNotifications } from "@/hooks/useVettingNotifications";
import { useToast } from "@/hooks/use-toast";
import {
  Rocket,
  Users,
  MessageSquare,
  TrendingUp,
  Clock,
  Lock,
  ExternalLink,
  ChevronRight,
  Loader2,
  Plus,
  Eye,
  ClipboardList,
  BarChart3,
  Sparkles,
  LayoutGrid,
  Info,
  History,
} from "lucide-react";

const milestones = [
  { id: "1", title: "Kickoff", description: "Project initiated", percentage: 0 },
  { id: "2", title: "Community", description: "Unlock testers", percentage: 70, unlocks: "Community Testing" },
  { id: "3", title: "Investors", description: "Unlock investors", percentage: 80, unlocks: "Investor Access" },
  { id: "4", title: "Export", description: "Export specs", percentage: 90, unlocks: "Vibecoding Export" },
];

interface SelectedTask {
  id: string;
  title: string;
  description: string;
  category: string;
}

export default function Dashboard() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [assistanceDialogOpen, setAssistanceDialogOpen] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);
  const [viewMode, setViewMode] = useState<"detail" | "overview">("detail");
  
  const { user, loading: authLoading } = useAuth();
  const { data: userRole } = useUserRole();
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const navigate = useNavigate();
  
  // Enable real-time vetting notifications
  useVettingNotifications();

  // Select first project by default
  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const currentProject = projects?.find(p => p.id === selectedProjectId);
  const { data: tasks, isLoading: tasksLoading } = useSprintTasks(selectedProjectId ?? undefined);
  const updateTaskStatus = useUpdateTaskStatus();
  const generateTasks = useGenerateTasks();
  const updateProject = useUpdateProject();
  const { toast } = useToast();

  const handleRegenerateTasks = async () => {
    if (!currentProject) return;
    
    try {
      await generateTasks.mutateAsync({
        projectId: currentProject.id,
        projectName: currentProject.name,
        projectDescription: currentProject.description || undefined,
        projectType: currentProject.project_type,
        category: currentProject.category || undefined,
      });
      toast({
        title: "Tasks regenerated!",
        description: "AI has created new personalized tasks for your project.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to regenerate tasks",
        description: "Please try again later.",
      });
    }
  };

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const completedTasks = tasks?.filter((t) => t.status === "completed").length ?? 0;
  const totalTasks = tasks?.length ?? 0;
  const currentProgress = currentProject?.mint_score ?? 0;

  const handleStartTask = (taskId: string) => {
    if (!selectedProjectId) return;
    updateTaskStatus.mutate({ 
      taskId, 
      status: "in_progress", 
      projectId: selectedProjectId 
    });
  };

  const handleCompleteTask = (taskId: string) => {
    if (!selectedProjectId) return;
    updateTaskStatus.mutate({ 
      taskId, 
      status: "completed", 
      projectId: selectedProjectId
    });
  };

  const handleGetHelp = (task: SelectedTask) => {
    setSelectedTask(task);
    setAssistanceDialogOpen(true);
    // Also start the task if it's pending
    if (!selectedProjectId) return;
    const currentTask = tasks?.find(t => t.id === task.id);
    if (currentTask?.status === "pending") {
      updateTaskStatus.mutate({ 
        taskId: task.id, 
        status: "in_progress", 
        projectId: selectedProjectId 
      });
    }
  };

  const handleAssistanceComplete = () => {
    if (selectedTask && selectedProjectId) {
      updateTaskStatus.mutate({ 
        taskId: selectedTask.id, 
        status: "completed", 
        projectId: selectedProjectId 
      });
    }
  };

  // Show loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Founder";
  const roleLabel = userRole?.role ? userRole.role.charAt(0).toUpperCase() + userRole.role.slice(1) : "Founder";

  // Show empty state if no projects
  if (!projectsLoading && (!projects || projects.length === 0)) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 pb-12">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Rocket className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-3xl font-display font-bold mb-4">Welcome to MintFactory!</h1>
              <p className="text-muted-foreground mb-8">
                You don't have any projects yet. Create your first project to start validating your idea
                and building your Mint Score.
              </p>
              <Button variant="hero" size="lg" onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-5 h-5 mr-2" />
                Create Your First Project
              </Button>
            </div>
          </div>
        </main>
        <CreateProjectDialog 
          open={createDialogOpen} 
          onOpenChange={setCreateDialogOpen}
          onSuccess={(id) => setSelectedProjectId(id)}
        />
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
              <Badge variant="founder" className="mb-2">{roleLabel} Dashboard</Badge>
              <h1 className="text-3xl font-display font-bold mb-1">Welcome back, {displayName}</h1>
              <p className="text-muted-foreground">
                {currentProgress < 70 
                  ? `Complete ${Math.max(0, 70 - currentProgress)}% more to unlock Community Testing.`
                  : currentProgress < 80
                  ? "Community Testing unlocked! Keep going to unlock Investor Access."
                  : "You're making amazing progress!"}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
              <MintScore score={currentProgress} size="lg" />
            </div>
          </div>

          {/* Project Selector with View Toggle */}
          {projects && projects.length > 0 && (
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex gap-2 overflow-x-auto pb-2 flex-1">
                {projects.map((project) => (
                  <Button
                    key={project.id}
                    variant={project.id === selectedProjectId ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      setViewMode("detail");
                    }}
                  >
                    {project.name}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {project.mint_score || 0}%
                    </Badge>
                  </Button>
                ))}
              </div>
              <Button
                variant={viewMode === "overview" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode(viewMode === "overview" ? "detail" : "overview")}
              >
                <LayoutGrid className="w-4 h-4 mr-1" />
                {viewMode === "overview" ? "Detail View" : "All Projects"}
              </Button>
            </div>
          )}

          {/* Projects Overview Mode */}
          {viewMode === "overview" && projects && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {projects.map((project) => (
                <ProjectOverview
                  key={project.id}
                  project={project}
                  selected={project.id === selectedProjectId}
                  onClick={() => {
                    setSelectedProjectId(project.id);
                    setViewMode("detail");
                  }}
                />
              ))}
            </div>
          )}

          {viewMode === "detail" && (
            <>
              {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Sprint Progress"
              value={`${completedTasks}/${totalTasks}`}
              change={totalTasks - completedTasks > 0 ? `${totalTasks - completedTasks} tasks remaining` : "All done!"}
              icon={<Rocket className="w-5 h-5" />}
            />
            <StatCard
              label="Mint Score"
              value={`${currentProgress}%`}
              change={currentProgress > 0 ? "Keep going!" : "Start tasks to earn"}
              changeType={currentProgress > 50 ? "positive" : undefined}
              icon={<Clock className="w-5 h-5" />}
            />
            <StatCard
              label="Community Views"
              value={currentProject?.is_community_unlocked ? "Active" : "0"}
              change={currentProgress >= 70 ? "Unlocked!" : "Unlocks at 70%"}
              icon={<Users className="w-5 h-5" />}
            />
            <StatCard
              label="Investor Interest"
              value={currentProject?.is_investor_unlocked ? "Active" : "0"}
              change={currentProgress >= 80 ? "Unlocked!" : "Unlocks at 80%"}
              icon={<TrendingUp className="w-5 h-5" />}
            />
          </div>

          {/* Progress Milestones */}
          <Card variant="elevated" className="mb-8 p-6">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-lg">Your Journey</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ProgressMilestone milestones={milestones} currentProgress={currentProgress} />
            </CardContent>
          </Card>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Sprint Tasks & Applications */}
            <div className="lg:col-span-2 space-y-4">
              <Tabs defaultValue="tasks">
                <div className="flex items-center justify-between mb-4">
                  <TabsList className="flex-wrap h-auto">
                    <TabsTrigger value="tasks" className="gap-2">
                      <Rocket className="w-4 h-4" />
                      Tasks
                    </TabsTrigger>
                    <TabsTrigger value="feedback" className="gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Feedback
                    </TabsTrigger>
                    <TabsTrigger value="investors" className="gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Investors
                    </TabsTrigger>
                    <TabsTrigger value="chat" className="gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Chat
                    </TabsTrigger>
                    <TabsTrigger value="applications" className="gap-2">
                      <ClipboardList className="w-4 h-4" />
                      Testers
                    </TabsTrigger>
                    <TabsTrigger value="analytics" className="gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Analytics
                    </TabsTrigger>
                    <TabsTrigger value="history" className="gap-2">
                      <History className="w-4 h-4" />
                      History
                    </TabsTrigger>
                  </TabsList>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRegenerateTasks}
                      disabled={generateTasks.isPending}
                    >
                      {generateTasks.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      <span className="ml-1 hidden sm:inline">
                        {generateTasks.isPending ? "Generating..." : "Regenerate"}
                      </span>
                    </Button>
                    <Badge variant="secondary">{currentProject?.stage || "Sprint"}</Badge>
                  </div>
                </div>

                <TabsContent value="tasks" className="mt-0">
                  {tasksLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : tasks && tasks.length > 0 ? (
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <SprintTask
                          key={task.id}
                          id={task.id}
                          title={task.title}
                          description={task.description || ""}
                          category={task.category}
                          status={task.status === "in_progress" ? "in-progress" : task.status as "pending" | "completed"}
                          estimatedTime={task.estimated_time || undefined}
                          submittedForReview={(task as any).submitted_for_review || false}
                          reviewStatus={(task as any).review_status as "pending" | "approved" | "rejected" | "revision_needed" | undefined}
                          onStart={() => handleStartTask(task.id)}
                          onComplete={() => handleCompleteTask(task.id)}
                          onGetHelp={() => handleGetHelp({
                            id: task.id,
                            title: task.title,
                            description: task.description || "",
                            category: task.category,
                          })}
                          onSubmitForReview={() => {
                            setSelectedTask({
                              id: task.id,
                              title: task.title,
                              description: task.description || "",
                              category: task.category,
                            });
                            setSubmitDialogOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <Card className="p-8 text-center">
                      <Rocket className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-2">No tasks yet for this project.</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Create a new project and AI will generate personalized tasks for you.
                      </p>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="feedback" className="mt-0">
                  {selectedProjectId && (
                    <FeedbackPanel projectId={selectedProjectId} />
                  )}
                </TabsContent>

                <TabsContent value="investors" className="mt-0">
                  {selectedProjectId && (
                    <InvestorInterestPanel projectId={selectedProjectId} />
                  )}
                </TabsContent>

                <TabsContent value="chat" className="mt-0">
                  {selectedProjectId && currentProject && (
                    <ChatPanel projectId={selectedProjectId} projectFounderId={currentProject.founder_id} />
                  )}
                </TabsContent>

                <TabsContent value="applications" className="mt-0">
                  {selectedProjectId && (
                    <ApplicationManagement projectId={selectedProjectId} />
                  )}
                </TabsContent>

                <TabsContent value="analytics" className="mt-0">
                  {selectedProjectId && (
                    <ProjectAnalytics projectId={selectedProjectId} />
                  )}
                </TabsContent>

                <TabsContent value="history" className="mt-0">
                  {selectedProjectId && (
                    <SubmissionHistory projectId={selectedProjectId} />
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Next Unlock */}
              <Card variant="founder" className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">
                      {currentProgress < 70 
                        ? "Next Unlock: Community Testing"
                        : currentProgress < 80
                        ? "Next Unlock: Investor Access"
                        : "Next Unlock: Vibecoding Export"}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {currentProgress < 70 
                        ? "Reach 70% to get feedback from real testers."
                        : currentProgress < 80
                        ? "Reach 80% to be visible to investors."
                        : "Reach 90% to export your validated specs."}
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ 
                            width: `${Math.min(100, (currentProgress / (currentProgress < 70 ? 70 : currentProgress < 80 ? 80 : 90)) * 100)}%` 
                          }}
                        />
                      </div>
                      <span className="text-primary font-medium">{currentProgress}%</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Project Settings */}
              <Card variant="default" className="p-5">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-muted-foreground" />
                  Project Settings
                </h3>
                <div className="space-y-4">
                  {/* Community Unlock Toggle */}
                  <OnboardingTooltip
                    content={
                      <div className="space-y-2">
                        <p className="font-semibold">🎯 Unlock Community Testing</p>
                        <p className="text-sm">
                          Complete tasks to reach <strong>70% Mint Score</strong>, then enable this toggle to make your project visible to testers.
                        </p>
                        <p className="text-xs opacity-80">
                          Testers will apply to test your product and provide valuable feedback.
                        </p>
                      </div>
                    }
                    storageKey="community_testing_tooltip"
                    side="left"
                    forceShow={currentProgress >= 70 && !currentProject?.is_community_unlocked}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-tester/10 flex items-center justify-center">
                          <Users className="w-4 h-4 text-tester" />
                        </div>
                        <div>
                          <span className="text-sm font-medium flex items-center gap-1">
                            Community Testing
                            {currentProgress < 70 && (
                              <Badge variant="outline" className="text-[10px] ml-1">70%</Badge>
                            )}
                          </span>
                          <p className="text-xs text-muted-foreground">
                            {currentProgress < 70 
                              ? `Reach 70% to unlock` 
                              : "Allow testers to apply"}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={currentProject?.is_community_unlocked ?? false}
                        disabled={currentProgress < 70}
                        onCheckedChange={(checked) => {
                          if (currentProject) {
                            updateProject.mutate({ 
                              projectId: currentProject.id, 
                              updates: { is_community_unlocked: checked } 
                            });
                            toast({
                              title: checked ? "Community testing enabled" : "Community testing disabled",
                              description: checked ? "Testers can now see and apply to your project." : "Your project is hidden from testers.",
                            });
                          }
                        }}
                      />
                    </div>
                  </OnboardingTooltip>

                  {/* Investor Unlock Toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-investor/10 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-investor" />
                      </div>
                      <div>
                        <span className="text-sm font-medium">Investor Visibility</span>
                        <p className="text-xs text-muted-foreground">Show to investors</p>
                      </div>
                    </div>
                    <Switch
                      checked={currentProject?.is_investor_unlocked ?? false}
                      disabled={currentProgress < 80}
                      onCheckedChange={(checked) => {
                        if (currentProject) {
                          updateProject.mutate({ 
                            projectId: currentProject.id, 
                            updates: { is_investor_unlocked: checked } 
                          });
                          toast({
                            title: checked ? "Investor visibility enabled" : "Investor visibility disabled",
                            description: checked ? "Your project is now visible to investors." : "Your project is hidden from investors.",
                          });
                        }
                      }}
                    />
                  </div>

                  {/* Auto-Accept Testers Toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-tester/10 flex items-center justify-center">
                        <Users className="w-4 h-4 text-tester" />
                      </div>
                      <div>
                        <span className="text-sm font-medium">Auto-Accept Testers</span>
                        <p className="text-xs text-muted-foreground">Auto approve applications</p>
                      </div>
                    </div>
                    <Switch
                      checked={(currentProject as any)?.auto_accept_testers ?? false}
                      disabled={!currentProject?.is_community_unlocked}
                      onCheckedChange={(checked) => {
                        if (currentProject) {
                          updateProject.mutate({ 
                            projectId: currentProject.id, 
                            updates: { auto_accept_testers: checked } 
                          });
                          toast({
                            title: checked ? "Auto-accept enabled" : "Auto-accept disabled",
                            description: checked ? "Tester applications will be automatically approved." : "You'll need to manually approve testers.",
                          });
                        }
                      }}
                    />
                  </div>
                </div>
              </Card>

              {/* Locked Features */}
              <Card variant="default" className="p-5">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-muted-foreground" />
                  Coming Up
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-tester/10 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4 text-tester" />
                      </div>
                      <span className="text-sm">Feedback Dashboard</span>
                    </div>
                    <Badge variant={currentProgress >= 70 ? "success" : "tester"}>
                      {currentProgress >= 70 ? "✓" : "70%"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-investor/10 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-investor" />
                      </div>
                      <span className="text-sm">Investor Access</span>
                    </div>
                    <Badge variant={currentProgress >= 80 ? "success" : "investor"}>
                      {currentProgress >= 80 ? "✓" : "80%"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <ExternalLink className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-sm">Vibecoding Export</span>
                    </div>
                    <Badge variant={currentProgress >= 90 ? "success" : "secondary"}>
                      {currentProgress >= 90 ? "✓" : "90%"}
                    </Badge>
                  </div>
                </div>
              </Card>

              {/* Smart Nudge */}
              {tasks && tasks.some(t => t.status === "in_progress") && (
                <Card variant="glow" className="p-5 bg-primary/5 border-primary/20">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <Rocket className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm mb-1">AI Suggestion</h4>
                      <p className="text-xs text-muted-foreground mb-3">
                        You have tasks in progress. Complete them to boost your Mint Score!
                      </p>
                      <Button variant="outline" size="sm">
                        View Tips
                        <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
          </>
          )}
        </div>
      </main>

      <CreateProjectDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen}
        onSuccess={(id) => setSelectedProjectId(id)}
      />

      <TaskAssistanceDialog
        open={assistanceDialogOpen}
        onOpenChange={setAssistanceDialogOpen}
        task={selectedTask ? {
          ...selectedTask,
          ai_assistance: tasks?.find(t => t.id === selectedTask.id)?.ai_assistance as string | null | undefined,
          founder_notes: tasks?.find(t => t.id === selectedTask.id)?.founder_notes as string | null | undefined,
        } : null}
        project={currentProject ? {
          id: currentProject.id,
          name: currentProject.name,
          description: currentProject.description || undefined,
          project_type: currentProject.project_type,
        } : null}
        onComplete={handleAssistanceComplete}
        onSubmitForReview={() => {
          if (selectedTask) {
            setSubmitDialogOpen(true);
          }
        }}
      />

      {selectedTask && selectedProjectId && currentProject && (
        <SubmitTaskDialog
          open={submitDialogOpen}
          onOpenChange={setSubmitDialogOpen}
          task={{
            id: selectedTask.id,
            title: selectedTask.title,
            category: selectedTask.category,
            ai_assistance: tasks?.find(t => t.id === selectedTask.id)?.ai_assistance as string | null | undefined,
            founder_notes: tasks?.find(t => t.id === selectedTask.id)?.founder_notes as string | null | undefined,
          }}
          projectId={selectedProjectId}
          projectName={currentProject.name}
          projectDescription={currentProject.description}
          onSuccess={() => {
            setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}
