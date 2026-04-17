import { useState } from "react";
import { format } from "date-fns";
import { AdminLayout } from "@/components/admin-layout";
import { useGetAdminActivity } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Activity, UserPlus, ShieldAlert, CreditCard, Box, LogIn, ArrowRightLeft } from "lucide-react";

export default function AdminActivity() {
  const [limit, setLimit] = useState(50);
  const { data: activities, isLoading } = useGetAdminActivity({ limit });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "user_created": return <UserPlus className="h-4 w-4 text-blue-500" />;
      case "user_suspended": return <ShieldAlert className="h-4 w-4 text-red-500" />;
      case "plan_changed": return <ArrowRightLeft className="h-4 w-4 text-amber-500" />;
      case "payment_success": return <CreditCard className="h-4 w-4 text-emerald-500" />;
      case "payment_failed": return <CreditCard className="h-4 w-4 text-red-500" />;
      case "sensor_added": return <Box className="h-4 w-4 text-indigo-500" />;
      case "login": return <LogIn className="h-4 w-4 text-slate-500" />;
      default: return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "user_created": return "bg-blue-500/10";
      case "user_suspended": return "bg-red-500/10";
      case "plan_changed": return "bg-amber-500/10";
      case "payment_success": return "bg-emerald-500/10";
      case "payment_failed": return "bg-red-500/10";
      case "sensor_added": return "bg-indigo-500/10";
      case "login": return "bg-slate-500/10";
      default: return "bg-muted";
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
            <p className="text-muted-foreground mt-1">Comprehensive record of all platform activities.</p>
          </div>
          
          <Select value={limit.toString()} onValueChange={(v) => setLimit(Number(v))}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select limit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="50">Last 50 events</SelectItem>
              <SelectItem value="100">Last 100 events</SelectItem>
              <SelectItem value="500">Last 500 events</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Event Stream</CardTitle>
            <CardDescription>Chronological list of platform events</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-start gap-4 animate-pulse">
                    <div className="h-10 w-10 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 w-3/4 bg-muted rounded" />
                      <div className="h-3 w-1/4 bg-muted rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activities?.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No activity records found.
              </div>
            ) : (
              <div className="relative border-l ml-5 space-y-8 pb-4">
                {activities?.map((activity) => (
                  <div key={activity.id} className="relative flex items-start gap-6 group">
                    <div className={`absolute -left-[1.35rem] flex h-10 w-10 items-center justify-center rounded-full border-4 border-card ${getActivityColor(activity.type)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 ml-6 pt-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-1">
                        <h4 className="text-sm font-semibold text-foreground">
                          {activity.message}
                        </h4>
                        <time className="text-xs text-muted-foreground shrink-0">
                          {format(new Date(activity.timestamp), "MMM d, yyyy 'at' h:mm a")}
                        </time>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        User: <span className="font-medium text-foreground">{activity.user_name}</span>
                      </p>
                      
                      {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                        <div className="mt-3 rounded-md bg-muted/50 p-3 text-xs font-mono text-muted-foreground overflow-x-auto">
                          <pre>{JSON.stringify(activity.metadata, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!isLoading && activities && activities.length >= limit && (
              <div className="mt-8 flex justify-center">
                <Button variant="outline" onClick={() => setLimit(l => l + 50)}>
                  Load More Events
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
