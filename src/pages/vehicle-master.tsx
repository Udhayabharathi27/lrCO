import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { TruckIcon, Plus, Edit, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Vehicle, InsertVehicle } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function VehicleMaster() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [activeStatus, setActiveStatus] = useState("true");

  const { data: vehicles = [], isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertVehicle) =>
      apiRequest("POST", "/api/vehicles", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      setIsDialogOpen(false);
      toast({ title: "Success", description: "Vehicle created successfully" });
    },
    onError: (error: any) => {
      console.error("Create vehicle error:", error);
      const message = error?.message || "Failed to create vehicle";
      toast({
        title: "Error",
        description: message,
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
      data: Partial<InsertVehicle>;
    }) => apiRequest("PUT", `/api/vehicles/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      setIsDialogOpen(false);
      setEditingVehicle(null);
      toast({ title: "Success", description: "Vehicle updated successfully" });
    },
    onError: (error: any) => {
      console.error("Update vehicle error:", error);
      const message = error?.message || "Failed to update vehicle";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) =>
      apiRequest("DELETE", `/api/vehicles/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      toast({ title: "Success", description: "Vehicle deleted successfully" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete vehicle",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const capacityValue = formData.get("capacityTons") as string;
    const ownerPartyValue = formData.get("ownerPartyId") as string;
    const registrationValue = formData.get("registrationDate") as string;
    const remarksValue = formData.get("remarks") as string;
    
    const data = {
      vehicleNo: formData.get("vehicleNo") as string,
      vehicleType: (formData.get("vehicleType") as string) || null,
      registrationDate: registrationValue || null,
      capacityTons: capacityValue ? capacityValue : null,
      ownerPartyId: ownerPartyValue ? parseInt(ownerPartyValue) : null,
      active: activeStatus === "true",
      remarks: remarksValue || null,
    };

    if (editingVehicle) {
      updateMutation.mutate({ id: editingVehicle.vehicleId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setActiveStatus(vehicle.active !== false ? "true" : "false");
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this vehicle?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingVehicle(null);
      setActiveStatus("true");
    }
  };

  const filteredVehicles = vehicles.filter(
    (vehicle) =>
      vehicle.vehicleNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.vehicleType?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight">
              Vehicle Master
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage your fleet of vehicles
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2" data-testid="button-add-vehicle">
                <Plus className="h-5 w-5" />
                Add Vehicle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
                </DialogTitle>
                <DialogDescription>
                  {editingVehicle
                    ? "Update vehicle information"
                    : "Enter vehicle details to add to the fleet"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="vehicleNo">
                      Vehicle Number <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="vehicleNo"
                      name="vehicleNo"
                      defaultValue={editingVehicle?.vehicleNo}
                      required
                      className="h-11 font-mono uppercase"
                      data-testid="input-vehicle-no"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehicleType">Vehicle Type</Label>
                    <Input
                      id="vehicleType"
                      name="vehicleType"
                      defaultValue={editingVehicle?.vehicleType || ""}
                      placeholder="e.g., Truck, Container"
                      className="h-11"
                      data-testid="input-vehicle-type"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="registrationDate">Registration Date</Label>
                    <Input
                      id="registrationDate"
                      name="registrationDate"
                      type="date"
                      defaultValue={editingVehicle?.registrationDate || ""}
                      className="h-11"
                      data-testid="input-registration-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="capacityTons">Capacity (Tons)</Label>
                    <Input
                      id="capacityTons"
                      name="capacityTons"
                      type="number"
                      step="0.001"
                      defaultValue={editingVehicle?.capacityTons || ""}
                      placeholder="e.g., 10.5"
                      className="h-11"
                      data-testid="input-capacity"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ownerPartyId">Owner Party ID</Label>
                    <Input
                      id="ownerPartyId"
                      name="ownerPartyId"
                      type="number"
                      defaultValue={editingVehicle?.ownerPartyId || ""}
                      className="h-11"
                      data-testid="input-owner-party-id"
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
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea
                    id="remarks"
                    name="remarks"
                    defaultValue={editingVehicle?.remarks || ""}
                    rows={3}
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
                    {editingVehicle ? "Update" : "Create"} Vehicle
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
                    placeholder="Search vehicles..."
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
                <p className="text-muted-foreground">Loading vehicles...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="font-semibold">Vehicle No.</TableHead>
                      <TableHead className="font-semibold">Type</TableHead>
                      <TableHead className="font-semibold">Registration Date</TableHead>
                      <TableHead className="font-semibold">Capacity (Tons)</TableHead>
                      <TableHead className="font-semibold">Owner Party ID</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVehicles.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-12 text-muted-foreground"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <TruckIcon className="h-12 w-12 text-muted-foreground/40" />
                            <p className="text-base font-medium">No vehicles found</p>
                            <p className="text-sm">Add your first vehicle to get started</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredVehicles.map((vehicle) => (
                        <TableRow
                          key={vehicle.vehicleId}
                          className="hover-elevate"
                          data-testid={`row-vehicle-${vehicle.vehicleId}`}
                        >
                          <TableCell className="font-mono font-semibold text-foreground">
                            {vehicle.vehicleNo}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {vehicle.vehicleType || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {vehicle.registrationDate || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {vehicle.capacityTons || "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {vehicle.ownerPartyId || "-"}
                          </TableCell>
                          <TableCell>
                            {vehicle.active !== false ? (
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
                                onClick={() => handleEdit(vehicle)}
                                data-testid={`button-edit-${vehicle.vehicleId}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(vehicle.vehicleId)}
                                data-testid={`button-delete-${vehicle.vehicleId}`}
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
