import { useRoute, Link } from "wouter";
import { usePatient, useDeletePatient } from "@/hooks/use-patients";
import Layout from "@/components/layout";
import { PatientForm } from "@/components/patient-form";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Calendar, 
  Mail, 
  Phone, 
  MapPin, 
  Trash2, 
  FileText,
  Activity,
  Edit,
  Clock
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useLocation } from "wouter";

export default function PatientDetails() {
  const [match, params] = useRoute("/patients/:id");
  const id = parseInt(params?.id || "0");
  const { data: patient, isLoading, error } = usePatient(id);
  const deleteMutation = useDeletePatient();
  const [, setLocation] = useLocation();

  if (isLoading) return <DetailsSkeleton />;
  
  if (error || !patient) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
          <h2 className="text-2xl font-bold text-destructive mb-2">Patient Not Found</h2>
          <p className="text-muted-foreground mb-6">The patient record you are looking for does not exist.</p>
          <Link href="/">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleDelete = () => {
    deleteMutation.mutate(id, {
      onSuccess: () => setLocation("/")
    });
  };

  const initials = `${patient.firstName[0]}${patient.lastName[0]}`;

  return (
    <Layout>
      {/* Back & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
        
        <div className="flex gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive hover:bg-destructive/5 border-destructive/20">
                <Trash2 className="w-4 h-4 mr-2" /> Delete Record
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the patient record for 
                  <span className="font-semibold text-foreground"> {patient.firstName} {patient.lastName}</span>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          
          <PatientForm 
            patient={patient} 
            trigger={
              <Button>
                <Edit className="w-4 h-4 mr-2" /> Edit Details
              </Button>
            }
          />
        </div>
      </div>

      {/* Main Profile Header */}
      <div className="bg-white rounded-2xl p-8 border border-border/60 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 relative z-10">
          <Avatar className="w-24 h-24 text-2xl border-4 border-white shadow-xl bg-gradient-to-br from-primary to-primary/80 text-white">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">
              {patient.firstName} {patient.lastName}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full">
                <Activity className="w-4 h-4 text-primary" />
                <span className="font-medium">{patient.gender}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="font-medium">{format(new Date(patient.dateOfBirth), "MMMM d, yyyy")}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full">
                <Clock className="w-4 h-4 text-primary" />
                <span className="font-medium">Registered {format(new Date(patient.createdAt || new Date()), "MMM yyyy")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Information */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Phone</p>
                <p className="font-medium text-foreground">{patient.phone || "No phone provided"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</p>
                <p className="font-medium text-foreground">{patient.email || "No email provided"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Address</p>
                <p className="font-medium text-foreground">{patient.address || "No address provided"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Medical Notes */}
        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" /> Medical History & Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patient.medicalNotes ? (
              <div className="bg-secondary/30 p-6 rounded-xl border border-border/50 text-foreground leading-relaxed whitespace-pre-wrap">
                {patient.medicalNotes}
              </div>
            ) : (
              <div className="text-center py-12 bg-secondary/20 rounded-xl border border-dashed border-border">
                <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No medical notes recorded for this patient.</p>
                <Button variant="link" className="text-primary" onClick={() => document.querySelector<HTMLButtonElement>('button[data-dialog-trigger]')?.click()}>
                  Add notes now
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function DetailsSkeleton() {
  return (
    <Layout>
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 lg:col-span-2 rounded-xl" />
        </div>
      </div>
    </Layout>
  );
}
