import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, FileText, Download, Copy } from "lucide-react";
import type { Project } from "@/hooks/useProjects";

interface MintDeckDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
}

interface PitchSection {
  title: string;
  content: string;
}

interface PitchDeckData {
  sections?: PitchSection[];
  rawContent?: string;
  [key: string]: unknown;
}

export function MintDeckDialog({ open, onOpenChange, project }: MintDeckDialogProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [pitchDeck, setPitchDeck] = useState<PitchDeckData | null>(null);
  const { toast } = useToast();

  const generateMintDeck = async () => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-mintdeck", {
        body: { projectId: project.id },
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      setPitchDeck(data.pitchDeck);
      toast({
        title: "MintDeck Generated!",
        description: "Your AI-powered pitch deck is ready.",
      });
    } catch (error) {
      console.error("Error generating MintDeck:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate pitch deck. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    const content = formatPitchDeckAsText();
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied!",
      description: "Pitch deck content copied to clipboard.",
    });
  };

  const formatPitchDeckAsText = () => {
    if (!pitchDeck) return "";
    
    if (pitchDeck.rawContent) {
      return pitchDeck.rawContent;
    }

    // Handle sections array or object with numbered keys
    const sections = pitchDeck.sections || Object.values(pitchDeck).filter(
      (v): v is PitchSection => typeof v === "object" && v !== null && "title" in v && "content" in v
    );

    return sections.map((section) => `## ${section.title}\n\n${section.content}`).join("\n\n---\n\n");
  };

  const renderPitchDeck = () => {
    if (!pitchDeck) return null;

    if (pitchDeck.rawContent) {
      return (
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <pre className="whitespace-pre-wrap text-sm">{pitchDeck.rawContent}</pre>
        </div>
      );
    }

    // Handle sections array or object with numbered keys
    const sections = pitchDeck.sections || Object.values(pitchDeck).filter(
      (v): v is PitchSection => typeof v === "object" && v !== null && "title" in v && "content" in v
    );

    return (
      <div className="space-y-6">
        {sections.map((section, index) => (
          <div key={index} className="space-y-2">
            <h3 className="text-lg font-display font-semibold text-primary">
              {section.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {section.content}
            </p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-investor/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-investor" />
            </div>
            <div>
              <DialogTitle className="flex items-center gap-2">
                MintDeck
                <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  AI-Powered
                </span>
              </DialogTitle>
              <DialogDescription>
                {project.name} - Investor Pitch Deck
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {!pitchDeck ? (
          <div className="py-12 text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-investor/10 flex items-center justify-center">
              <FileText className="w-10 h-10 text-investor" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg mb-2">
                Generate Your Pitch Deck
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                MintDeck uses AI to create a professional investor pitch deck based on your project details and validation progress.
              </p>
            </div>
            <Button
              variant="investor"
              onClick={generateMintDeck}
              disabled={isGenerating}
              className="min-w-[200px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate MintDeck
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <ScrollArea className="h-[400px] pr-4">
              {renderPitchDeck()}
            </ScrollArea>
            
            <div className="flex gap-3 pt-4 border-t">
              <Button variant="outline" onClick={copyToClipboard} className="flex-1">
                <Copy className="w-4 h-4 mr-2" />
                Copy Content
              </Button>
              <Button
                variant="investor"
                onClick={() => {
                  setPitchDeck(null);
                  generateMintDeck();
                }}
                disabled={isGenerating}
                className="flex-1"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Regenerate
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
