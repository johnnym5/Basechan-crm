import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Student } from "@/lib/types";
import { useMaterialTheme } from "@/hooks/useMaterialTheme";
import { NotesTabContent } from "./tabs/NotesTabContent";
import { RemindersTabContent } from "./tabs/RemindersTabContent";

// --- Tab Pane Shells ---
// These are simple wrappers designed for lazy-loading/Suspense in the future.

const TimelineTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Timeline content coming soon...</div>;
const AssignedStaffTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Assigned Staff content coming soon...</div>;
const ShortlistedCoursesTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Shortlisted Courses content coming soon...</div>;
const PaymentsTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Payments content coming soon...</div>;
const CounsellingTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Counselling content coming soon...</div>;
const DocumentsTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Documents content coming soon...</div>;
const MessagesTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Messages content coming soon...</div>;
const AICallRecordsTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">AI Call Records content coming soon...</div>;
const PhoneCallRecordsTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Phone Call Records content coming soon...</div>;
const ReEnquiriesTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Re-Enquiries content coming soon...</div>;
const OtherServicesTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Other Services content coming soon...</div>;
const ActivityLogTab = () => <div className="p-6 bg-card rounded-3xl min-h-[400px]">Activity Log content coming soon...</div>;

interface StudentTabsProps {
  student: Student;
}

export function StudentTabs({ student }: StudentTabsProps) {
  // Initialize dynamic material theme
  useMaterialTheme();

  const [activeTab, setActiveTab] = useState("timeline");

  const tabs = [
    { id: "timeline", label: "Timeline", component: <TimelineTab /> },
    { id: "assigned-staff", label: "Assigned Staff", component: <AssignedStaffTab /> },
    { id: "reminder", label: "Reminders", component: <RemindersTabContent /> },
    { id: "notes", label: "Notes", component: <NotesTabContent /> },
    { id: "shortlisted-courses", label: "Shortlisted Courses", component: <ShortlistedCoursesTab /> },
    { id: "payments", label: "Payments", component: <PaymentsTab /> },
    { id: "counselling", label: "Counselling", component: <CounsellingTab /> },
    { id: "documents", label: "Documents", component: <DocumentsTab /> },
    { id: "messages", label: "Messages", component: <MessagesTab /> },
    { id: "ai-calls", label: "AI Call Records", component: <AICallRecordsTab /> },
    { id: "phone-calls", label: "Phone Call Records", component: <PhoneCallRecordsTab /> },
    { id: "re-enquiries", label: "Re-Enquiries", component: <ReEnquiriesTab /> },
    { id: "other-services", label: "Other Services", component: <OtherServicesTab /> },
    { id: "activity-log", label: "Activity Log", component: <ActivityLogTab /> },
  ];

  return (
    <div className="w-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col">
        {/* Material Secondary Navigation */}
        <div className="bg-background mb-6 sticky top-6 z-10 w-full overflow-hidden border-b border-border/40 pb-1">
          <ScrollArea className="w-full whitespace-nowrap">
            <TabsList className="h-14 w-max flex gap-2 bg-transparent justify-start p-0">
              {tabs.map((tab) => (
                <TabsTrigger 
                  key={tab.id} 
                  value={tab.id}
                  className="h-10 px-5 text-sm font-medium tracking-wide rounded-full text-foreground/80 data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground data-[state=active]:shadow-none transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>
        </div>

        {/* Tab Panes */}
        <div className="w-full relative">
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="mt-0 outline-none animate-in fade-in duration-300">
              {tab.component}
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  );
}
