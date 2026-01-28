import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star, Plus, X, Trophy } from "lucide-react";
import { useSubmitReview } from "@/hooks/useTestReviews";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface SubmitReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: string;
  projectId: string;
  projectName: string;
}

export function SubmitReviewDialog({
  open,
  onOpenChange,
  applicationId,
  projectId,
  projectName,
}: SubmitReviewDialogProps) {
  const [rating, setRating] = useState(0);
  const [usabilityScore, setUsabilityScore] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [bugs, setBugs] = useState<string[]>([]);
  const [newBug, setNewBug] = useState("");
  const [scoreEarned, setScoreEarned] = useState<number | null>(null);

  const submitReview = useSubmitReview();
  const { toast } = useToast();

  const handleAddBug = () => {
    if (newBug.trim()) {
      setBugs([...bugs, newBug.trim()]);
      setNewBug("");
    }
  };

  const handleRemoveBug = (index: number) => {
    setBugs(bugs.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please provide a rating before submitting.",
        variant: "destructive",
      });
      return;
    }

    try {
      const earned = await submitReview.mutateAsync({
        applicationId,
        projectId,
        rating,
        usabilityScore,
        feedback,
        bugsFound: bugs,
        suggestions,
      });

      setScoreEarned(earned);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    setScoreEarned(null);
    setRating(0);
    setUsabilityScore(5);
    setFeedback("");
    setSuggestions("");
    setBugs([]);
    onOpenChange(false);
  };

  if (scoreEarned !== null) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md">
          <div className="text-center py-8">
            <div className="w-20 h-20 rounded-full bg-tester/20 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Trophy className="w-10 h-10 text-tester" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Review Submitted!</h2>
            <p className="text-muted-foreground mb-6">
              Thank you for your valuable feedback
            </p>
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-tester/10 border border-tester/20">
              <span className="text-3xl font-bold text-tester">+{scoreEarned}</span>
              <span className="text-muted-foreground">MintScore</span>
            </div>
            <Button className="w-full mt-8" onClick={handleClose}>
              Continue Testing
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Review for {projectName}</DialogTitle>
          <DialogDescription>
            Share your feedback and earn MintScore!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Rating */}
          <div className="space-y-2">
            <Label>Overall Rating *</Label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "w-8 h-8 transition-colors",
                      star <= rating
                        ? "fill-yellow-500 text-yellow-500"
                        : "text-muted-foreground"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Usability Score */}
          <div className="space-y-2">
            <Label>Usability Score (1-10)</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setUsabilityScore(num)}
                  className={cn(
                    "w-8 h-8 rounded text-sm font-medium transition-colors",
                    num <= usabilityScore
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Feedback */}
          <div className="space-y-2">
            <Label>Detailed Feedback</Label>
            <Textarea
              placeholder="Share your experience with this product..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
            />
            {feedback.length > 100 && (
              <Badge variant="secondary" className="text-xs">
                +20 bonus points for detailed feedback!
              </Badge>
            )}
          </div>

          {/* Bugs Found */}
          <div className="space-y-2">
            <Label>Bugs Found (+10 pts each)</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Describe a bug..."
                value={newBug}
                onChange={(e) => setNewBug(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddBug()}
              />
              <Button type="button" variant="outline" onClick={handleAddBug}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {bugs.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {bugs.map((bug, index) => (
                  <Badge key={index} variant="outline" className="pr-1">
                    {bug}
                    <button
                      type="button"
                      onClick={() => handleRemoveBug(index)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Suggestions */}
          <div className="space-y-2">
            <Label>Improvement Suggestions</Label>
            <Textarea
              placeholder="How could this product be improved?"
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              rows={3}
            />
            {suggestions.length > 50 && (
              <Badge variant="secondary" className="text-xs">
                +15 bonus points for suggestions!
              </Badge>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitReview.isPending}>
            {submitReview.isPending && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            Submit Review
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
