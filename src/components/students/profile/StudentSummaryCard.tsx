import { Student } from "@/lib/types";
import { format } from "date-fns";
import { 
  User, Mail, Phone, Calendar, MapPin, 
  GraduationCap, Globe, Target, Building, 
  Map, UserSquare, Edit
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface StudentSummaryCardProps {
  student: Student;
  onEdit: () => void;
}

export function StudentSummaryCard({ student, onEdit }: StudentSummaryCardProps) {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="bg-white rounded-[8px] border border-slate-200 shadow-sm overflow-hidden flex flex-col w-full h-fit sticky top-6">
      {/* Header Section */}
      <div className="p-6 pb-5 flex flex-col items-center text-center border-b border-slate-100">
        <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-semibold mb-4 shadow-inner">
          {getInitials(student.name || '')}
        </div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">{student.name}</h2>
        
        <div className="flex items-center gap-1.5 text-slate-500 mt-2 text-sm">
          <Mail className="w-4 h-4" />
          <a href={`mailto:${student.email}`} className="hover:text-blue-600 transition-colors">{student.email}</a>
        </div>
        
        <div className="flex items-center gap-1.5 text-slate-500 mt-1 text-sm">
          <Phone className="w-4 h-4" />
          <a href={`tel:${student.phone}`} className="hover:text-blue-600 transition-colors">{student.phone}</a>
        </div>

        <Button 
          onClick={onEdit} 
          variant="outline" 
          className="w-full mt-6 h-9 rounded-[8px] text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border-slate-200 shadow-sm transition-all duration-200"
        >
          <Edit className="w-3.5 h-3.5 mr-2" /> Edit Details
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Demographics */}
        <div className="p-5 border-b border-slate-100 space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Demographics</h3>
          
          <div className="grid grid-cols-1 gap-3 text-sm">
            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <Calendar className="w-4 h-4 opacity-70" /> <span>Birthday</span>
              </div>
              <span className="font-medium text-slate-700">
                {student.dob ? format(new Date(student.dob), 'dd MMM, yyyy') : '--'}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <User className="w-4 h-4 opacity-70" /> <span>Gender</span>
              </div>
              <span className="font-medium text-slate-700 capitalize">{student.gender || '--'}</span>
            </div>

            <div className="flex justify-between items-start">
              <div className="flex items-center text-slate-500 gap-2 pt-0.5">
                <MapPin className="w-4 h-4 opacity-70" /> <span>Location</span>
              </div>
              <div className="text-right flex flex-col font-medium text-slate-700">
                <span>{student.city || '--'}</span>
                <span className="text-xs text-slate-400 font-normal">{student.state}{student.state && student.country ? ', ' : ''}{student.country}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Academics */}
        <div className="p-5 border-b border-slate-100 space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Academics</h3>
          
          <div className="grid grid-cols-1 gap-3 text-sm">
            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <GraduationCap className="w-4 h-4 opacity-70" /> <span>Discipline</span>
              </div>
              <span className="font-medium text-slate-700 text-right max-w-[140px] truncate" title={student.course || student.areaOfInterest}>
                {student.course || student.areaOfInterest || '--'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <Target className="w-4 h-4 opacity-70" /> <span>Level</span>
              </div>
              <span className="font-medium text-slate-700 capitalize">{student.studyLevel || '--'}</span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <Building className="w-4 h-4 opacity-70" /> <span>Highest Edu</span>
              </div>
              <span className="font-medium text-slate-700">{student.highestEducation || '--'}</span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <Globe className="w-4 h-4 opacity-70" /> <span>Destination</span>
              </div>
              <span className="font-medium text-slate-700 capitalize">{student.destinationCountry || '--'}</span>
            </div>
          </div>
        </div>

        {/* Tracking */}
        <div className="p-5 space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Tracking</h3>
          
          <div className="grid grid-cols-1 gap-3 text-sm">
            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <Map className="w-4 h-4 opacity-70" /> <span>UTM Source</span>
              </div>
              <span className="font-medium text-slate-700 capitalize">{student.utmSource || '--'}</span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <UserSquare className="w-4 h-4 opacity-70" /> <span>Staff</span>
              </div>
              <span className="font-medium text-slate-700">{student.counselorName || '--'}</span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center text-slate-500 gap-2">
                <Building className="w-4 h-4 opacity-70" /> <span>Branch</span>
              </div>
              <span className="font-medium text-slate-700">{student.branch || '--'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
