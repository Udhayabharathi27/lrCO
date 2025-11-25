import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import ViewLR from "../../pages/view-lr";

export default function ViewLRExample() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen w-full">
        <ViewLR />
      </div>
    </QueryClientProvider>
  );
}
