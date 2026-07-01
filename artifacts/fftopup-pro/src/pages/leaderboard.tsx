import { useGetLeaderboard } from "@workspace/api-client-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Crown, Medal } from "lucide-react";

export default function Leaderboard() {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly" | "alltime">("weekly");
  const { data: boardRes, isLoading } = useGetLeaderboard({ params: { period } });
  
  const leaderboard = boardRes?.data || [];
  
  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3, 50);

  const renderPodium = () => {
    if (top3.length === 0) return null;
    
    return (
      <div className="flex justify-center items-end gap-2 sm:gap-6 mb-12 mt-8">
        {/* 2nd Place */}
        {top3[1] && (
          <div className="flex flex-col items-center">
            <Avatar className="w-16 h-16 sm:w-20 sm:h-20 border-4 border-gray-300 shadow-lg shadow-gray-500/20 mb-[-10px] z-10 relative">
              <AvatarImage src={top3[1].userAvatar || ""} />
              <AvatarFallback className="bg-gray-800 text-gray-300">2</AvatarFallback>
            </Avatar>
            <div className="w-24 sm:w-32 h-24 sm:h-32 bg-gradient-to-t from-gray-800 to-gray-700 rounded-t-lg flex flex-col items-center justify-start pt-4 border border-gray-600/50">
              <Medal className="w-6 h-6 text-gray-300 mb-1" />
              <span className="font-bold text-white text-xs sm:text-sm truncate w-full text-center px-1">{top3[1].username}</span>
              <span className="text-[10px] text-gray-400">{top3[1].totalSpent} pts</span>
            </div>
          </div>
        )}
        
        {/* 1st Place */}
        {top3[0] && (
          <div className="flex flex-col items-center z-20">
            <Crown className="w-8 h-8 text-yellow-400 mb-2 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
            <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-4 border-yellow-400 shadow-xl shadow-yellow-500/30 mb-[-15px] z-10 relative">
              <AvatarImage src={top3[0].userAvatar || ""} />
              <AvatarFallback className="bg-gray-800 text-yellow-400">1</AvatarFallback>
            </Avatar>
            <div className="w-28 sm:w-36 h-32 sm:h-40 bg-gradient-to-t from-yellow-900/40 to-yellow-600/20 rounded-t-lg flex flex-col items-center justify-start pt-6 border border-yellow-500/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-yellow-400/5" />
              <span className="font-bold text-white text-sm sm:text-base truncate w-full text-center px-2 relative">{top3[0].username}</span>
              <span className="text-xs text-yellow-200 font-bold relative">{top3[0].totalSpent} pts</span>
            </div>
          </div>
        )}
        
        {/* 3rd Place */}
        {top3[2] && (
          <div className="flex flex-col items-center">
            <Avatar className="w-16 h-16 sm:w-20 sm:h-20 border-4 border-amber-600 shadow-lg shadow-amber-700/20 mb-[-10px] z-10 relative">
              <AvatarImage src={top3[2].userAvatar || ""} />
              <AvatarFallback className="bg-gray-800 text-amber-600">3</AvatarFallback>
            </Avatar>
            <div className="w-24 sm:w-32 h-20 sm:h-24 bg-gradient-to-t from-amber-900/80 to-amber-800/80 rounded-t-lg flex flex-col items-center justify-start pt-4 border border-amber-700/50">
              <Medal className="w-6 h-6 text-amber-600 mb-1" />
              <span className="font-bold text-white text-xs sm:text-sm truncate w-full text-center px-1">{top3[2].username}</span>
              <span className="text-[10px] text-amber-400/80">{top3[2].totalSpent} pts</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-white flex items-center justify-center gap-3 mb-4">
          <Trophy className="w-10 h-10 text-orange-500" />
          Top Spenders
        </h1>
        <p className="text-muted-foreground">Climb the ranks by topping up. Rewards distributed weekly.</p>
      </div>

      <Tabs defaultValue="weekly" onValueChange={(v) => setPeriod(v as any)} className="w-full flex flex-col items-center">
        <TabsList className="mb-8 bg-black/40 border border-white/10 p-1">
          <TabsTrigger value="daily" className="data-[state=active]:bg-orange-500">Daily</TabsTrigger>
          <TabsTrigger value="weekly" className="data-[state=active]:bg-orange-500">Weekly</TabsTrigger>
          <TabsTrigger value="monthly" className="data-[state=active]:bg-orange-500">Monthly</TabsTrigger>
          <TabsTrigger value="alltime" className="data-[state=active]:bg-orange-500">All Time</TabsTrigger>
        </TabsList>

        <div className="w-full">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">Loading ranks...</div>
          ) : (
            <>
              {renderPodium()}
              
              <div className="space-y-2">
                {rest.map((entry, i) => (
                  <Card key={entry.userId} className="bg-card/60 border-white/5 hover:bg-white/5 transition-colors">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-8 font-bold text-muted-foreground text-center">#{i + 4}</div>
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={entry.userAvatar || ""} />
                        <AvatarFallback className="bg-white/10">{entry.username?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 font-medium text-white truncate">{entry.username}</div>
                      <div className="font-bold text-orange-400 text-right">{entry.totalSpent} <span className="text-xs text-muted-foreground font-normal">pts</span></div>
                    </CardContent>
                  </Card>
                ))}
                {leaderboard.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">No data for this period yet.</div>
                )}
              </div>
            </>
          )}
        </div>
      </Tabs>
    </div>
  );
}
