import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import LRList from "../../pages/lr-list";

export default function LRListExample() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen w-full">
        <LRList />
      </div>
    </QueryClientProvider>
  );
}
