import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateProject } from "@/hooks/useProjects";
import { useGenerateTasks } from "@/hooks/useGenerateTasks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Rocket, Sparkles } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type ProjectType = Database["public"]["Enums"]["project_type"];

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (projectId: string) => void;
}

export function CreateProjectDialog({ 
  open, 
  onOpenChange,
  onSuccess 
}: CreateProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [projectType, setProjectType] = useState<ProjectType>("new_idea");
  const [isGeneratingTasks, setIsGeneratingTasks] = useState(false);
  
  const createProject = useCreateProject();
  const generateTasks = useGenerateTasks();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        variant: "destructive",
        title: "Project name required",
        description: "Please enter a name for your project.",
      });
      return;
    }

    try {
      // Create project first
      const project = await createProject.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        category: category.trim() || null,
        project_type: projectType,
      });

      // Generate AI-powered tasks
      setIsGeneratingTasks(true);
      try {
        await generateTasks.mutateAsync({
          projectId: project.id,
          projectName: name.trim(),
          projectDescription: description.trim() || undefined,
          projectType: projectType,
          category: category.trim() || undefined,
        });
        
        toast({
          title: "Project created!",
          description: "AI has generated personalized tasks for your project.",
        });
      } catch (taskError) {
        console.error("Failed to generate AI tasks:", taskError);
        toast({
          title: "Project created!",
          description: "Default tasks were added. AI task generation will be available soon.",
        });
      }
      setIsGeneratingTasks(false);

      // Reset form
      setName("");
      setDescription("");
      setCategory("");
      setProjectType("new_idea");
      
      onOpenChange(false);
      onSuccess?.(project.id);
    } catch (error) {
      setIsGeneratingTasks(false);
      toast({
        variant: "destructive",
        title: "Failed to create project",
        description: "An error occurred. Please try again.",
      });
    }
  };

  const isPending = createProject.isPending || isGeneratingTasks;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle>Create New Project</DialogTitle>
              <DialogDescription>
                Start your validation journey
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name *</Label>
            <Input
              id="name"
              placeholder="My Awesome Product"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Description
              <span className="text-xs text-muted-foreground ml-2">(helps AI generate better tasks)</span>
            </Label>
            <Textarea
              id="description"
              placeholder="What problem does your product solve? Who is it for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              placeholder="e.g., SaaS, Mobile App, Marketplace"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectType">Project Type</Label>
            <Select 
              value={projectType} 
              onValueChange={(value) => setProjectType(value as ProjectType)}
              disabled={isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new_idea">🚀 New Idea - Validate from scratch</SelectItem>
                <SelectItem value="stuck_product">🔧 Stuck Product - Need a breakthrough</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* AI Badge */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">
              AI will generate personalized tasks based on your project
            </span>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="hero"
              className="flex-1"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {isGeneratingTasks ? "Generating Tasks..." : "Creating..."}
                </>
              ) : (
                "Create Project"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
