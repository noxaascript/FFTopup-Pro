import { useGetRevenueAnalytics, useGetUserAnalytics, useGetTransactionAnalytics, useGetPaymentMethodAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6'];

export default function AdminAnalytics() {
  const { data: revData } = useGetRevenueAnalytics({ params: { period: 'monthly' } });
  const { data: userData } = useGetUserAnalytics({ params: { period: 'monthly' } });
  const { data: txData } = useGetTransactionAnalytics({ params: { period: 'monthly' } });
  const { data: pmData } = useGetPaymentMethodAnalytics();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Analytics</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-[#1a1a24] border-white/10">
          <CardHeader>
            <CardTitle>Revenue (30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {revData && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} tickFormatter={(v)=>`$${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a24', borderColor: '#333' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a24] border-white/10">
          <CardHeader>
            <CardTitle>User Growth</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {userData && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={userData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a24', borderColor: '#333' }} />
                  <Line type="monotone" dataKey="newUsers" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a24] border-white/10">
          <CardHeader>
            <CardTitle>Transactions Volume</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {txData && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={txData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a24', borderColor: '#333' }} cursor={{fill: '#2a2a35'}} />
                  <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a24] border-white/10">
          <CardHeader>
            <CardTitle>Payment Methods Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {pmData && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pmData} dataKey="count" nameKey="methodName" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label>
                    {pmData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a24', borderColor: '#333' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
