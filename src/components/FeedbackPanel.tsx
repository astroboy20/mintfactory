import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTestReviews } from "@/hooks/useTestReviews";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import {
  MessageSquare,
  Star,
  Bug,
  Lightbulb,
  ThumbsUp,
  Loader2,
} from "lucide-react";

interface FeedbackPanelProps {
  projectId: string;
}

export function FeedbackPanel({ projectId }: FeedbackPanelProps) {
  const { data: reviews, isLoading } = useTestReviews(projectId);

  // Get tester profiles
  const testerIds = reviews?.map((r) => r.tester_id) ?? [];
  const { data: testerProfiles } = useQuery({
    queryKey: ["tester-profiles", testerIds],
    queryFn: async () => {
      if (testerIds.length === 0) return {};
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", testerIds);

      const profileMap: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      data?.forEach((p) => {
        profileMap[p.id] = { full_name: p.full_name, avatar_url: p.avatar_url };
      });
      return profileMap;
    },
    enabled: testerIds.length > 0,
  });

  const getInitials = (name: string | null) => {
    if (!name) return "T";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getTesterName = (testerId: string) => {
    return testerProfiles?.[testerId]?.full_name || "Anonymous Tester";
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Tester Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No feedback yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Unlock community testing to receive feedback from real users
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const avgRating = (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1);
  const avgUsability = (reviews.reduce((sum, r) => sum + (r.usability_score || 0), 0) / reviews.length).toFixed(1);
  const totalBugs = reviews.reduce((sum, r) => sum + (r.bugs_found?.length || 0), 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Tester Feedback
          </CardTitle>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="font-medium">{avgRating}</span>
            </div>
            <div className="flex items-center gap-1">
              <ThumbsUp className="w-4 h-4 text-primary" />
              <span className="font-medium">{avgUsability}/10</span>
            </div>
            <div className="flex items-center gap-1">
              <Bug className="w-4 h-4 text-red-500" />
              <span className="font-medium">{totalBugs}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="p-4 rounded-lg border bg-card"
              >
                <div className="flex items-start gap-3 mb-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-tester/10 text-tester">
                      {getInitials(getTesterName(review.tester_id))}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{getTesterName(review.tester_id)}</span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < (review.rating || 0)
                                ? "text-amber-500 fill-amber-500"
                                : "text-muted-foreground/30"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(review.created_at || "").toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Usability: {review.usability_score}/10
                  </Badge>
                </div>

                {review.feedback && (
                  <p className="text-sm mb-3">{review.feedback}</p>
                )}

                {review.bugs_found && review.bugs_found.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                      <Bug className="w-3 h-3" /> BUGS FOUND
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {review.bugs_found.map((bug, i) => (
                        <Badge key={i} variant="destructive" className="text-xs">
                          {bug}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {review.suggestions && (
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3" /> SUGGESTIONS
                    </p>
                    <p className="text-sm">{review.suggestions}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
