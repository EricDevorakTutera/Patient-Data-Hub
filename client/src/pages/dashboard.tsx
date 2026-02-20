import { useState } from "react";
import { usePatients } from "@/hooks/use-patients";
import { Sidebar } from "@/components/Sidebar";
import { PatientForm } from "@/components/PatientForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  FileText, 
  Loader2, 
  UserPlus
} from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, parseISO } from "date-fns";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { data: patients, isLoading, error } = usePatients(search);

  // Debounce search could be added here for optimization
  
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <div className="container max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-enter">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Patients</h1>
              <p className="text-muted-foreground mt-1">
                Manage patient records and medical histories.
              </p>
            </div>
            
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                  <Plus className="mr-2 h-4 w-4" /> Add Patient
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Patient</DialogTitle>
                  <DialogDescription>
                    Create a new patient profile. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <PatientForm onSuccess={() => setIsAddOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>

          {/* Search & Filters */}
          <div className="bg-card p-4 rounded-xl shadow-sm border border-border/50 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background border-border/50 focus:border-primary/50 transition-all"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="hidden sm:flex">
                Filter
              </Button>
              <Button variant="outline" className="hidden sm:flex">
                Sort
              </Button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-card rounded-xl shadow-sm border border-border/50 overflow-hidden">
            {isLoading ? (
              <div className="p-12 flex flex-col items-center justify-center text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
                <p>Loading patient records...</p>
              </div>
            ) : error ? (
              <div className="p-12 text-center text-destructive">
                <p>Failed to load patients. Please try again.</p>
              </div>
            ) : patients?.length === 0 ? (
              <div className="p-16 flex flex-col items-center justify-center text-center">
                <div className="bg-muted/50 p-4 rounded-full mb-4">
                  <UserPlus className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">No patients found</h3>
                <p className="text-muted-foreground max-w-sm mt-2 mb-6">
                  {search 
                    ? `No results found for "${search}". Try a different search term.` 
                    : "Get started by adding your first patient to the system."}
                </p>
                {!search && (
                  <Button onClick={() => setIsAddOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Patient
                  </Button>
                )}
              </div>
            ) : (
              <div className="relative overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-[250px]">Patient Name</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Date of Birth</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patients?.map((patient) => (
                      <TableRow key={patient.id} className="group hover:bg-muted/30 transition-colors">
                        <TableCell className="font-medium">
                          <Link href={`/patients/${patient.id}`}>
                            <div className="cursor-pointer hover:text-primary transition-colors">
                              <span className="block text-foreground font-semibold">
                                {patient.firstName} {patient.lastName}
                              </span>
                              <span className="text-xs text-muted-foreground font-normal">
                                ID: #{patient.id.toString().padStart(6, '0')}
                              </span>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                            {patient.gender}
                          </span>
                        </TableCell>
                        <TableCell>
                          {patient.dateOfBirth && format(parseISO(patient.dateOfBirth), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col text-sm">
                            <span className="text-foreground">{patient.phone || "—"}</span>
                            <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {patient.email || "—"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <Link href={`/patients/${patient.id}`}>
                                <DropdownMenuItem className="cursor-pointer">
                                  <FileText className="mr-2 h-4 w-4" /> View Details
                                </DropdownMenuItem>
                              </Link>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive focus:text-destructive">
                                Delete Record
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
