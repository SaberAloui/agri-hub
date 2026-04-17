import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Droplets, Activity, ThermometerSun, AlertTriangle, AlertCircle, Loader2, CloudRain } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: summary, isLoading, isError } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (isError || !summary) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center text-muted-foreground">
          Failed to load dashboard summary.
        </div>
      </Layout>
    );
  }

  const kpis = [
    {
      title: "Active Sensors",
      value: `${summary.active_sensors}/${summary.total_sensors}`,
      description: "Devices currently online",
      icon: Activity,
      trend: "good",
    },
    {
      title: "Crop Health Score",
      value: `${summary.crop_health_score}/100`,
      description: "Based on NDVI & soil data",
      icon: ThermometerSun,
      trend: summary.crop_health_score > 80 ? "good" : "warning",
    },
    {
      title: "Last Rainfall",
      value: `${summary.last_rainfall_mm} mm`,
      description: "Past 24 hours",
      icon: CloudRain,
      trend: "neutral",
    },
    {
      title: "Next Irrigation",
      value: `In ${summary.next_irrigation_hours}h`,
      description: "Scheduled automation",
      icon: Droplets,
      trend: "neutral",
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
          <p className="text-muted-foreground">
            Monitoring {summary.acres_monitored.toLocaleString()} acres across your estate.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <Card key={kpi.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.title}
                </CardTitle>
                <kpi.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{kpi.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {kpi.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              {summary.recent_alerts && summary.recent_alerts.length > 0 ? (
                <div className="space-y-4">
                  {summary.recent_alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start gap-4 rounded-lg border p-4"
                    >
                      {alert.severity === "critical" || alert.severity === "high" ? (
                        <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-5 w-5 text-amber-500" />
                      )}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium leading-none">
                            {alert.message}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {new Date(alert.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{alert.sensor_name}</span>
                          <span>•</span>
                          <Badge variant={alert.severity === "critical" ? "destructive" : "secondary"} className="text-[10px]">
                            {alert.severity.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground border border-dashed rounded-lg">
                  No active alerts at this time. System is stable.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Gateway Connectivity</p>
                    <p className="text-xs text-muted-foreground">Main estate receiver</p>
                  </div>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-200">
                    ONLINE
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">API Sync</p>
                    <p className="text-xs text-muted-foreground">External data providers</p>
                  </div>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-200">
                    HEALTHY
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Weather Station</p>
                    <p className="text-xs text-muted-foreground">Local meteorological data</p>
                  </div>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-200">
                    SYNCED
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
