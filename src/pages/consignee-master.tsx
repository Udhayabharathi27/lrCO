import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Building, Plus, Edit, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Consignee, InsertConsignee } from "@shared/schema";

export default function ConsigneeMaster() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConsignee, setEditingConsignee] = useState<Consignee | null>(null);

  const { data: consignees = [], isLoading } = useQuery<Consignee[]>({
    queryKey: ["/api/consignees"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertConsignee) =>
      apiRequest("POST", "/api/consignees", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consignees"] });
      setIsDialogOpen(false);
      toast({ title: "Success", description: "Consignee created successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create consignee",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<InsertConsignee>;
    }) => apiRequest("PUT", `/api/consignees/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consignees"] });
      setIsDialogOpen(false);
      setEditingConsignee(null);
      toast({ title: "Success", description: "Consignee updated successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update consignee",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) =>
      apiRequest("DELETE", `/api/consignees/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consignees"] });
      toast({ title: "Success", description: "Consignee deleted successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete consignee",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      code: (formData.get("code") as string) || null,
      name: (formData.get("name") as string) || null,
      addressLine1: (formData.get("addressLine1") as string) || null,
      addressLine2: (formData.get("addressLine2") as string) || null,
      city: (formData.get("city") as string) || null,
      district: (formData.get("district") as string) || null,
      state: (formData.get("state") as string) || null,
      pincode: (formData.get("pincode") as string) || null,
      contactNo: (formData.get("contactNo") as string) || null,
      tinNo: (formData.get("tinNo") as string) || null,
      gstNo: (formData.get("gstNo") as string) || null,
    };

    if (editingConsignee) {
      updateMutation.mutate({ id: editingConsignee.consigneeId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (consignee: Consignee) => {
    setEditingConsignee(consignee);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this consignee?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingConsignee(null);
    }
  };

  const filteredConsignees = consignees.filter(
    (consignee) =>
      consignee.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      consignee.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      consignee.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight">
              Consignee Master
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage receiver/destination information
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2" data-testid="button-add-consignee">
                <Plus className="h-5 w-5" />
                Add Consignee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingConsignee ? "Edit Consignee" : "Add New Consignee"}
                </DialogTitle>
                <DialogDescription>
                  {editingConsignee
                    ? "Update consignee information"
                    : "Enter consignee details to add to the system"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="code">Code</Label>
                    <Input
                      id="code"
                      name="code"
                      defaultValue={editingConsignee?.code || ""}
                      className="h-11 font-mono"
                      data-testid="input-code"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={editingConsignee?.name || ""}
                      className="h-11"
                      data-testid="input-name"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="addressLine1">Address Line 1</Label>
                    <Input
                      id="addressLine1"
                      name="addressLine1"
                      defaultValue={editingConsignee?.addressLine1 || ""}
                      className="h-11"
                      data-testid="input-address1"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="addressLine2">Address Line 2</Label>
                    <Input
                      id="addressLine2"
                      name="addressLine2"
                      defaultValue={editingConsignee?.addressLine2 || ""}
                      className="h-11"
                      data-testid="input-address2"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      defaultValue={editingConsignee?.city || ""}
                      className="h-11"
                      data-testid="input-city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="district">District</Label>
                    <Input
                      id="district"
                      name="district"
                      defaultValue={editingConsignee?.district || ""}
                      className="h-11"
                      data-testid="input-district"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      name="state"
                      defaultValue={editingConsignee?.state || ""}
                      className="h-11"
                      data-testid="input-state"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      name="pincode"
                      defaultValue={editingConsignee?.pincode || ""}
                      className="h-11 font-mono"
                      data-testid="input-pincode"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactNo">Contact Number</Label>
                    <Input
                      id="contactNo"
                      name="contactNo"
                      defaultValue={editingConsignee?.contactNo || ""}
                      className="h-11"
                      data-testid="input-contact"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tinNo">TIN Number</Label>
                    <Input
                      id="tinNo"
                      name="tinNo"
                      defaultValue={editingConsignee?.tinNo || ""}
                      className="h-11 font-mono"
                      data-testid="input-tin"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="gstNo">GST Number</Label>
                    <Input
                      id="gstNo"
                      name="gstNo"
                      defaultValue={editingConsignee?.gstNo || ""}
                      placeholder="22AAAAA0000A1Z5"
                      className="h-11 font-mono"
                      data-testid="input-gst"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleDialogClose(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-save"
                  >
                    {editingConsignee ? "Update" : "Create"} Consignee
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-border">
          <CardHeader className="bg-muted/30 border-b">
            <div className="flex items-center gap-4">
              <div className="flex-1 min-w-[240px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search consignees..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-11"
                    data-testid="input-search"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Loading consignees...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="font-semibold">Code</TableHead>
                      <TableHead className="font-semibold">Name</TableHead>
                      <TableHead className="font-semibold">City</TableHead>
                      <TableHead className="font-semibold">State</TableHead>
                      <TableHead className="font-semibold">Contact</TableHead>
                      <TableHead className="font-semibold">GST No.</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredConsignees.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-12 text-muted-foreground"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <Building className="h-12 w-12 text-muted-foreground/40" />
                            <p className="text-base font-medium">No consignees found</p>
                            <p className="text-sm">Add your first consignee to get started</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredConsignees.map((consignee) => (
                        <TableRow
                          key={consignee.consigneeId}
                          className="hover-elevate"
                          data-testid={`row-consignee-${consignee.consigneeId}`}
                        >
                          <TableCell className="font-mono font-semibold text-foreground">
                            {consignee.code || "-"}
                          </TableCell>
                          <TableCell className="font-semibold text-foreground">
                            {consignee.name || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {consignee.city || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {consignee.state || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {consignee.contactNo || "-"}
                          </TableCell>
                          <TableCell className="font-mono text-muted-foreground text-sm">
                            {consignee.gstNo || "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(consignee)}
                                data-testid={`button-edit-${consignee.consigneeId}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(consignee.consigneeId)}
                                data-testid={`button-delete-${consignee.consigneeId}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
