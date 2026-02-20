import { Link } from "wouter";
import { type Patient } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Calendar, Phone, MapPin, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export function PatientCard({ patient }: { patient: Patient }) {
  const initials = `${patient.firstName[0]}${patient.lastName[0]}`;
  
  return (
    <Link href={`/patients/${patient.id}`}>
      <Card className="hover-card-effect cursor-pointer border-border/60 bg-white group">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 border-2 border-primary/10 bg-secondary text-primary font-bold">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                  {patient.firstName} {patient.lastName}
                </h3>
                <p className="text-sm text-muted-foreground">{patient.gender}, {format(new Date(patient.dateOfBirth), "yyyy")}</p>
              </div>
            </div>
            <div className="bg-secondary/50 p-2 rounded-full group-hover:bg-primary/10 transition-colors">
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary/60" />
              <span>DOB: {format(new Date(patient.dateOfBirth), "MMM d, yyyy")}</span>
            </div>
            {patient.phone && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 text-primary/60" />
                <span>{patient.phone}</span>
              </div>
            )}
            {patient.address && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground truncate">
                <MapPin className="w-4 h-4 text-primary/60" />
                <span className="truncate">{patient.address}</span>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-border/50 flex gap-2">
             <Badge variant="secondary" className="font-normal bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100">
               Active
             </Badge>
             {patient.medicalNotes && (
               <Badge variant="outline" className="font-normal text-muted-foreground">
                 Has Notes
               </Badge>
             )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
