import { StudentsDataTable } from '@/components/students/students-data-table';

export default function StudentsPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-medium tracking-tight">Students</h1>
        <p className="text-muted-foreground">
          Manage all converted students in the system.
        </p>
      </div>
      <StudentsDataTable />
    </div>
  );
}