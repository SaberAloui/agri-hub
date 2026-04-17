import { Layout } from "@/components/layout";
import { useGetBillingPlans, useGetCurrentSubscription } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, CreditCard, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function Billing() {
  const { data: plans, isLoading: loadingPlans } = useGetBillingPlans();
  const { data: sub, isLoading: loadingSub } = useGetCurrentSubscription();

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Billing & Subscription</h2>
          <p className="text-muted-foreground">
            Manage your Agrisense Pro plan and usage limits.
          </p>
        </div>

        {loadingSub ? (
          <Card className="animate-pulse h-40" />
        ) : sub ? (
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Current Plan: {sub.plan_name}</CardTitle>
                  <CardDescription className="text-primary/70 mt-1">
                    Billed {sub.billing_cycle} • Next charge on {new Date(sub.next_billing_date).toLocaleDateString()}
                  </CardDescription>
                </div>
                <Badge variant={sub.status === "active" ? "default" : "destructive"} className="text-sm">
                  {sub.status.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Sensor Usage</span>
                  <span className="font-medium">{sub.sensors_used} / {sub.sensors_limit}</span>
                </div>
                <Progress 
                  value={(sub.sensors_used / sub.sensors_limit) * 100} 
                  className="h-2"
                />
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Button variant="outline" className="gap-2">
                <CreditCard className="h-4 w-4" />
                Update Payment Method
              </Button>
            </CardFooter>
          </Card>
        ) : null}

        <div className="mt-12">
          <h3 className="text-xl font-bold mb-6">Available Plans</h3>
          
          <div className="grid gap-6 md:grid-cols-3">
            {loadingPlans ? (
              Array(3).fill(0).map((_, i) => (
                <Card key={i} className="animate-pulse h-[500px]" />
              ))
            ) : plans?.map((plan) => {
              const isCurrent = sub?.plan_id === plan.id;
              
              return (
                <Card 
                  key={plan.id} 
                  className={`flex flex-col relative ${plan.is_popular ? 'border-primary shadow-md' : ''} ${isCurrent ? 'bg-muted/50' : ''}`}
                >
                  {plan.is_popular && (
                    <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-2">
                      <Badge className="bg-primary text-primary-foreground shadow-sm">Popular</Badge>
                    </div>
                  )}
                  {isCurrent && (
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <Badge variant="secondary" className="bg-background border shadow-sm">Current Plan</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="mt-4 flex items-baseline text-4xl font-bold">
                      ${plan.price_monthly}
                      <span className="ml-1 text-sm font-medium text-muted-foreground">/mo</span>
                    </div>
                    <CardDescription className="mt-2">
                      Up to {plan.sensor_limit} sensors
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <ul className="space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm">
                          <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full" 
                      variant={isCurrent ? "outline" : (plan.is_popular ? "default" : "secondary")}
                      disabled={isCurrent}
                    >
                      {isCurrent ? "Current Plan" : "Upgrade"}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}
