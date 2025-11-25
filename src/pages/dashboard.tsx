import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, TruckIcon, Package, Plus, Eye, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  // Mock data - todo: remove mock functionality
  const stats = [
    {
      title: "Total LRs",
      value: "248",
      icon: FileText,
      change: "+12 this month",
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      title: "In Transit",
      value: "42",
      icon: TruckIcon,
      change: "Active shipments",
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50 dark:bg-amber-950/30",
    },
    {
      title: "Delivered",
      value: "206",
      icon: Package,
      change: "This month: 58",
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-50 dark:bg-green-950/30",
    },
  ];

  const recentLRs = [
    {
      id: "LR001234",
      date: "2024-01-20",
      consignor: "ABC Enterprises",
      consignee: "XYZ Industries",
      vehicle: "MH-12-AB-1234",
      status: "in-transit",
    },
    {
      id: "LR001235",
      date: "2024-01-20",
      consignor: "Global Traders",
      consignee: "Metro Logistics",
      vehicle: "GJ-01-CD-5678",
      status: "delivered",
    },
    {
      id: "LR001236",
      date: "2024-01-19",
      consignor: "Prime Movers",
      consignee: "City Warehouse",
      vehicle: "DL-3C-EF-9012",
      status: "in-transit",
    },
  ];

  const getStatusBadge = (status: string) => {
    if (status === "delivered") {
      return (
        <Badge className="bg-green-600 hover:bg-green-700 text-white border-0">
          Delivered
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">
        In Transit
      </Badge>
    );
  };

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight">
              Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Overview of your lorry receipt operations
            </p>
          </div>
          <Link href="/create">
            <Button size="lg" className="gap-2" data-testid="button-create-lr">
              <Plus className="h-5 w-5" />
              New LR
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover-elevate border-border overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent LRs */}
        <Card className="border-border">
          <CardHeader className="border-b bg-muted/30">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-semibold">
                  Recent Lorry Receipts
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Your latest transport documents
                </p>
              </div>
              <Link href="/lrs">
                <Button variant="ghost" className="gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentLRs.map((lr) => (
                <div
                  key={lr.id}
                  className="group flex items-center gap-4 p-5 rounded-lg border border-border hover-elevate active-elevate-2 transition-all"
                  data-testid={`lr-item-${lr.id}`}
                >
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-base font-semibold text-foreground">
                        {lr.id}
                      </span>
                      {getStatusBadge(lr.status)}
                      <span className="text-sm text-muted-foreground">
                        {lr.date}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div className="space-y-0.5">
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">
                          From
                        </div>
                        <div className="font-medium text-foreground">
                          {lr.consignor}
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">
                          To
                        </div>
                        <div className="font-medium text-foreground">
                          {lr.consignee}
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">
                          Vehicle
                        </div>
                        <div className="font-mono font-medium text-foreground">
                          {lr.vehicle}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Link href={`/lr/${lr.id}`}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`button-view-${lr.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
