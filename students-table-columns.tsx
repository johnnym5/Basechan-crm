'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';

import { Student } from '@/types/student';
import { formatDate, formatEmpty } from '@/lib/formatters';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export const studentsTableColumns: ColumnDef<Student>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Student
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const student = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            {/* Assuming student might have an avatarUrl in the future */}
            <AvatarImage src={''} />
            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{student.name}</span>
            <span className="text-sm text-muted-foreground">
              {student.email}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'nationality',
    header: 'Nationality',
    cell: ({ row }) => formatEmpty(row.original.nationality),
  },
  {
    accessorKey: 'preferredDestination',
    header: 'Destination',
    cell: ({ row }) => formatEmpty(row.original.preferredDestination),
  },
  {
    accessorKey: 'preferredIntake',
    header: 'Intake',
    cell: ({ row }) => formatEmpty(row.original.preferredIntake),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Date Converted
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
];