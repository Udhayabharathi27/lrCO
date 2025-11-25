import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import Dashboard from "@/pages/dashboard";
import LRList from "@/pages/lr-list";
import CreateLR from "@/pages/create-lr";
import ViewLR from "@/pages/view-lr";
import VehicleMaster from "@/pages/vehicle-master";
import DriverMaster from "@/pages/driver-master";
import ConsignorMaster from "@/pages/consignor-master";
import ConsigneeMaster from "@/pages/consignee-master";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Register from "@/pages/Register";

// Layout for authenticated routes (with sidebar)
function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between px-4 py-2 border-b bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-y-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      {/* Authentication Routes - No sidebar */}
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Application Routes - With sidebar */}
      <Route path="/dashboard">
        <AuthenticatedLayout>
          <Dashboard />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/lrs">
        <AuthenticatedLayout>
          <LRList />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/create">
        <AuthenticatedLayout>
          <CreateLR />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/lr/:id">
        {(params) => (
          <AuthenticatedLayout>
            <ViewLR id={params.id} />
          </AuthenticatedLayout>
        )}
      </Route>
      
      <Route path="/masters/vehicles">
        <AuthenticatedLayout>
          <VehicleMaster />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/masters/drivers">
        <AuthenticatedLayout>
          <DriverMaster />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/masters/consignors">
        <AuthenticatedLayout>
          <ConsignorMaster />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/masters/consignees">
        <AuthenticatedLayout>
          <ConsigneeMaster />
        </AuthenticatedLayout>
      </Route>
      
      <Route path="/settings">
        <AuthenticatedLayout>
          <NotFound />
        </AuthenticatedLayout>
      </Route>
      
      {/* Catch-all route for 404 */}
      <Route>
        <AuthenticatedLayout>
          <NotFound />
        </AuthenticatedLayout>
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}