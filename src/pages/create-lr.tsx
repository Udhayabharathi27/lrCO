import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Save } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Consignor, Consignee, Vehicle, Driver } from "@shared/schema";

interface InvoiceRow {
  id: string;
  sno: number;
  invoiceNo: string;
  invoiceDate: string;
  invoiceValueRs: string;
  noOfCases: string;
  actualWeightT: string;
}

export default function CreateLR() {
  const { toast } = useToast();
  
  const { data: consignors = [] } = useQuery<Consignor[]>({
    queryKey: ["/api/consignors"],
  });
  
  const { data: consignees = [] } = useQuery<Consignee[]>({
    queryKey: ["/api/consignees"],
  });
  
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });
  
  const { data: drivers = [] } = useQuery<Driver[]>({
    queryKey: ["/api/drivers"],
  });

  const [consignorId, setConsignorId] = useState<string>("");
  const [consigneeId, setConsigneeId] = useState<string>("");
  const [vehicleId, setVehicleId] = useState<string>("");
  const [driverId, setDriverId] = useState<string>("");
  const [isInsured, setIsInsured] = useState<string>("false");
  
  const [invoiceRows, setInvoiceRows] = useState<InvoiceRow[]>([
    { id: "1", sno: 1, invoiceNo: "", invoiceDate: "", invoiceValueRs: "", noOfCases: "", actualWeightT: "" }
  ]);

  const addInvoiceRow = () => {
    const newSno = invoiceRows.length + 1;
    setInvoiceRows([
      ...invoiceRows,
      { id: Date.now().toString(), sno: newSno, invoiceNo: "", invoiceDate: "", invoiceValueRs: "", noOfCases: "", actualWeightT: "" }
    ]);
  };

  const removeInvoiceRow = (id: string) => {
    if (invoiceRows.length > 1) {
      setInvoiceRows(invoiceRows.filter(row => row.id !== id));
    }
  };

  const updateInvoiceRow = (id: string, field: keyof InvoiceRow, value: string) => {
    setInvoiceRows(invoiceRows.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/lrs", data),
    onSuccess: () => {
      toast({ title: "Success", description: "LR created successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create LR",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const invoices = invoiceRows.map((row, index) => ({
      sno: index + 1,
      invoiceNo: row.invoiceNo || null,
      invoiceDate: row.invoiceDate || null,
      invoiceValueRs: row.invoiceValueRs || null,
      noOfCases: row.noOfCases ? parseInt(row.noOfCases) : null,
      actualWeightT: row.actualWeightT || null,
      chargedWeightT: row.actualWeightT || null,
      noOfPages: null,
      noOfUnits: null
    }));

    const data = {
      note: {
        consignorId: parseInt(consignorId),
        consigneeId: parseInt(consigneeId),
        vehicleId: vehicleId ? parseInt(vehicleId) : null,
        driverId: driverId ? parseInt(driverId) : null,
        cnoteNo: (formData.get("cnoteNo") as string) || "",
        bookingDate: (formData.get("bookingDate") as string) || null,
        cnoteEntryDate: (formData.get("cnoteEntryDate") as string) || null,
        esdDate: (formData.get("esdDate") as string) || null,
        billingParty: (formData.get("billingParty") as string) || null,
        enteredBy: (formData.get("enteredBy") as string) || null,
        fromLocation: (formData.get("fromLocation") as string) || null,
        toLocation: (formData.get("toLocation") as string) || null,
        totalChargedWeight: (formData.get("totalChargedWeight") as string) || null,
        importPermitNo: (formData.get("importPermitNo") as string) || null,
        exportPermitNo: (formData.get("exportPermitNo") as string) || null,
        ewayBillNo: (formData.get("ewayBillNo") as string) || null,
        addlTaxInvoiceNo: (formData.get("addlTaxInvoiceNo") as string) || null,
        manualLrNo: (formData.get("manualLrNo") as string) || null,
        isInsured: isInsured === "true",
        paymentType: null,
        transportMode: null,
        serviceType: null,
        transportPermitNo: null
      },
      invoices,
      details: {
        riskType: (formData.get("riskType") as string) || null,
        owner: (formData.get("owner") as string) || null,
        linfoxVendorCode: (formData.get("linfoxVendorCode") as string) || null,
        typeOfCnote: (formData.get("typeOfCnote") as string) || null,
        vhcNo: (formData.get("vhcNo") as string) || null,
        vehicleNo: (formData.get("vehicleNo") as string) || null,
        shipmentNo: (formData.get("shipmentNo") as string) || null,
        packagingType: (formData.get("packagingType") as string) || null,
        saidToContain: (formData.get("saidToContain") as string) || null,
        vehicleType: (formData.get("vehicleType") as string) || null,
        specialInstructions: (formData.get("specialInstructions") as string) || null,
        remarks: (formData.get("remarks") as string) || null,
        weight: (formData.get("weight") as string) || null
      }
    };

    createMutation.mutate(data);
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">Create Consignment Note</h1>
            <p className="text-muted-foreground mt-1">Enter details to create a new lorry receipt</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Header Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cnoteNo">CNote No *</Label>
                <Input
                  id="cnoteNo"
                  name="cnoteNo"
                  className="h-11 font-mono"
                  placeholder="e.g., 2000164949"
                  required
                  data-testid="input-cnote-no"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bookingDate">Booking Date</Label>
                <Input
                  id="bookingDate"
                  name="bookingDate"
                  type="date"
                  className="h-11"
                  data-testid="input-booking-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnoteEntryDate">CNote Entry Date</Label>
                <Input
                  id="cnoteEntryDate"
                  name="cnoteEntryDate"
                  type="date"
                  className="h-11"
                  data-testid="input-entry-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="esdDate">ESD</Label>
                <Input
                  id="esdDate"
                  name="esdDate"
                  type="date"
                  className="h-11"
                  data-testid="input-esd-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingParty">Billing Party</Label>
                <Input
                  id="billingParty"
                  name="billingParty"
                  className="h-11"
                  placeholder="e.g., MMDH"
                  data-testid="input-billing-party"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="enteredBy">Entered By</Label>
                <Input
                  id="enteredBy"
                  name="enteredBy"
                  className="h-11"
                  data-testid="input-entered-by"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fromLocation">From</Label>
                <Input
                  id="fromLocation"
                  name="fromLocation"
                  className="h-11"
                  placeholder="e.g., MMDH"
                  data-testid="input-from"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="toLocation">To</Label>
                <Input
                  id="toLocation"
                  name="toLocation"
                  className="h-11"
                  placeholder="e.g., PONDICHERRY"
                  data-testid="input-to"
                />
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Consignor *</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="consignor">Select Consignor</Label>
                  <Select value={consignorId} onValueChange={setConsignorId} required>
                    <SelectTrigger className="h-11" data-testid="select-consignor">
                      <SelectValue placeholder="Select a consignor" />
                    </SelectTrigger>
                    <SelectContent>
                      {consignors.map((c) => (
                        <SelectItem key={c.consignorId} value={c.consignorId.toString()}>
                          {c.name || c.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {consignorId && (() => {
                  const selected = consignors.find(c => c.consignorId === parseInt(consignorId));
                  return selected && (
                    <div className="text-sm space-y-1 p-3 bg-muted rounded-md">
                      <p className="font-medium">{selected.name}</p>
                      {selected.addressLine1 && <p>{selected.addressLine1}</p>}
                      {selected.addressLine2 && <p>{selected.addressLine2}</p>}
                      {selected.city && <p>{selected.city}, {selected.state} {selected.pincode}</p>}
                      {selected.contactNo && <p>Contact: {selected.contactNo}</p>}
                      {selected.gstNo && <p className="font-mono text-xs">GST: {selected.gstNo}</p>}
                    </div>
                  );
                })()}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Consignee *</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="consignee">Select Consignee</Label>
                  <Select value={consigneeId} onValueChange={setConsigneeId} required>
                    <SelectTrigger className="h-11" data-testid="select-consignee">
                      <SelectValue placeholder="Select a consignee" />
                    </SelectTrigger>
                    <SelectContent>
                      {consignees.map((c) => (
                        <SelectItem key={c.consigneeId} value={c.consigneeId.toString()}>
                          {c.name || c.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {consigneeId && (() => {
                  const selected = consignees.find(c => c.consigneeId === parseInt(consigneeId));
                  return selected && (
                    <div className="text-sm space-y-1 p-3 bg-muted rounded-md">
                      <p className="font-medium">{selected.name}</p>
                      {selected.addressLine1 && <p>{selected.addressLine1}</p>}
                      {selected.addressLine2 && <p>{selected.addressLine2}</p>}
                      {selected.city && <p>{selected.city}, {selected.state} {selected.pincode}</p>}
                      {selected.contactNo && <p>Contact: {selected.contactNo}</p>}
                      {selected.gstNo && <p className="font-mono text-xs">GST: {selected.gstNo}</p>}
                    </div>
                  );
                })()}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Invoice Details</h2>
              <Button
                type="button"
                size="sm"
                onClick={addInvoiceRow}
                data-testid="button-add-invoice"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Invoice
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-medium">S.No</th>
                    <th className="text-left p-2 font-medium">Invoice No</th>
                    <th className="text-left p-2 font-medium">Invoice Date</th>
                    <th className="text-left p-2 font-medium">Invoice Value (Rs)</th>
                    <th className="text-left p-2 font-medium">No. of Cases</th>
                    <th className="text-left p-2 font-medium">Actual WT (T)</th>
                    <th className="text-left p-2 font-medium w-16"></th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceRows.map((row, index) => (
                    <tr key={row.id} className="border-b">
                      <td className="p-2">{index + 1}</td>
                      <td className="p-2">
                        <Input
                          value={row.invoiceNo}
                          onChange={(e) => updateInvoiceRow(row.id, "invoiceNo", e.target.value)}
                          className="h-9 font-mono"
                          placeholder="Invoice #"
                          data-testid={`input-invoice-no-${index}`}
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="date"
                          value={row.invoiceDate}
                          onChange={(e) => updateInvoiceRow(row.id, "invoiceDate", e.target.value)}
                          className="h-9"
                          data-testid={`input-invoice-date-${index}`}
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={row.invoiceValueRs}
                          onChange={(e) => updateInvoiceRow(row.id, "invoiceValueRs", e.target.value)}
                          className="h-9 font-mono"
                          placeholder="0.00"
                          data-testid={`input-invoice-value-${index}`}
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={row.noOfCases}
                          onChange={(e) => updateInvoiceRow(row.id, "noOfCases", e.target.value)}
                          className="h-9"
                          placeholder="0"
                          data-testid={`input-cases-${index}`}
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={row.actualWeightT}
                          onChange={(e) => updateInvoiceRow(row.id, "actualWeightT", e.target.value)}
                          className="h-9 font-mono"
                          placeholder="0.000"
                          data-testid={`input-weight-${index}`}
                        />
                      </td>
                      <td className="p-2">
                        {invoiceRows.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeInvoiceRow(row.id)}
                            data-testid={`button-remove-invoice-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="totalChargedWeight">Total Charged Weight</Label>
                <Input
                  id="totalChargedWeight"
                  name="totalChargedWeight"
                  className="h-11 font-mono"
                  placeholder="6.871"
                  data-testid="input-total-weight"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ewayBillNo">E-Way Bill No</Label>
                <Input
                  id="ewayBillNo"
                  name="ewayBillNo"
                  className="h-11 font-mono"
                  data-testid="input-eway-bill"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manualLrNo">Manual LR No</Label>
                <Input
                  id="manualLrNo"
                  name="manualLrNo"
                  className="h-11 font-mono"
                  data-testid="input-manual-lr"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="importPermitNo">Import Permit No</Label>
                <Input
                  id="importPermitNo"
                  name="importPermitNo"
                  className="h-11 font-mono"
                  data-testid="input-import-permit"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exportPermitNo">Export Permit No</Label>
                <Input
                  id="exportPermitNo"
                  name="exportPermitNo"
                  className="h-11 font-mono"
                  data-testid="input-export-permit"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addlTaxInvoiceNo">Add Tax Invoice No</Label>
                <Input
                  id="addlTaxInvoiceNo"
                  name="addlTaxInvoiceNo"
                  className="h-11 font-mono"
                  data-testid="input-tax-invoice"
                />
              </div>
            </div>
            <div className="mt-4">
              <Label>Insurance</Label>
              <Select value={isInsured} onValueChange={setIsInsured}>
                <SelectTrigger className="h-11 mt-2" data-testid="select-insurance">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">Not insured</SelectItem>
                  <SelectItem value="true">Insured</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Consignment Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="riskType">Risk Type</Label>
                <Input
                  id="riskType"
                  name="riskType"
                  className="h-11"
                  placeholder="e.g., Normal"
                  data-testid="input-risk-type"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linfoxVendorCode">Linfox Vendor Code</Label>
                <Input
                  id="linfoxVendorCode"
                  name="linfoxVendorCode"
                  className="h-11 font-mono"
                  placeholder="e.g., 753597"
                  data-testid="input-vendor-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="packagingType">Packaging Type</Label>
                <Input
                  id="packagingType"
                  name="packagingType"
                  className="h-11"
                  data-testid="input-packaging-type"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="saidToContain">Said To Contain</Label>
                <Input
                  id="saidToContain"
                  name="saidToContain"
                  className="h-11"
                  data-testid="input-said-to-contain"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner">Owner</Label>
                <Input
                  id="owner"
                  name="owner"
                  className="h-11"
                  data-testid="input-owner"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="typeOfCnote">Type Of CNote</Label>
                <Input
                  id="typeOfCnote"
                  name="typeOfCnote"
                  className="h-11"
                  placeholder="e.g., VHC"
                  data-testid="input-cnote-type"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vhcNo">VHC No</Label>
                <Input
                  id="vhcNo"
                  name="vhcNo"
                  className="h-11 font-mono"
                  data-testid="input-vhc-no"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipmentNo">Shipment No</Label>
                <Input
                  id="shipmentNo"
                  name="shipmentNo"
                  className="h-11 font-mono"
                  data-testid="input-shipment-no"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="vehicle">Vehicle</Label>
                <Select value={vehicleId} onValueChange={setVehicleId}>
                  <SelectTrigger className="h-11" data-testid="select-vehicle">
                    <SelectValue placeholder="Select a vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((v) => (
                      <SelectItem key={v.vehicleId} value={v.vehicleId.toString()}>
                        {v.vehicleNo} {v.vehicleType && `- ${v.vehicleType}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="driver">Driver</Label>
                <Select value={driverId} onValueChange={setDriverId}>
                  <SelectTrigger className="h-11" data-testid="select-driver">
                    <SelectValue placeholder="Select a driver" />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers.map((d) => (
                      <SelectItem key={d.driverId} value={d.driverId.toString()}>
                        {d.driverName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <Label htmlFor="specialInstructions">Special Instructions</Label>
              <Textarea
                id="specialInstructions"
                name="specialInstructions"
                rows={2}
                className="resize-none"
                data-testid="textarea-special-instructions"
              />
            </div>
            <div className="space-y-2 mt-4">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                name="remarks"
                rows={2}
                className="resize-none"
                data-testid="textarea-remarks"
              />
            </div>
          </Card>

          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              size="lg"
              disabled={createMutation.isPending}
              data-testid="button-create-lr"
            >
              <Save className="h-4 w-4 mr-2" />
              {createMutation.isPending ? "Creating..." : "Create LR"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
