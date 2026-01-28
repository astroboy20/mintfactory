import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { Trophy, Medal, Award, Bug, Star, CheckCircle, Loader2 } from "lucide-react";

const levelColors: Record<string, string> = {
  Rookie: "bg-muted text-muted-foreground",
  Apprentice: "bg-blue-500/10 text-blue-500",
  Rising: "bg-green-500/10 text-green-500",
  Pro: "bg-yellow-500/10 text-yellow-500",
  Expert: "bg-orange-500/10 text-orange-500",
  Elite: "bg-purple-500/10 text-purple-500",
  Legend: "bg-gradient-to-r from-yellow-500 to-orange-500 text-white",
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
  if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
  if (rank === 3) return <Award className="w-6 h-6 text-amber-600" />;
  return <span className="w-6 h-6 flex items-center justify-center text-muted-foreground font-bold">{rank}</span>;
};

const getAchievements = (entry: { tests_completed: number; reviews_submitted: number; bugs_reported: number }) => {
  const achievements = [];
  
  if (entry.tests_completed >= 50) achievements.push({ icon: CheckCircle, label: "Testing Master", color: "text-green-500" });
  else if (entry.tests_completed >= 20) achievements.push({ icon: CheckCircle, label: "Dedicated Tester", color: "text-green-400" });
  else if (entry.tests_completed >= 5) achievements.push({ icon: CheckCircle, label: "Active Tester", color: "text-green-300" });

  if (entry.bugs_reported >= 100) achievements.push({ icon: Bug, label: "Bug Hunter", color: "text-red-500" });
  else if (entry.bugs_reported >= 30) achievements.push({ icon: Bug, label: "Bug Finder", color: "text-red-400" });
  else if (entry.bugs_reported >= 10) achievements.push({ icon: Bug, label: "Bug Spotter", color: "text-red-300" });

  if (entry.reviews_submitted >= 50) achievements.push({ icon: Star, label: "Review Expert", color: "text-yellow-500" });
  else if (entry.reviews_submitted >= 20) achievements.push({ icon: Star, label: "Reviewer", color: "text-yellow-400" });
  
  return achievements;
};

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useLeaderboard(50);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="tester" className="mb-4">Tester Rankings</Badge>
            <h1 className="text-4xl font-display font-bold mb-4">Leaderboard</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Top testers ranked by MintScore. Earn points by testing products, submitting reviews, and reporting bugs.
            </p>
          </div>

          {/* Top 3 Podium */}
          {leaderboard && leaderboard.length >= 3 && (
            <div className="grid md:grid-cols-3 gap-4 mb-8 max-w-3xl mx-auto">
              {/* Second Place */}
              <div className="order-2 md:order-1">
                <Card className="border-gray-400/30 bg-gradient-to-b from-gray-400/5 to-transparent">
                  <CardContent className="pt-6 text-center">
                    <div className="relative inline-block mb-4">
                      <Avatar className="w-16 h-16 border-2 border-gray-400">
                        <AvatarImage src={leaderboard[1]?.profile?.avatar_url || undefined} />
                        <AvatarFallback>{leaderboard[1]?.profile?.full_name?.[0] || "T"}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        2
                      </div>
                    </div>
                    <h3 className="font-semibold truncate">{leaderboard[1]?.profile?.full_name || "Anonymous"}</h3>
                    <p className="text-2xl font-bold text-primary">{leaderboard[1]?.total_score?.toLocaleString()}</p>
                    <Badge className={levelColors[leaderboard[1]?.level || "Rookie"]}>{leaderboard[1]?.level}</Badge>
                  </CardContent>
                </Card>
              </div>

              {/* First Place */}
              <div className="order-1 md:order-2">
                <Card className="border-yellow-500/30 bg-gradient-to-b from-yellow-500/10 to-transparent relative">
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Trophy className="w-8 h-8 text-yellow-500" />
                  </div>
                  <CardContent className="pt-8 text-center">
                    <div className="relative inline-block mb-4">
                      <Avatar className="w-20 h-20 border-4 border-yellow-500">
                        <AvatarImage src={leaderboard[0]?.profile?.avatar_url || undefined} />
                        <AvatarFallback>{leaderboard[0]?.profile?.full_name?.[0] || "T"}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        1
                      </div>
                    </div>
                    <h3 className="font-semibold text-lg truncate">{leaderboard[0]?.profile?.full_name || "Anonymous"}</h3>
                    <p className="text-3xl font-bold text-primary">{leaderboard[0]?.total_score?.toLocaleString()}</p>
                    <Badge className={levelColors[leaderboard[0]?.level || "Rookie"]}>{leaderboard[0]?.level}</Badge>
                  </CardContent>
                </Card>
              </div>

              {/* Third Place */}
              <div className="order-3">
                <Card className="border-amber-600/30 bg-gradient-to-b from-amber-600/5 to-transparent">
                  <CardContent className="pt-6 text-center">
                    <div className="relative inline-block mb-4">
                      <Avatar className="w-16 h-16 border-2 border-amber-600">
                        <AvatarImage src={leaderboard[2]?.profile?.avatar_url || undefined} />
                        <AvatarFallback>{leaderboard[2]?.profile?.full_name?.[0] || "T"}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        3
                      </div>
                    </div>
                    <h3 className="font-semibold truncate">{leaderboard[2]?.profile?.full_name || "Anonymous"}</h3>
                    <p className="text-2xl font-bold text-primary">{leaderboard[2]?.total_score?.toLocaleString()}</p>
                    <Badge className={levelColors[leaderboard[2]?.level || "Rookie"]}>{leaderboard[2]?.level}</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Full Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle>All Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : leaderboard && leaderboard.length > 0 ? (
                <div className="space-y-2">
                  {leaderboard.map((entry, index) => {
                    const achievements = getAchievements(entry);
                    return (
                      <div
                        key={entry.id}
                        className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                          index < 3 ? "bg-primary/5" : "hover:bg-muted/50"
                        }`}
                      >
                        {/* Rank */}
                        <div className="w-10 flex justify-center">
                          {getRankIcon(index + 1)}
                        </div>

                        {/* Avatar & Name */}
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={entry.profile?.avatar_url || undefined} />
                          <AvatarFallback>{entry.profile?.full_name?.[0] || "T"}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium truncate">
                              {entry.profile?.full_name || "Anonymous Tester"}
                            </span>
                            <Badge className={`text-xs ${levelColors[entry.level || "Rookie"]}`}>
                              {entry.level}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{entry.tests_completed} tests</span>
                            <span>{entry.reviews_submitted} reviews</span>
                            <span>{entry.bugs_reported} bugs</span>
                          </div>
                        </div>

                        {/* Achievements */}
                        <div className="hidden md:flex items-center gap-1">
                          {achievements.slice(0, 3).map((achievement, i) => (
                            <div
                              key={i}
                              className="w-6 h-6 rounded-full bg-muted flex items-center justify-center"
                              title={achievement.label}
                            >
                              <achievement.icon className={`w-3 h-3 ${achievement.color}`} />
                            </div>
                          ))}
                        </div>

                        {/* Score */}
                        <div className="text-right">
                          <span className="text-lg font-bold text-primary">
                            {entry.total_score?.toLocaleString()}
                          </span>
                          <p className="text-xs text-muted-foreground">MintScore</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No testers on the leaderboard yet.</p>
                  <p className="text-sm">Be the first to earn MintScore!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
