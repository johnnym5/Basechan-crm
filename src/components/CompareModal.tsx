"use client";

import { X, Target, Building2, UserCog, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: any[];
  type: 'student' | 'lead' | 'personnel' | 'institution';
}

export function CompareModal({ isOpen, onClose, items, type }: CompareModalProps) {
  if (!isOpen || items.length === 0) return null;

  const renderIcon = () => {
    switch (type) {
      case 'student': return <GraduationCap className="w-5 h-5 text-primary" />;
      case 'lead': return <Target className="w-5 h-5 text-amber-500" />;
      case 'personnel': return <UserCog className="w-5 h-5 text-emerald-500" />;
      case 'institution': return <Building2 className="w-5 h-5 text-blue-500" />;
    }
  };

  const getTitle = () => {
    switch (type) {
      case 'student': return "Student Comparison";
      case 'lead': return "Lead Comparison";
      case 'personnel': return "Personnel Comparison";
      case 'institution': return "University Comparison";
    }
  };

  const getAttributes = () => {
    switch (type) {
      case 'student':
        return [
          { label: 'Name', key: 'name' },
          { label: 'Email', key: 'email' },
          { label: 'Pipeline Stage', key: 'status', isBadge: true },
          { label: 'Model', key: 'businessModel' },
          { label: 'University', key: 'university' },
          { label: 'Branch', key: 'branch' },
        ];
      case 'lead':
        return [
          { label: 'Name', key: 'name' },
          { label: 'Email', key: 'email' },
          { label: 'Stage', key: 'stage', isBadge: true },
          { label: 'Model', key: 'businessModel' },
          { label: 'Country', key: 'country' },
          { label: 'Goal', key: 'studyGoal' },
        ];
      case 'personnel':
        return [
          { label: 'Name', key: 'name' },
          { label: 'Email', key: 'email' },
          { label: 'Role', key: 'role', isBadge: true },
          { label: 'Organisation', key: 'organisationName' },
          { label: 'Status', key: 'status' },
          { label: 'Last Login', key: 'lastLogin' },
        ];
      case 'institution':
        return [
          { label: 'University Name', key: 'name' },
          { label: 'Country', key: 'country' },
          { label: 'Intake Status', key: 'intakeStatus', isBadge: true },
          { label: 'Programs Count', key: 'programCount' },
        ];
    }
  };

  const attributes = getAttributes();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm" 
        onClick={onClose} 
      />
      <div className="relative w-full max-w-5xl bg-card border shadow-2xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary z-10" />
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-muted/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
              {renderIcon()}
            </div>
            <div>
              <h2 className="text-xl font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                {getTitle()}
              </h2>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                Comparing {items.length} items side-by-side
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-destructive/10 hover:text-destructive">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-6 scrollbar-styled">
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr>
                <th className="p-4 text-left font-black uppercase text-[10px] tracking-widest text-muted-foreground border-b border-r bg-muted/5 w-48 sticky left-0 z-10">Attribute</th>
                {items.map((item, idx) => (
                  <th key={idx} className="p-4 text-left font-black text-lg uppercase text-foreground border-b min-w-[200px]">
                    {item.name || 'Unnamed'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {attributes.map((attr, idx) => (
                <tr key={idx} className="group hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-bold uppercase text-xs text-muted-foreground border-b border-r bg-muted/5 sticky left-0 z-10">
                    {attr.label}
                  </td>
                  {items.map((item, itemIdx) => {
                    let val = item[attr.key];
                    if (type === 'institution' && attr.key === 'programCount') {
                      val = item.programmes?.length || 0;
                    }
                    
                    return (
                      <td key={itemIdx} className="p-4 border-b font-medium text-sm text-foreground">
                        {attr.isBadge ? (
                          <Badge variant="outline" className="font-black uppercase text-[10px] bg-background">
                            {val || 'N/A'}
                          </Badge>
                        ) : (
                          val || 'N/A'
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
