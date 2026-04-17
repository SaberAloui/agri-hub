import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { setAuthTokenGetter } from "@workspace/api-client-react";

import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Sensors from "@/pages/sensors";
import Analytics from "@/pages/analytics";
import Reports from "@/pages/reports";
import Billing from "@/pages/billing";

import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminUserDetail from "@/pages/admin/user-detail";
import AdminRevenue from "@/pages/admin/revenue";
import AdminActivity from "@/pages/admin/activity";

const queryClient = new QueryClient();

// Configure the API client to use the token from localStorage based on route
setAuthTokenGetter(() => {
  const path = window.location.pathname;
  if (path.startsWith('/admin') && path !== '/admin/login') {
    return localStorage.getItem("agrisense_admin_token");
  }
  return localStorage.getItem("agrisense_token");
});

function Router() {
  return (
    <Switch>
      {/* Regular Routes */}
      <Route path="/login" component={Login} />
      <Route path="/" component={Dashboard} />
      <Route path="/sensors" component={Sensors} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/reports" component={Reports} />
      <Route path="/billing" component={Billing} />

      {/* Admin Routes */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/users/:userId" component={AdminUserDetail} />
      <Route path="/admin/revenue" component={AdminRevenue} />
      <Route path="/admin/activity" component={AdminActivity} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
