import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Printer, ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";

interface ConsignmentNote {
  consignmentId: number;
  consignorId: number;
  consigneeId: number;
  vehicleId: number | null;
  driverId: number | null;
  cnoteNo: string;
  bookingDate: string | null;
  cnoteEntryDate: string | null;
  esdDate: string | null;
  billingParty: string | null;
  enteredBy: string | null;
  fromLocation: string | null;
  toLocation: string | null;
  totalChargedWeight: string | null;
  importPermitNo: string | null;
  exportPermitNo: string | null;
  ewayBillNo: string | null;
  addlTaxInvoiceNo: string | null;
  manualLrNo: string | null;
  isInsured: boolean;
}

interface InvoiceLineItem {
  lineItemId: number;
  consignmentId: number;
  sno: number | null;
  invoiceNo: string | null;
  invoiceDate: string | null;
  invoiceValueRs: string | null;
  noOfCases: number | null;
  actualWeightT: string | null;
  chargedWeightT: string | null;
}

interface ConsignmentDetails {
  detailsId: number;
  consignmentId: number;
  riskType: string | null;
  owner: string | null;
  linfoxVendorCode: string | null;
  typeOfCnote: string | null;
  vhcNo: string | null;
  vehicleNo: string | null;
  shipmentNo: string | null;
  packagingType: string | null;
  saidToContain: string | null;
  specialInstructions: string | null;
  remarks: string | null;
}

interface Consignor {
  consignorId: number;
  name: string | null;
  code: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  contactNo: string | null;
  gstNo: string | null;
}

interface Consignee {
  consigneeId: number;
  name: string | null;
  code: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  contactNo: string | null;
  gstNo: string | null;
}

interface Vehicle {
  vehicleId: number;
  vehicleNo: string;
  vehicleType: string | null;
}

interface Driver {
  driverId: number;
  driverName: string;
  licenseNo: string | null;
  mobileNo: string | null;
}

interface LRData {
  note: ConsignmentNote;
  invoices: InvoiceLineItem[];
  details: ConsignmentDetails | null;
  consignor: Consignor | null;
  consignee: Consignee | null;
  vehicle: Vehicle | null;
  driver: Driver | null;
}

export default function ViewLR() {
  const [, params] = useRoute("/lr/:id");
  const lrId = params?.id;

  const { data: lr, isLoading } = useQuery<LRData>({
    queryKey: ["/api/lrs", lrId],
    enabled: !!lrId,
  });

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Loading lorry receipt...</p>
      </div>
    );
  }

  if (!lr) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Lorry receipt not found</p>
        <Link href="/lrs">
          <Button variant="outline">Back to List</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between print:hidden flex-wrap gap-3">
          <Link href="/lrs">
            <Button variant="ghost" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to List
            </Button>
          </Link>
          <Button onClick={handlePrint} data-testid="button-print">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>

        <Card className="p-8 print:shadow-none">
          <div className="space-y-6">
            <div className="text-center border-b pb-4">
              <h1 className="text-2xl font-bold">LORRY RECEIPT</h1>
              <p className="text-sm text-muted-foreground mt-1">Consignment Note</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">CNote No</p>
                <p className="font-mono font-semibold" data-testid="text-cnote-no">{lr.note.cnoteNo}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Booking Date</p>
                <p data-testid="text-booking-date">
                  {lr.note.bookingDate ? new Date(lr.note.bookingDate).toLocaleDateString() : "-"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Entry Date</p>
                <p data-testid="text-entry-date">
                  {lr.note.cnoteEntryDate ? new Date(lr.note.cnoteEntryDate).toLocaleDateString() : "-"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">ESD</p>
                <p data-testid="text-esd">
                  {lr.note.esdDate ? new Date(lr.note.esdDate).toLocaleDateString() : "-"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">From</p>
                <p data-testid="text-from">{lr.note.fromLocation || "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">To</p>
                <p data-testid="text-to">{lr.note.toLocation || "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Billing Party</p>
                <p data-testid="text-billing-party">{lr.note.billingParty || "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Entered By</p>
                <p data-testid="text-entered-by">{lr.note.enteredBy || "-"}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-semibold text-lg mb-3">Consignor</h2>
                {lr.consignor ? (
                  <div className="space-y-1 text-sm" data-testid="section-consignor">
                    <p className="font-medium">{lr.consignor.name || lr.consignor.code}</p>
                    {lr.consignor.addressLine1 && <p>{lr.consignor.addressLine1}</p>}
                    {lr.consignor.addressLine2 && <p>{lr.consignor.addressLine2}</p>}
                    {lr.consignor.city && (
                      <p>{lr.consignor.city}, {lr.consignor.state} {lr.consignor.pincode}</p>
                    )}
                    {lr.consignor.contactNo && <p>Contact: {lr.consignor.contactNo}</p>}
                    {lr.consignor.gstNo && <p className="font-mono">GST: {lr.consignor.gstNo}</p>}
                  </div>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>

              <div>
                <h2 className="font-semibold text-lg mb-3">Consignee</h2>
                {lr.consignee ? (
                  <div className="space-y-1 text-sm" data-testid="section-consignee">
                    <p className="font-medium">{lr.consignee.name || lr.consignee.code}</p>
                    {lr.consignee.addressLine1 && <p>{lr.consignee.addressLine1}</p>}
                    {lr.consignee.addressLine2 && <p>{lr.consignee.addressLine2}</p>}
                    {lr.consignee.city && (
                      <p>{lr.consignee.city}, {lr.consignee.state} {lr.consignee.pincode}</p>
                    )}
                    {lr.consignee.contactNo && <p>Contact: {lr.consignee.contactNo}</p>}
                    {lr.consignee.gstNo && <p className="font-mono">GST: {lr.consignee.gstNo}</p>}
                  </div>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="font-semibold text-lg mb-3">Invoice Details</h2>
              {lr.invoices.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left p-2">S.No</th>
                        <th className="text-left p-2">Invoice No</th>
                        <th className="text-left p-2">Invoice Date</th>
                        <th className="text-left p-2">Value (Rs)</th>
                        <th className="text-left p-2">Cases</th>
                        <th className="text-left p-2">Weight (T)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lr.invoices.map((item, index) => (
                        <tr key={item.lineItemId} className="border-b" data-testid={`row-invoice-${index}`}>
                          <td className="p-2">{item.sno || index + 1}</td>
                          <td className="p-2 font-mono">{item.invoiceNo || "-"}</td>
                          <td className="p-2">
                            {item.invoiceDate ? new Date(item.invoiceDate).toLocaleDateString() : "-"}
                          </td>
                          <td className="p-2 font-mono">{item.invoiceValueRs || "-"}</td>
                          <td className="p-2">{item.noOfCases || "-"}</td>
                          <td className="p-2 font-mono">{item.actualWeightT || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted-foreground">No invoice items</p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                {lr.note.totalChargedWeight && (
                  <div>
                    <p className="text-muted-foreground">Total Charged Weight</p>
                    <p className="font-mono font-semibold">{lr.note.totalChargedWeight}</p>
                  </div>
                )}
                {lr.note.ewayBillNo && (
                  <div>
                    <p className="text-muted-foreground">E-Way Bill No</p>
                    <p className="font-mono">{lr.note.ewayBillNo}</p>
                  </div>
                )}
                {lr.note.manualLrNo && (
                  <div>
                    <p className="text-muted-foreground">Manual LR No</p>
                    <p className="font-mono">{lr.note.manualLrNo}</p>
                  </div>
                )}
                {lr.note.importPermitNo && (
                  <div>
                    <p className="text-muted-foreground">Import Permit No</p>
                    <p className="font-mono">{lr.note.importPermitNo}</p>
                  </div>
                )}
                {lr.note.exportPermitNo && (
                  <div>
                    <p className="text-muted-foreground">Export Permit No</p>
                    <p className="font-mono">{lr.note.exportPermitNo}</p>
                  </div>
                )}
                {lr.note.addlTaxInvoiceNo && (
                  <div>
                    <p className="text-muted-foreground">Add Tax Invoice No</p>
                    <p className="font-mono">{lr.note.addlTaxInvoiceNo}</p>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <p className="text-sm text-muted-foreground">Insurance</p>
                <div className="mt-1">
                  {lr.note.isInsured ? (
                    <Badge variant="default">Insured</Badge>
                  ) : (
                    <Badge variant="secondary">Not Insured</Badge>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="font-semibold text-lg mb-3">Consignment Details</h2>
              {lr.details ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  {lr.details.riskType && (
                    <div>
                      <p className="text-muted-foreground">Risk Type</p>
                      <p>{lr.details.riskType}</p>
                    </div>
                  )}
                  {lr.details.owner && (
                    <div>
                      <p className="text-muted-foreground">Owner</p>
                      <p>{lr.details.owner}</p>
                    </div>
                  )}
                  {lr.details.linfoxVendorCode && (
                    <div>
                      <p className="text-muted-foreground">Linfox Vendor Code</p>
                      <p className="font-mono">{lr.details.linfoxVendorCode}</p>
                    </div>
                  )}
                  {lr.details.typeOfCnote && (
                    <div>
                      <p className="text-muted-foreground">Type of CNote</p>
                      <p>{lr.details.typeOfCnote}</p>
                    </div>
                  )}
                  {lr.details.vhcNo && (
                    <div>
                      <p className="text-muted-foreground">VHC No</p>
                      <p className="font-mono">{lr.details.vhcNo}</p>
                    </div>
                  )}
                  {lr.details.shipmentNo && (
                    <div>
                      <p className="text-muted-foreground">Shipment No</p>
                      <p className="font-mono">{lr.details.shipmentNo}</p>
                    </div>
                  )}
                  {lr.details.packagingType && (
                    <div>
                      <p className="text-muted-foreground">Packaging Type</p>
                      <p>{lr.details.packagingType}</p>
                    </div>
                  )}
                  {lr.details.saidToContain && (
                    <div>
                      <p className="text-muted-foreground">Said To Contain</p>
                      <p>{lr.details.saidToContain}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No consignment details</p>
              )}

              {lr.details?.specialInstructions && (
                <div className="mt-4">
                  <p className="text-muted-foreground text-sm mb-1">Special Instructions</p>
                  <p className="text-sm">{lr.details.specialInstructions}</p>
                </div>
              )}

              {lr.details?.remarks && (
                <div className="mt-4">
                  <p className="text-muted-foreground text-sm mb-1">Remarks</p>
                  <p className="text-sm">{lr.details.remarks}</p>
                </div>
              )}
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {lr.vehicle && (
                <div>
                  <h2 className="font-semibold text-lg mb-3">Vehicle</h2>
                  <div className="space-y-1 text-sm">
                    <p className="font-mono font-semibold">{lr.vehicle.vehicleNo}</p>
                    {lr.vehicle.vehicleType && <p>{lr.vehicle.vehicleType}</p>}
                  </div>
                </div>
              )}

              {lr.driver && (
                <div>
                  <h2 className="font-semibold text-lg mb-3">Driver</h2>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{lr.driver.driverName}</p>
                    {lr.driver.licenseNo && <p>License: {lr.driver.licenseNo}</p>}
                    {lr.driver.mobileNo && <p>Mobile: {lr.driver.mobileNo}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
