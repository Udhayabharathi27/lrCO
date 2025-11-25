import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import CreateLR from "../../pages/create-lr";

export default function CreateLRExample() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen w-full">
        <CreateLR />
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}
