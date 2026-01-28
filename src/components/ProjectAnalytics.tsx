import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useProjectAnalytics } from "@/hooks/useProjectAnalytics";
import { Loader2, Star, Users, Bug, MessageSquare, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ProjectAnalyticsProps {
  projectId: string;
}

export function ProjectAnalytics({ projectId }: ProjectAnalyticsProps) {
  const { data: analytics, isLoading } = useProjectAnalytics(projectId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!analytics) return null;

  const maxRatingCount = Math.max(...analytics.ratingDistribution.map((r) => r.count), 1);

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{analytics.totalReviews}</p>
              <p className="text-xs text-muted-foreground">Total Reviews</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{analytics.averageRating || "—"}</p>
              <p className="text-xs text-muted-foreground">Avg Rating</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{analytics.averageUsability || "—"}</p>
              <p className="text-xs text-muted-foreground">Usability Score</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-tester/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-tester" />
            </div>
            <div>
              <p className="text-2xl font-bold">{analytics.applicationStats.total}</p>
              <p className="text-xs text-muted-foreground">Testers</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              Rating Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.totalReviews > 0 ? (
              <div className="space-y-3">
                {analytics.ratingDistribution.reverse().map((item) => (
                  <div key={item.rating} className="flex items-center gap-3">
                    <div className="w-12 text-sm text-muted-foreground flex items-center gap-1">
                      {item.rating} <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                    </div>
                    <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-500 rounded-full transition-all duration-500"
                        style={{ width: `${(item.count / maxRatingCount) * 100}%` }}
                      />
                    </div>
                    <div className="w-8 text-sm text-muted-foreground text-right">
                      {item.count}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Star className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No ratings yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bug Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bug className="w-4 h-4 text-red-500" />
              Bug Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.bugCategories.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analytics.bugCategories.map((category) => (
                  <Badge
                    key={category.category}
                    variant="secondary"
                    className="text-sm py-1.5 px-3"
                  >
                    {category.category}
                    <span className="ml-2 bg-background/50 rounded-full px-2 py-0.5 text-xs">
                      {category.count}
                    </span>
                  </Badge>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Bug className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No bugs reported yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Application Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-tester" />
            Tester Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold">{analytics.applicationStats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-blue-500/10">
              <p className="text-2xl font-bold text-blue-500">{analytics.applicationStats.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-yellow-500/10">
              <p className="text-2xl font-bold text-yellow-500">{analytics.applicationStats.accepted}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-green-500/10">
              <p className="text-2xl font-bold text-green-500">{analytics.applicationStats.completed}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            Recent Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.recentFeedback.length > 0 ? (
            <div className="space-y-4">
              {analytics.recentFeedback.map((feedback) => (
                <div
                  key={feedback.id}
                  className="p-4 rounded-lg border border-border bg-muted/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {feedback.rating && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < feedback.rating!
                                  ? "fill-yellow-500 text-yellow-500"
                                  : "text-muted"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                      {feedback.usability_score && (
                        <Badge variant="outline" className="text-xs">
                          Usability: {feedback.usability_score}/10
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(feedback.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  {feedback.feedback && (
                    <p className="text-sm text-muted-foreground">{feedback.feedback}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No feedback yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
