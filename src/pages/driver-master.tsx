import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { UserCircle, Plus, Edit, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Driver, InsertDriver } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DriverMaster() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [activeStatus, setActiveStatus] = useState("true");

  const { data: drivers = [], isLoading } = useQuery<Driver[]>({
    queryKey: ["/api/drivers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertDriver) =>
      apiRequest("POST", "/api/drivers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      setIsDialogOpen(false);
      toast({ title: "Success", description: "Driver created successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create driver",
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
      data: Partial<InsertDriver>;
    }) => apiRequest("PUT", `/api/drivers/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      setIsDialogOpen(false);
      setEditingDriver(null);
      toast({ title: "Success", description: "Driver updated successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update driver",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) =>
      apiRequest("DELETE", `/api/drivers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      toast({ title: "Success", description: "Driver deleted successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete driver",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      driverName: formData.get("driverName") as string,
      mobileNo: (formData.get("mobileNo") as string) || null,
      licenseNo: (formData.get("licenseNo") as string) || null,
      licenseValidity: (formData.get("licenseValidity") as string) || null,
      address: (formData.get("address") as string) || null,
      aadhaarNo: (formData.get("aadhaarNo") as string) || null,
      active: activeStatus === "true",
      remarks: (formData.get("remarks") as string) || null,
    };

    if (editingDriver) {
      updateMutation.mutate({ id: editingDriver.driverId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (driver: Driver) => {
    setEditingDriver(driver);
    setActiveStatus(driver.active !== false ? "true" : "false");
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this driver?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingDriver(null);
      setActiveStatus("true");
    }
  };

  const filteredDrivers = drivers.filter(
    (driver) =>
      driver.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.mobileNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.licenseNo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight">
              Driver Master
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage driver information and licenses
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2" data-testid="button-add-driver">
                <Plus className="h-5 w-5" />
                Add Driver
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingDriver ? "Edit Driver" : "Add New Driver"}
                </DialogTitle>
                <DialogDescription>
                  {editingDriver
                    ? "Update driver information"
                    : "Enter driver details to add to the system"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="driverName">
                      Driver Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="driverName"
                      name="driverName"
                      defaultValue={editingDriver?.driverName}
                      required
                      className="h-11"
                      data-testid="input-driver-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mobileNo">Mobile Number</Label>
                    <Input
                      id="mobileNo"
                      name="mobileNo"
                      defaultValue={editingDriver?.mobileNo || ""}
                      placeholder="+91 9876543210"
                      className="h-11"
                      data-testid="input-mobile"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="licenseNo">License Number</Label>
                    <Input
                      id="licenseNo"
                      name="licenseNo"
                      defaultValue={editingDriver?.licenseNo || ""}
                      className="h-11 font-mono"
                      data-testid="input-license-no"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="licenseValidity">License Validity</Label>
                    <Input
                      id="licenseValidity"
                      name="licenseValidity"
                      type="date"
                      defaultValue={editingDriver?.licenseValidity || ""}
                      className="h-11"
                      data-testid="input-license-validity"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="aadhaarNo">Aadhaar Number</Label>
                    <Input
                      id="aadhaarNo"
                      name="aadhaarNo"
                      defaultValue={editingDriver?.aadhaarNo || ""}
                      placeholder="XXXX XXXX XXXX"
                      className="h-11 font-mono"
                      data-testid="input-aadhaar"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="active">Status</Label>
                    <Select
                      value={activeStatus}
                      onValueChange={setActiveStatus}
                    >
                      <SelectTrigger className="h-11" data-testid="select-active">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Active</SelectItem>
                        <SelectItem value="false">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    name="address"
                    defaultValue={editingDriver?.address || ""}
                    rows={3}
                    data-testid="input-address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea
                    id="remarks"
                    name="remarks"
                    defaultValue={editingDriver?.remarks || ""}
                    rows={2}
                    data-testid="input-remarks"
                  />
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
                    {editingDriver ? "Update" : "Create"} Driver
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
                    placeholder="Search drivers..."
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
                <p className="text-muted-foreground">Loading drivers...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="font-semibold">Driver Name</TableHead>
                      <TableHead className="font-semibold">Mobile</TableHead>
                      <TableHead className="font-semibold">License No.</TableHead>
                      <TableHead className="font-semibold">License Validity</TableHead>
                      <TableHead className="font-semibold">Aadhaar</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDrivers.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-12 text-muted-foreground"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <UserCircle className="h-12 w-12 text-muted-foreground/40" />
                            <p className="text-base font-medium">No drivers found</p>
                            <p className="text-sm">Add your first driver to get started</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDrivers.map((driver) => (
                        <TableRow
                          key={driver.driverId}
                          className="hover-elevate"
                          data-testid={`row-driver-${driver.driverId}`}
                        >
                          <TableCell className="font-semibold text-foreground">
                            {driver.driverName}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {driver.mobileNo || "-"}
                          </TableCell>
                          <TableCell className="font-mono text-muted-foreground">
                            {driver.licenseNo || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {driver.licenseValidity || "-"}
                          </TableCell>
                          <TableCell className="font-mono text-muted-foreground">
                            {driver.aadhaarNo || "-"}
                          </TableCell>
                          <TableCell>
                            {driver.active !== false ? (
                              <Badge className="bg-green-600 hover:bg-green-700 text-white border-0">
                                Active
                              </Badge>
                            ) : (
                              <Badge variant="secondary">Inactive</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(driver)}
                                data-testid={`button-edit-${driver.driverId}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(driver.driverId)}
                                data-testid={`button-delete-${driver.driverId}`}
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
