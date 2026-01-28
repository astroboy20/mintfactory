import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Lock } from "lucide-react";
import { Reward, getRewardTypeIcon, getRewardTypeColor } from "@/hooks/useRewards";
import { cn } from "@/lib/utils";

interface RewardCardProps {
  reward: Reward;
  userScore: number;
  onRedeem: (reward: Reward) => void;
  isRedeeming?: boolean;
}

export function RewardCard({ reward, userScore, onRedeem, isRedeeming }: RewardCardProps) {
  const canAfford = userScore >= reward.score_cost;
  const isAvailable = reward.quantity_available === null || reward.quantity_available > 0;

  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-300 hover:shadow-lg",
      canAfford && isAvailable ? "hover:scale-[1.02]" : "opacity-75"
    )}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={cn(
            "w-14 h-14 rounded-xl flex items-center justify-center text-2xl border",
            getRewardTypeColor(reward.reward_type)
          )}>
            {getRewardTypeIcon(reward.reward_type)}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-semibold truncate">{reward.name}</h3>
              <Badge variant="outline" className="shrink-0">
                {reward.score_cost} pts
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {reward.description}
            </p>

            <div className="flex items-center justify-between">
              {reward.quantity_available !== null && (
                <span className="text-xs text-muted-foreground">
                  {reward.quantity_available} left
                </span>
              )}
              {reward.quantity_available === null && (
                <span className="text-xs text-muted-foreground">Unlimited</span>
              )}
              
              <Button
                size="sm"
                variant={canAfford && isAvailable ? "default" : "outline"}
                onClick={() => onRedeem(reward)}
                disabled={!canAfford || !isAvailable || isRedeeming}
              >
                {isRedeeming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : !canAfford ? (
                  <>
                    <Lock className="w-3 h-3 mr-1" />
                    {reward.score_cost - userScore} more
                  </>
                ) : !isAvailable ? (
                  "Sold Out"
                ) : (
                  "Redeem"
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
