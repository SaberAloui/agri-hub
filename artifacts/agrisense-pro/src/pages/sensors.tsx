import { Layout } from "@/components/layout";
import { useGetSensors, useGetSensorStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Battery, Signal, Search, Activity, WifiOff, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function Sensors() {
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const { data: stats } = useGetSensorStats();
  
  const { data: sensorsData, isLoading } = useGetSensors({
    type: filterType !== "all" ? (filterType as any) : undefined,
    status: filterStatus !== "all" ? (filterStatus as any) : undefined,
  });

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sensor Network</h2>
          <p className="text-muted-foreground">
            Manage and monitor your deployed IoT devices.
          </p>
        </div>

        {stats && (
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold">{stats.active_count}</p>
                  </div>
                  <Activity className="h-8 w-8 text-emerald-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Warning</p>
                    <p className="text-2xl font-bold">{stats.warning_count}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-amber-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Offline</p>
                    <p className="text-2xl font-bold">{stats.offline_count}</p>
                  </div>
                  <WifiOff className="h-8 w-8 text-destructive opacity-50" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Avg Battery</p>
                    <p className="text-2xl font-bold">{stats.avg_battery}%</p>
                  </div>
                  <Battery className="h-8 w-8 text-blue-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-lg border">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search sensors..." className="pl-9" />
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sensor Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="SOIL_MOISTURE">Soil Moisture</SelectItem>
                <SelectItem value="AIR_TEMPERATURE">Air Temperature</SelectItem>
                <SelectItem value="NITROGEN_FLUX">Nitrogen Flux</SelectItem>
                <SelectItem value="HUMIDITY">Humidity</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ONLINE">Online</SelectItem>
                <SelectItem value="WARNING">Warning</SelectItem>
                <SelectItem value="OFFLINE">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !sensorsData || sensorsData.items.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center text-muted-foreground border border-dashed rounded-lg bg-card/50">
            <Activity className="h-8 w-8 mb-2 opacity-20" />
            <p>No sensors found matching filters.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sensorsData.items.map((sensor) => (
              <Card key={sensor.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold">{sensor.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">{sensor.location} • Zone {sensor.zone}</p>
                    </div>
                    <Badge 
                      variant={
                        sensor.status === "ONLINE" ? "default" : 
                        sensor.status === "WARNING" ? "secondary" : "destructive"
                      }
                      className={
                        sensor.status === "ONLINE" ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-200" :
                        sensor.status === "WARNING" ? "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-200" :
                        ""
                      }
                    >
                      {sensor.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="flex items-end gap-1">
                      <span className="text-3xl font-bold tracking-tight">{sensor.value.toFixed(1)}</span>
                      <span className="text-sm font-medium text-muted-foreground mb-1">{sensor.unit}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{sensor.type.replace("_", " ")}</p>
                  </div>
                  
                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Battery className="h-3.5 w-3.5" />
                        <span>Battery</span>
                      </div>
                      <div className="flex items-center gap-2 w-24">
                        <Progress value={sensor.battery} className="h-1.5" />
                        <span className="font-medium w-8 text-right">{sensor.battery}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Signal className="h-3.5 w-3.5" />
                        <span>Signal</span>
                      </div>
                      <div className="flex items-center gap-2 w-24">
                        <Progress value={sensor.signal_strength} className="h-1.5" />
                        <span className="font-medium w-8 text-right">{sensor.signal_strength}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
