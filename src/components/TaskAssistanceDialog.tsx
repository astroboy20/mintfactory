import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useTaskAssistance } from "@/hooks/useTaskAssistance";
import { useSaveTaskNotes } from "@/hooks/useTaskSubmissions";
import { useToast } from "@/hooks/use-toast";
import {
  Sparkles,
  Loader2,
  Copy,
  Check,
  ArrowRight,
  Wand2,
  Save,
  Send,
} from "lucide-react";

interface TaskAssistanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: {
    id: string;
    title: string;
    description: string;
    category: string;
    ai_assistance?: string | null;
    founder_notes?: string | null;
  } | null;
  project: {
    id: string;
    name: string;
    description?: string;
    project_type: "new_idea" | "stuck_product";
  } | null;
  onComplete: () => void;
  onSubmitForReview: () => void;
}

export function TaskAssistanceDialog({
  open,
  onOpenChange,
  task,
  project,
  onComplete,
  onSubmitForReview,
}: TaskAssistanceDialogProps) {
  const [assistance, setAssistance] = useState<string | null>(null);
  const [founderNotes, setFounderNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const taskAssistance = useTaskAssistance();
  const saveNotes = useSaveTaskNotes();

  // Load existing notes when task changes
  useEffect(() => {
    if (task) {
      setAssistance(task.ai_assistance || null);
      setFounderNotes(task.founder_notes || "");
    }
  }, [task]);

  const handleGetAssistance = async () => {
    if (!task || !project) return;

    try {
      const result = await taskAssistance.mutateAsync({
        taskId: task.id,
        taskTitle: task.title,
        taskCategory: task.category,
        projectName: project.name,
        projectDescription: project.description,
        projectType: project.project_type,
      });
      setAssistance(result.assistance);
      
      // Auto-save the assistance
      await saveNotes.mutateAsync({
        taskId: task.id,
        projectId: project.id,
        aiAssistance: result.assistance,
        founderNotes: founderNotes || null,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to get assistance",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const handleSaveNotes = async () => {
    if (!task || !project) return;

    try {
      await saveNotes.mutateAsync({
        taskId: task.id,
        projectId: project.id,
        aiAssistance: assistance,
        founderNotes: founderNotes || null,
      });
      toast({
        title: "Notes saved!",
        description: "Your progress has been saved.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to save notes",
        description: "Please try again.",
      });
    }
  };

  const handleCopy = async () => {
    if (assistance) {
      await navigator.clipboard.writeText(assistance);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied to clipboard",
        description: "AI assistance content has been copied.",
      });
    }
  };

  const handleComplete = () => {
    onComplete();
    onOpenChange(false);
    setAssistance(null);
    setFounderNotes("");
    toast({
      title: "Task completed!",
      description: "Great work! Your Mint Score has been updated.",
    });
  };

  const handleSubmitForReview = async () => {
    if (!task || !project) return;
    
    // Save notes first
    await saveNotes.mutateAsync({
      taskId: task.id,
      projectId: project.id,
      aiAssistance: assistance,
      founderNotes: founderNotes || null,
    });
    
    onOpenChange(false);
    onSubmitForReview();
  };

  const handleClose = async () => {
    // Auto-save on close if there's content
    if (task && project && (assistance || founderNotes)) {
      try {
        await saveNotes.mutateAsync({
          taskId: task.id,
          projectId: project.id,
          aiAssistance: assistance,
          founderNotes: founderNotes || null,
        });
      } catch (e) {
        // Silent fail on auto-save
      }
    }
    onOpenChange(false);
    setAssistance(null);
    setFounderNotes("");
  };

  if (!task || !project) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{task.category}</Badge>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              <Sparkles className="w-3 h-3 mr-1" />
              AI Assisted
            </Badge>
          </div>
          <DialogTitle className="text-xl">{task.title}</DialogTitle>
          <DialogDescription>{task.description}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 flex flex-col gap-4">
          {!assistance ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Wand2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Let MintFactory Help</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                Our AI will complete approximately 60% of this task for you, providing templates, 
                frameworks, and specific content for <span className="font-medium text-foreground">{project.name}</span>.
                You'll then complete the remaining 40%.
              </p>
              <Button
                variant="hero"
                size="lg"
                onClick={handleGetAssistance}
                disabled={taskAssistance.isPending}
              >
                {taskAssistance.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating Assistance...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Get AI Assistance
                  </>
                )}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm text-muted-foreground">
                  AI ASSISTANCE (60% COMPLETE)
                </h4>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <Check className="w-4 h-4 mr-1" />
                  ) : (
                    <Copy className="w-4 h-4 mr-1" />
                  )}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>

              <ScrollArea className="flex-1 border rounded-lg p-4 bg-muted/30">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-sm">{assistance}</div>
                </div>
              </ScrollArea>

              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-muted-foreground">
                  YOUR NOTES (COMPLETE THE 40%)
                </h4>
                <Textarea
                  placeholder="Add your own research, fill in the [FOUNDER TO COMPLETE] sections, and document your findings..."
                  value={founderNotes}
                  onChange={(e) => setFounderNotes(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="flex justify-between gap-2 pt-2">
                <Button variant="outline" onClick={handleSaveNotes} disabled={saveNotes.isPending}>
                  {saveNotes.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Progress
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleClose}>
                    Close
                  </Button>
                  <Button variant="founder" onClick={handleSubmitForReview}>
                    <Send className="w-4 h-4 mr-2" />
                    Submit for Vetting
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
