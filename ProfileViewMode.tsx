"use client";

import { type Lead } from "./src/components/layout/columns";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Mail, Phone, Cake, User, MapPin, Globe, BookOpen, Target, MessageSquare, FileText, CheckSquare } from "lucide-react";

interface ProfileViewModeProps {
    lead: Lead;
}

const DataItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value?: string | null | Date }) => {
    if (!value && typeof value !== 'string') return null;
    const displayValue = value instanceof Date ? format(value, 'PPP') : value;
    return (
        <div className="flex items-start gap-4">
            <Icon className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
            <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium text-foreground">{displayValue || "—"}</p>
            </div>
        </div>
    );
};

const DataCard = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4">
        <h3 className="text-sm font-bold text-primary mb-4">{title}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {children}
        </div>
    </div>
);

export function ProfileViewMode({ lead }: ProfileViewModeProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="p-6 space-y-6"
        >
            <DataCard title="Contact & Demographics">
                <DataItem icon={Mail} label="Email" value={lead.email} />
                <DataItem icon={Phone} label="Mobile" value={lead.mobile} />
                <DataItem icon={Cake} label="Birthday" value={lead.birthday} />
                <DataItem icon={User} label="Gender" value={lead.gender} />
            </DataCard>

            <DataCard title="Location">
                <DataItem icon={Globe} label="Country" value={lead.country} />
                <DataItem icon={MapPin} label="State" value={lead.state} />
                <DataItem icon={MapPin} label="City" value={lead.city} />
            </DataCard>

            <DataCard title="Academic Intent & Tracking">
                <DataItem icon={BookOpen} label="Highest Education" value={lead.highestEducation} />
                <DataItem icon={Target} label="Area of Interest" value={lead.areaOfInterest} />
                <DataItem icon={FileText} label="Test Score" value={lead.testscore} />
                <DataItem icon={Globe} label="Destination Country" value={lead.destinationCountry} />
                <DataItem icon={CheckSquare} label="Lead Source" value={lead.source} />
                <DataItem icon={MessageSquare} label="Comment" value={lead.comment} />
            </DataCard>
        </motion.div>
    );
}