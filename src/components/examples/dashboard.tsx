import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import Dashboard from "../../pages/dashboard";

export default function DashboardExample() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen w-full">
        <Dashboard />
      </div>
    </QueryClientProvider>
  );
}
