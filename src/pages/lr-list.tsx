import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Plus, Printer } from "lucide-react";
import { Link } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ConsignmentNote {
  consignmentId: number;
  consignorId: number;
  consigneeId: number;
  cnoteNo: string;
  bookingDate: string | null;
  fromLocation: string | null;
  toLocation: string | null;
  isInsured: boolean;
}

export default function LRList() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: lrs = [], isLoading } = useQuery<ConsignmentNote[]>({
    queryKey: ["/api/lrs"],
  });

  const filteredLRs = lrs.filter((lr) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      lr.cnoteNo.toLowerCase().includes(query) ||
      lr.fromLocation?.toLowerCase().includes(query) ||
      lr.toLocation?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">All Lorry Receipts</h1>
            <p className="text-muted-foreground mt-1">View and manage all consignment notes</p>
          </div>
          <Link href="/create">
            <Button data-testid="button-create-lr">
              <Plus className="h-4 w-4 mr-2" />
              Create New LR
            </Button>
          </Link>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by LR number, from, or to location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11"
                data-testid="input-search"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground">
              Loading lorry receipts...
            </div>
          ) : filteredLRs.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">
                {searchQuery ? "No LRs found matching your search" : "No lorry receipts created yet"}
              </p>
              {!searchQuery && (
                <Link href="/create">
                  <Button variant="outline" className="mt-4" data-testid="button-create-first">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First LR
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">CNote No</TableHead>
                    <TableHead className="font-semibold">Booking Date</TableHead>
                    <TableHead className="font-semibold">From</TableHead>
                    <TableHead className="font-semibold">To</TableHead>
                    <TableHead className="font-semibold">Insurance</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLRs.map((lr) => (
                    <TableRow key={lr.consignmentId} data-testid={`row-lr-${lr.consignmentId}`}>
                      <TableCell className="font-mono font-medium" data-testid={`text-cnote-${lr.consignmentId}`}>
                        {lr.cnoteNo}
                      </TableCell>
                      <TableCell data-testid={`text-date-${lr.consignmentId}`}>
                        {lr.bookingDate ? new Date(lr.bookingDate).toLocaleDateString() : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-from-${lr.consignmentId}`}>
                        {lr.fromLocation || "-"}
                      </TableCell>
                      <TableCell data-testid={`text-to-${lr.consignmentId}`}>
                        {lr.toLocation || "-"}
                      </TableCell>
                      <TableCell data-testid={`text-insurance-${lr.consignmentId}`}>
                        {lr.isInsured ? (
                          <Badge variant="default">Insured</Badge>
                        ) : (
                          <Badge variant="secondary">Not Insured</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/lr/${lr.consignmentId}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-view-${lr.consignmentId}`}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </Link>
                        <a
                          href={`http://localhost:5000/api/consignments/${lr.consignmentId}/pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="ghost" size="sm">
                            <Printer className="h-4 w-4 mr-1" /> Print
                          </Button>
                        </a>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {!isLoading && filteredLRs.length > 0 && (
            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredLRs.length} of {lrs.length} lorry receipts
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function FileText({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" x2="8" y1="13" y2="13" />
      <line x1="16" x2="8" y1="17" y2="17" />
      <line x1="10" x2="8" y1="9" y2="9" />
    </svg>
  );
}
