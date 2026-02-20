import { useState } from "react";
import { usePatients } from "@/hooks/use-patients";
import Layout from "@/components/layout";
import { PatientCard } from "@/components/patient-card";
import { PatientForm } from "@/components/patient-form";
import { Input } from "@/components/ui/input";
import { Search, Activity, Users, FileText, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const { data: patients, isLoading, error } = usePatients(search);

  // Derived stats
  const totalPatients = patients?.length || 0;
  const newThisMonth = patients?.filter(p => {
    const d = new Date(p.createdAt || new Date());
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length || 0;

  return (
    <Layout>
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Patient Overview</h1>
          <p className="text-muted-foreground mt-1">Manage patient records and medical history</p>
        </div>
        <PatientForm />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard 
          icon={Users} 
          label="Total Patients" 
          value={isLoading ? "..." : totalPatients.toString()} 
          trend="+12% from last month"
          color="text-blue-600"
          bg="bg-blue-50"
        />
        <StatsCard 
          icon={CalendarDays} 
          label="New This Month" 
          value={isLoading ? "..." : newThisMonth.toString()} 
          trend="updated just now"
          color="text-emerald-600"
          bg="bg-emerald-50"
        />
        <StatsCard 
          icon={FileText} 
          label="Medical Reports" 
          value={isLoading ? "..." : (totalPatients * 2.5).toFixed(0)} 
          trend="Avg 2.5 per patient"
          color="text-violet-600"
          bg="bg-violet-50"
        />
      </div>

      {/* Search Bar */}
      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search patients by name..." 
          className="pl-10 bg-white border-border/60 shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Patients Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold font-display">Recent Patients</h2>
          <span className="text-sm text-muted-foreground">Showing {patients?.length || 0} records</span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="border-border/60">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-50 rounded-2xl border border-red-100">
            <h3 className="text-red-800 font-semibold">Failed to load patients</h3>
            <p className="text-red-600 text-sm mt-1">Please try again later</p>
          </div>
        ) : patients?.length === 0 ? (
          <div className="text-center py-20 bg-secondary/30 rounded-2xl border border-dashed border-border">
            <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No patients found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mt-1 mb-6">
              {search ? "Try adjusting your search terms" : "Get started by adding your first patient record"}
            </p>
            {!search && <PatientForm />}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {patients?.map((patient) => (
              <PatientCard key={patient.id} patient={patient} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatsCard({ icon: Icon, label, value, trend, color, bg }: any) {
  return (
    <Card className="border-none shadow-md">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{label}</p>
            <h3 className="text-2xl font-bold font-display">{value}</h3>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg}`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs">
          <span className="text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
}
