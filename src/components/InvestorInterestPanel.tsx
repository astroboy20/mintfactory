import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useProjectInvestorInterests } from "@/hooks/useInvestorInterests";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  Loader2,
  Star,
  MessageCircle,
  CheckCircle,
} from "lucide-react";

interface InvestorInterestPanelProps {
  projectId: string;
}

export function InvestorInterestPanel({ projectId }: InvestorInterestPanelProps) {
  const { data: interests, isLoading } = useProjectInvestorInterests(projectId);

  // Get investor profiles
  const investorIds = interests?.map((i) => i.investor_id) ?? [];
  const { data: investorProfiles } = useQuery({
    queryKey: ["investor-profiles", investorIds],
    queryFn: async () => {
      if (investorIds.length === 0) return {};
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", investorIds);

      const profileMap: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      data?.forEach((p) => {
        profileMap[p.id] = { full_name: p.full_name, avatar_url: p.avatar_url };
      });
      return profileMap;
    },
    enabled: investorIds.length > 0,
  });

  const getInitials = (name: string | null) => {
    if (!name) return "I";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getInvestorName = (investorId: string) => {
    return investorProfiles?.[investorId]?.full_name || "Anonymous Investor";
  };

  const getInterestBadge = (level: string) => {
    switch (level) {
      case "highly_interested":
        return <Badge variant="investor" className="text-xs"><Star className="w-3 h-3 mr-1" />Highly Interested</Badge>;
      case "contacted":
        return <Badge variant="success" className="text-xs"><CheckCircle className="w-3 h-3 mr-1" />Contacted</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs">Interested</Badge>;
    }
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

  if (!interests || interests.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Investor Interest
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <TrendingUp className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No investor interest yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Reach 80% Mint Score to unlock investor visibility
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const highlyInterested = interests.filter((i) => i.interest_level === "highly_interested").length;
  const contacted = interests.filter((i) => i.interest_level === "contacted").length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Investor Interest
          </CardTitle>
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline">{interests.length} total</Badge>
            {highlyInterested > 0 && (
              <Badge variant="investor">{highlyInterested} hot</Badge>
            )}
            {contacted > 0 && (
              <Badge variant="success">{contacted} contacted</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-3">
            {interests.map((interest) => (
              <div
                key={interest.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card"
              >
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-investor/10 text-investor">
                    {getInitials(getInvestorName(interest.investor_id))}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{getInvestorName(interest.investor_id)}</span>
                    {getInterestBadge(interest.interest_level)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Interested since {new Date(interest.created_at).toLocaleDateString()}
                  </p>
                  {interest.notes && (
                    <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      {interest.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
