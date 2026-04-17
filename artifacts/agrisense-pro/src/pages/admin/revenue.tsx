import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { useGetAdminRevenue } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, Users, DollarSign, ArrowUpRight } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  Line,
  ComposedChart
} from "recharts";

export default function AdminRevenue() {
  const [months, setMonths] = useState(12);
  const { data: revenueData, isLoading } = useGetAdminRevenue({ months });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const totalRevenue = revenueData?.reduce((acc, curr) => acc + curr.revenue, 0) || 0;
  const totalNewUsers = revenueData?.reduce((acc, curr) => acc + curr.new_users, 0) || 0;
  const totalChurn = revenueData?.reduce((acc, curr) => acc + curr.churned_users, 0) || 0;
  
  const currentMonthRev = revenueData?.[revenueData.length - 1]?.revenue || 0;
  const prevMonthRev = revenueData?.[revenueData.length - 2]?.revenue || 0;
  const revGrowth = prevMonthRev ? ((currentMonthRev - prevMonthRev) / prevMonthRev) * 100 : 0;

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Revenue Analytics</h1>
            <p className="text-muted-foreground mt-1">Financial performance and growth metrics.</p>
          </div>
          
          <Select value={months.toString()} onValueChange={(v) => setMonths(Number(v))}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6">Last 6 Months</SelectItem>
              <SelectItem value="12">Last 12 Months</SelectItem>
              <SelectItem value="24">Last 24 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Period Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
              {isLoading ? (
                <div className="h-4 w-20 bg-muted animate-pulse mt-1"></div>
              ) : (
                <p className="text-xs text-muted-foreground mt-1">
                  Over selected {months} months
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">MoM Growth</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{revGrowth > 0 ? '+' : ''}{revGrowth.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                Comparing last 2 months
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Customers</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalNewUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Over selected period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customer Churn</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalChurn}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Net users: {totalNewUsers - totalChurn}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Chart */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue & Acquisition Trends</CardTitle>
            <CardDescription>Monthly recurring revenue vs new customer acquisition</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:p-6">
            <div className="h-[400px] w-full">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center bg-muted/20 rounded-md">
                  <div className="animate-pulse space-y-4 w-full px-8">
                    <div className="h-4 w-1/4 bg-muted rounded"></div>
                    <div className="h-64 w-full bg-muted rounded"></div>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={revenueData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      yAxisId="left"
                      tickFormatter={(value) => `$${value/1000}k`}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dx={-10}
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dx={10}
                    />
                    <RechartsTooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: number, name: string) => {
                        if (name === 'revenue') return [formatCurrency(value), 'Revenue'];
                        if (name === 'new_users') return [value, 'New Users'];
                        return [value, name];
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold', marginBottom: '8px' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }}/>
                    <Bar 
                      yAxisId="left" 
                      dataKey="revenue" 
                      name="revenue" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]} 
                      barSize={40}
                    />
                    <Line 
                      yAxisId="right" 
                      type="monotone" 
                      dataKey="new_users" 
                      name="new_users" 
                      stroke="hsl(var(--chart-3))" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: "hsl(var(--chart-3))" }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
