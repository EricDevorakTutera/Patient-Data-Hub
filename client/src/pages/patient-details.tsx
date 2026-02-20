import { useState } from "react";
import { useRoute } from "wouter";
import { usePatient, useDeletePatient, useUpdatePatient } from "@/hooks/use-patients";
import { Sidebar } from "@/components/Sidebar";
import { PatientForm } from "@/components/PatientForm";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  ArrowLeft, 
  Calendar, 
  Mail, 
  Phone, 
  MapPin, 
  Edit, 
  Trash2, 
  User,
  Activity,
  FileText
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

export default function PatientDetails() {
  const [, params] = useRoute("/patients/:id");
  const [, setLocation] = useLocation();
  const id = parseInt(params?.id || "0");
  const { data: patient, isLoading, error } = usePatient(id);
  const deleteMutation = useDeletePatient();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(id);
      setLocation("/patients");
    } catch (e) {
      // Handled by hook
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-muted-foreground text-sm">Loading patient profile...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center p-8">
          <h1 className="text-2xl font-bold mb-2">Patient Not Found</h1>
          <p className="text-muted-foreground mb-6">The patient record you're looking for doesn't exist or has been removed.</p>
          <Link href="/patients">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
        </main>
      </div>
    );
  }

  // Calculate age safely
  let age = "N/A";
  if (patient.dateOfBirth) {
    const dob = parseISO(patient.dateOfBirth);
    const today = new Date();
    let ageNum = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      ageNum--;
    }
    age = ageNum.toString();
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <div className="container max-w-5xl mx-auto p-4 md:p-8 animate-enter pb-20">
          
          {/* Navigation & Actions */}
          <div className="flex items-center justify-between mb-8">
            <Link href="/patients">
              <Button variant="ghost" className="pl-0 hover:pl-2 transition-all">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Patients
              </Button>
            </Link>
            
            <div className="flex gap-2">
              <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Edit className="mr-2 h-4 w-4" /> Edit Profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Patient Profile</DialogTitle>
                  </DialogHeader>
                  <PatientForm 
                    patient={patient} 
                    onSuccess={() => setIsEditOpen(false)} 
                  />
                </DialogContent>
              </Dialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-transparent shadow-none">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete 
                      <span className="font-semibold text-foreground"> {patient.firstName} {patient.lastName}'s</span> profile 
                      and remove all associated data from the system.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete Record
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Profile Header Card */}
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-6 md:p-8 mb-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row gap-6 relative z-10">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-slate-100 flex items-center justify-center text-3xl md:text-4xl font-bold text-slate-400 border-4 border-white shadow-lg">
                {patient.firstName[0]}{patient.lastName[0]}
              </div>
              
              <div className="flex-1 space-y-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    {patient.firstName} {patient.lastName}
                  </h1>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                      ID: #{patient.id.toString().padStart(6, '0')}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                      {patient.gender}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                      {age} years old
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground p-3 rounded-lg bg-background/50 border border-border/50">
                    <Phone className="h-4 w-4 text-primary" />
                    {patient.phone || "No phone number"}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground p-3 rounded-lg bg-background/50 border border-border/50">
                    <Mail className="h-4 w-4 text-primary" />
                    <span className="truncate">{patient.email || "No email address"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground p-3 rounded-lg bg-background/50 border border-border/50">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span className="truncate">{patient.address || "No address provided"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Medical Info */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Medical Notes */}
              <div className="bg-card rounded-xl shadow-sm border border-border/50 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-lg">Medical Notes</h3>
                </div>
                <div className="prose prose-sm max-w-none text-muted-foreground bg-secondary/30 p-4 rounded-lg border border-border/50 min-h-[120px]">
                  {patient.medicalNotes ? (
                    <p className="whitespace-pre-wrap">{patient.medicalNotes}</p>
                  ) : (
                    <p className="italic opacity-70">No medical notes recorded for this patient.</p>
                  )}
                </div>
              </div>

              {/* History / Timeline Placeholder */}
              <div className="bg-card rounded-xl shadow-sm border border-border/50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-lg">Recent Visits</h3>
                  </div>
                  <Button variant="outline" size="sm">View All</Button>
                </div>
                
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors border border-border/40">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary font-bold text-xs flex-col">
                        <span>OCT</span>
                        <span className="text-lg leading-none">{12 + i}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">General Checkup</h4>
                        <p className="text-sm text-muted-foreground">Dr. Sarah Wilson • Cardiology</p>
                      </div>
                      <Button variant="ghost" size="sm" className="self-center">Details</Button>
                    </div>
                  ))}
                  <div className="text-center pt-2">
                    <p className="text-xs text-muted-foreground">End of recent history</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Stats/Quick Info */}
            <div className="space-y-6">
              <div className="bg-card rounded-xl shadow-sm border border-border/50 p-6">
                <h3 className="font-semibold text-lg mb-4">Patient Overview</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Date of Birth</span>
                    <span className="text-sm font-medium">
                      {patient.dateOfBirth ? format(parseISO(patient.dateOfBirth), "MMMM d, yyyy") : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Registration Date</span>
                    <span className="text-sm font-medium">
                      {patient.createdAt ? format(new Date(patient.createdAt), "MMM d, yyyy") : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-muted-foreground">Insurance</span>
                    <span className="text-sm font-medium">Blue Cross</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary to-primary/80 rounded-xl shadow-lg shadow-primary/20 p-6 text-primary-foreground">
                <h3 className="font-semibold text-lg mb-2">Next Appointment</h3>
                <p className="opacity-90 text-sm mb-4">No upcoming appointments scheduled.</p>
                <Button variant="secondary" className="w-full bg-white text-primary hover:bg-white/90 border-none">
                  <Calendar className="mr-2 h-4 w-4" /> Schedule Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
