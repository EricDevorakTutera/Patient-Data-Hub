import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import PatientDetails from "@/pages/patient-details";
import { Sidebar } from "@/components/Sidebar";
import AzureData from "@/pages/azure-data";
import AzureData2 from "@/pages/azure-data2";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/patients" component={Dashboard} />
      <Route path="/patients/:id" component={PatientDetails} />
      
      <Route path="/azure-data" component={AzureData} />
      <Route path="/azure-data2" component={AzureData2} />

      {/* Placeholder Routes for Nav Items */}
      <Route path="/appointments">
        <div className="flex h-screen bg-background">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center p-8 text-muted-foreground">
            Appointments module coming soon
          </div>
        </div>
      </Route>
      <Route path="/settings">
        <div className="flex h-screen bg-background">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center p-8 text-muted-foreground">
            System settings module coming soon
          </div>
        </div>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
