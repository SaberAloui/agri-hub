import { Layout } from "@/components/layout";
import { useGetAnalyticsSummary, useGetYieldTrend, useGetZonePerformance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, TrendingDown, Map } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function Analytics() {
  const { data: summary, isLoading: loadingSummary } = useGetAnalyticsSummary();
  const { data: yieldData, isLoading: loadingYield } = useGetYieldTrend();
  const { data: zones, isLoading: loadingZones } = useGetZonePerformance();

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Analytics & Yield</h2>
          <p className="text-muted-foreground">
            Performance metrics, yield projections, and zone analysis.
          </p>
        </div>

        {loadingSummary ? (
          <div className="flex h-32 items-center justify-center bg-card border rounded-lg">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : summary ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground mb-1">Projected Yield</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{summary.projected_yield}</span>
                  <span className="text-sm text-muted-foreground">tons/ha</span>
                </div>
                <div className={`flex items-center text-xs mt-2 ${summary.projected_yield_change >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                  {summary.projected_yield_change >= 0 ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {Math.abs(summary.projected_yield_change)}% vs last season
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground mb-1">Water Efficiency</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{summary.water_efficiency}</span>
                  <span className="text-sm text-muted-foreground">%</span>
                </div>
                <div className={`flex items-center text-xs mt-2 ${summary.water_efficiency_change >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                  {summary.water_efficiency_change >= 0 ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {Math.abs(summary.water_efficiency_change)}% vs last month
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground mb-1">NDVI Index</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{summary.ndvi_index.toFixed(2)}</span>
                </div>
                <div className={`flex items-center text-xs mt-2 ${summary.ndvi_change >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                  {summary.ndvi_change >= 0 ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {Math.abs(summary.ndvi_change)}% avg change
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground mb-1">Soil Health</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{summary.soil_health_score}</span>
                  <span className="text-sm text-muted-foreground">/100</span>
                </div>
                <div className="flex items-center text-xs mt-2 text-muted-foreground">
                  Optimal range
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Yield Trend & Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingYield ? (
                <div className="h-[300px] flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : yieldData ? (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={yieldData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "8px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                        }} 
                      />
                      <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "12px" }} />
                      <Line 
                        type="monotone" 
                        dataKey="actual" 
                        name="Actual Yield" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3} 
                        dot={{ r: 4, strokeWidth: 2 }} 
                        activeDot={{ r: 6 }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="forecast" 
                        name="Forecast" 
                        stroke="hsl(var(--primary))" 
                        strokeOpacity={0.4}
                        strokeWidth={3} 
                        strokeDasharray="5 5" 
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5" />
                Zone Heatmap
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingZones ? (
                <div className="h-[300px] flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : zones ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-1 aspect-square">
                    {Array.from({ length: 16 }).map((_, i) => {
                      // Map to 4x4 grid (A1-D4)
                      const row = String.fromCharCode(65 + Math.floor(i / 4));
                      const col = (i % 4) + 1;
                      const zoneId = `${row}${col}`;
                      const zoneData = zones.find(z => z.zone_id === zoneId);
                      
                      // Calculate color based on value (0-100)
                      // Low: red, Med: yellow, High: green
                      let bgColor = "bg-muted";
                      if (zoneData) {
                        if (zoneData.value < 40) bgColor = "bg-destructive/80";
                        else if (zoneData.value < 70) bgColor = "bg-amber-400";
                        else bgColor = "bg-emerald-500";
                      }
                      
                      return (
                        <div 
                          key={zoneId} 
                          className={`${bgColor} rounded-sm flex items-center justify-center text-[10px] font-mono text-white/90 shadow-inner transition-opacity hover:opacity-80 cursor-pointer`}
                          title={zoneData ? `${zoneData.zone_name}: ${zoneData.value}` : zoneId}
                        >
                          {zoneId}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground px-2">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-destructive/80"></div> Action Req</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-400"></div> Monitor</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Optimal</div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
