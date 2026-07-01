import { useGetLeaderboard } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AdminLeaderboard() {
  const { data: boardRes } = useGetLeaderboard({ params: { period: "alltime" } });
  const leaderboard = boardRes?.data || [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Leaderboard (All Time)</h1>

      <div className="rounded-md border border-white/10 bg-[#1a1a24]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="w-[100px]">Rank</TableHead>
              <TableHead>User</TableHead>
              <TableHead className="text-right">Total Points / Spent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.map((entry, index) => (
              <TableRow key={entry.userId} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-bold text-orange-500">#{index + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={entry.userAvatar || ""} />
                      <AvatarFallback className="bg-white/10">{entry.username?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{entry.username}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-bold text-white">
                  {entry.totalSpent} pts
                </TableCell>
              </TableRow>
            ))}
            {leaderboard.length === 0 && (
              <TableRow><TableCell colSpan={3} className="text-center py-8 text-white/50">No records found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
