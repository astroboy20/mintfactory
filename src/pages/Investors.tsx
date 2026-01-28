import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MintScore } from "@/components/MintScore";
import { MintDeckDialog } from "@/components/MintDeckDialog";
import { StatCard } from "@/components/StatCard";
import { useInvestorProjects, type Project } from "@/hooks/useProjects";
import { useAddInvestorInterest, useMyInvestorInterests } from "@/hooks/useInvestorInterests";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  TrendingUp,
  Users,
  MessageSquare,
  ArrowUpRight,
  Star,
  Briefcase,
  Filter,
  ChevronRight,
  Sparkles,
  FileText,
  Loader2,
  Check,
} from "lucide-react";

export default function Investors() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [mintDeckOpen, setMintDeckOpen] = useState(false);
  
  const { user } = useAuth();
  const { data: projects, isLoading } = useInvestorProjects();
  const { data: myInterests } = useMyInvestorInterests();
  const addInterest = useAddInvestorInterest();
  const { toast } = useToast();

  const filteredProjects = projects?.filter(project => 
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const avgMintScore = projects && projects.length > 0
    ? Math.round(projects.reduce((sum, p) => sum + (p.mint_score || 0), 0) / projects.length)
    : 0;

  const handleViewMintDeck = (project: Project) => {
    setSelectedProject(project);
    setMintDeckOpen(true);
  };

  const handleConnect = async (projectId: string) => {
    try {
      await addInterest.mutateAsync({ projectId });
      toast({
        title: "Interest registered!",
        description: "The founder will see your interest in their project.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to register interest",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const isInterested = (projectId: string) => {
    return myInterests?.some(i => i.project_id === projectId);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <Badge variant="investor" className="mb-2">Investor Dashboard</Badge>
            <h1 className="text-3xl font-display font-bold mb-2">Discover Validated Opportunities</h1>
            <p className="text-muted-foreground">
              Products with real community engagement and proven traction.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Active Products"
              value={projects?.length?.toString() || "0"}
              change="Investor-ready"
              changeType="positive"
              icon={<Briefcase className="w-5 h-5" />}
            />
            <StatCard
              label="Avg. Mint Score"
              value={avgMintScore.toString()}
              change="Community validated"
              changeType="positive"
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <StatCard
              label="Min. Score"
              value="60+"
              change="Quality threshold"
              icon={<Star className="w-5 h-5" />}
            />
            <StatCard
              label="MintDeck"
              value="AI"
              change="Pitch decks available"
              icon={<FileText className="w-5 h-5" />}
            />
          </div>

          {/* Search */}
          <div className="flex gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products, categories, or descriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-muted/50 border-border"
              />
            </div>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>

          {/* Products List */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-semibold flex items-center gap-2">
                <Star className="w-5 h-5 text-investor" />
                Investor-Ready Products
              </h2>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredProjects.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Briefcase className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  {searchQuery ? "No matching products" : "No investor-ready products yet"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery 
                    ? "Try adjusting your search terms" 
                    : "Products with 60%+ Mint Score that are marked as investor-visible will appear here."}
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredProjects.map((project, index) => (
                  <Card
                    key={project.id}
                    variant="investor"
                    className="group cursor-pointer hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                        {/* Rank & Score */}
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-investor/10 flex items-center justify-center">
                            <span className="font-display font-bold text-investor">
                              #{index + 1}
                            </span>
                          </div>
                          <MintScore score={project.mint_score || 0} size="sm" />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-display font-semibold text-lg">{project.name}</h3>
                            {(project.mint_score || 0) >= 80 && (
                              <Sparkles className="w-4 h-4 text-investor" />
                            )}
                            {project.category && (
                              <Badge variant="secondary">{project.category}</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {project.project_type === "new_idea" ? "New Startup" : "Product Pivot"}
                          </p>
                          {project.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {project.description}
                            </p>
                          )}
                        </div>

                        {/* Progress Stats */}
                        <div className="flex items-center gap-6 text-sm">
                          <div className="text-center">
                            <div className="flex items-center justify-center gap-1 text-primary mb-1">
                              <TrendingUp className="w-4 h-4" />
                              <span className="font-medium">{project.progress_percentage || 0}%</span>
                            </div>
                            <span className="text-xs text-muted-foreground">Progress</span>
                          </div>
                          <div className="text-center">
                            <div className="flex items-center justify-center gap-1 text-investor mb-1">
                              <Star className="w-4 h-4" />
                              <span className="font-medium">{project.stage || "Sprint"}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">Stage</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            onClick={() => handleViewMintDeck(project)}
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            MintDeck
                          </Button>
                          {isInterested(project.id) ? (
                            <Button variant="outline" disabled className="shrink-0">
                              <Check className="w-4 h-4 mr-1" />
                              Interested
                            </Button>
                          ) : (
                            <Button 
                              variant="investor" 
                              className="shrink-0"
                              onClick={() => handleConnect(project.id)}
                              disabled={addInterest.isPending}
                            >
                              {addInterest.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-1" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4 mr-1" />
                              )}
                              Connect
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Info Banner */}
          <Card variant="glow" className="p-6 bg-investor/5 border-investor/20">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-investor/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-investor" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg mb-1">MintDeck - AI Pitch Decks</h3>
                  <p className="text-sm text-muted-foreground">
                    Every investor-ready product includes an AI-generated pitch deck with market analysis and projections.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>

      {/* MintDeck Dialog */}
      {selectedProject && (
        <MintDeckDialog
          open={mintDeckOpen}
          onOpenChange={setMintDeckOpen}
          project={selectedProject}
        />
      )}
    </div>
  );
}
