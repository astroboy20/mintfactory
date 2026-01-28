import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Bug, FileCheck, Zap } from "lucide-react";
import { TesterScore, getTesterLevelColor, getTesterLevelProgress } from "@/hooks/useTesterScore";
import { cn } from "@/lib/utils";

interface TesterScoreCardProps {
  score: TesterScore;
  compact?: boolean;
}

export function TesterScoreCard({ score, compact = false }: TesterScoreCardProps) {
  const levelProgress = getTesterLevelProgress(score.level ?? 'Rookie', score.total_score ?? 0);
  const progressPercent = Math.min(100, (levelProgress.current / levelProgress.next) * 100);

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-tester/10 to-primary/5 border border-tester/20">
        <div className="w-12 h-12 rounded-full bg-tester/20 flex items-center justify-center">
          <Trophy className="w-6 h-6 text-tester" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold">{score.total_score ?? 0}</span>
            <span className="text-sm text-muted-foreground">MintScore</span>
          </div>
          <Badge variant="secondary" className={cn("text-xs", getTesterLevelColor(score.level ?? 'Rookie'))}>
            {score.level}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <Card variant="tester" className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-tester" />
            Your MintScore
          </span>
          <Badge variant="secondary" className={cn("text-sm font-semibold", getTesterLevelColor(score.level ?? 'Rookie'))}>
            {score.level}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Score Display */}
        <div className="text-center py-4">
          <div className="text-5xl font-bold bg-gradient-to-r from-tester to-primary bg-clip-text text-transparent">
            {score.total_score ?? 0}
          </div>
          <p className="text-muted-foreground mt-1">Total MintScore</p>
        </div>

        {/* Level Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress to {levelProgress.nextLevel}</span>
            <span className="font-medium">{levelProgress.current} / {levelProgress.next}</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <FileCheck className="w-5 h-5 mx-auto mb-1 text-green-500" />
            <div className="text-xl font-bold">{score.tests_completed ?? 0}</div>
            <div className="text-xs text-muted-foreground">Tests Done</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <Star className="w-5 h-5 mx-auto mb-1 text-yellow-500" />
            <div className="text-xl font-bold">{score.reviews_submitted ?? 0}</div>
            <div className="text-xs text-muted-foreground">Reviews</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <Bug className="w-5 h-5 mx-auto mb-1 text-red-500" />
            <div className="text-xl font-bold">{score.bugs_reported ?? 0}</div>
            <div className="text-xs text-muted-foreground">Bugs Found</div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Zap className="w-4 h-4 text-tester" />
          <span>Earn more by testing projects and finding bugs!</span>
        </div>
      </CardContent>
    </Card>
  );
}
