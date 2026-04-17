import { useRoute, Link } from "wouter";
import { format } from "date-fns";
import {
  useGetAdminUser,
  useGetAdminUserBilling,
  useUpdateAdminUser,
  getGetAdminUserQueryKey,
  getGetAdminUserBillingQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, User, Activity, CreditCard, Mail, Calendar, MapPin, CheckCircle2, XCircle, AlertCircle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminUserDetail() {
  const [, params] = useRoute("/admin/users/:userId");
  const userId = params?.userId || "";
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useGetAdminUser(userId, {
    query: {
      enabled: !!userId,
      queryKey: getGetAdminUserQueryKey(userId),
    }
  });

  const { data: billing, isLoading: billingLoading } = useGetAdminUserBilling(userId, {
    query: {
      enabled: !!userId,
      queryKey: getGetAdminUserBillingQueryKey(userId),
    }
  });

  const updateUser = useUpdateAdminUser();

  const handleStatusChange = (newStatus: "active" | "suspended") => {
    updateUser.mutate(
      {
        userId,
        data: { status: newStatus }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetAdminUserQueryKey(userId) });
          toast({ title: `User ${newStatus === 'active' ? 'activated' : 'suspended'}` });
        },
        onError: () => {
          toast({ title: "Failed to update user status", variant: "destructive" });
        }
      }
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-emerald-500/10 text-emerald-500";
      case "suspended": return "bg-red-500/10 text-red-500";
      case "pending": return "bg-amber-500/10 text-amber-500";
      default: return "";
    }
  };

  const getInvoiceStatusIcon = (status: string) => {
    switch (status) {
      case "paid": return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "failed": return <XCircle className="h-4 w-4 text-red-500" />;
      case "pending": return <AlertCircle className="h-4 w-4 text-amber-500" />;
      case "refunded": return <RefreshCw className="h-4 w-4 text-muted-foreground" />;
      default: return null;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);
  };

  if (userLoading || billingLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4 animate-pulse">
            <div className="h-8 w-8 bg-muted rounded-full"></div>
            <div className="h-8 w-48 bg-muted rounded"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-1 space-y-6">
              <div className="h-[300px] bg-muted rounded-xl animate-pulse"></div>
              <div className="h-[200px] bg-muted rounded-xl animate-pulse"></div>
            </div>
            <div className="col-span-2 space-y-6">
              <div className="h-[400px] bg-muted rounded-xl animate-pulse"></div>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!user) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
          <User className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-medium">User not found</h2>
          <Button asChild variant="outline">
            <Link href="/admin/users">Back to Users</Link>
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8">
            <Link href="/admin/users">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">User Profile</h1>
          <Badge variant="outline" className={getStatusColor(user.status)}>
            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
          </Badge>
          
          <div className="ml-auto flex gap-2">
            {user.status === "active" ? (
              <Button variant="destructive" onClick={() => handleStatusChange("suspended")} disabled={updateUser.isPending}>
                Suspend User
              </Button>
            ) : (
              <Button variant="default" onClick={() => handleStatusChange("active")} disabled={updateUser.isPending} className="bg-emerald-600 hover:bg-emerald-700">
                Activate User
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile & Stats */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <Avatar className="h-24 w-24">
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                      {user.avatar_initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-xl font-bold">{user.name}</h2>
                    <p className="text-sm text-muted-foreground">{user.role}</p>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{user.farm_name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Joined {format(new Date(user.created_at), "MMM d, yyyy")}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                    <span>Last login: {format(new Date(user.last_login), "MMM d, yyyy HH:mm")}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Platform Usage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">Active Sensors</div>
                  <div className="font-medium text-lg">{user.sensors_count}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">Monthly MRR</div>
                  <div className="font-medium text-lg text-emerald-600">{formatCurrency(user.monthly_revenue)}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Billing & Invoices */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Details</CardTitle>
                <CardDescription>Current plan and billing status</CardDescription>
              </CardHeader>
              <CardContent>
                {billing && (
                  <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Current Plan</div>
                      <div className="font-medium">{billing.plan_name}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Billing Cycle</div>
                      <div className="font-medium capitalize">{billing.billing_cycle}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Amount</div>
                      <div className="font-medium">{formatCurrency(billing.monthly_amount)} / mo</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Next Billing</div>
                      <div className="font-medium">{format(new Date(billing.next_billing_date), "MMM d, yyyy")}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Invoice History</CardTitle>
                <CardDescription>Past payments and charges</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billing?.invoices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                          No invoices found for this user.
                        </TableCell>
                      </TableRow>
                    ) : (
                      billing?.invoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">
                            {format(new Date(invoice.billing_date), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                          <TableCell>{invoice.plan_name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getInvoiceStatusIcon(invoice.status)}
                              <span className="capitalize text-sm">{invoice.status}</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
