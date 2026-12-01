'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useUserStore, type UserProfile, type UserRole } from '@/store/useUserStore';
import { useUIStore } from '@/store/useUIStore';
import { useToast } from '@/hooks/use-toast';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MaterialFilledInput } from '@/components/ui/MaterialFilledInput';
import { MaterialFilledSelect } from '@/components/ui/MaterialFilledSelect';
import { Form, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Edit, ChevronLeft, Users, Trash2, Search } from 'lucide-react';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const userProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  email: z.string().email('A valid email is required.'),
  role: z.enum(['Super Admin', 'Agent', 'Manager', 'Counselor']),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof userProfileSchema>;

const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'Super Admin', label: 'Super Admin' },
  { value: 'Agent', label: 'Agent' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Counselor', label: 'Counselor' },
];

export function UserManagementModal({ isOpen, onClose }: UserManagementModalProps) {
  const { toast } = useToast();
  const { users, addUser, updateUser, deleteUser } = useUserStore();
  const { openModal } = useUIStore();

  const [view, setView] = React.useState<'list' | 'form'>('list');
  const [currentItem, setCurrentItem] = React.useState<UserProfile | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortConfig, setSortConfig] = React.useState<{ key: keyof UserProfile; direction: 'ascending' | 'descending' } | null>({ key: 'firstName', direction: 'ascending' });

  const form = useForm<FormValues>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: { firstName: '', lastName: '', email: '', role: 'Agent', isActive: true },
  });

  React.useEffect(() => {
    if (view === 'form') {
      form.reset(
        currentItem
          ? { ...currentItem }
          : { firstName: '', lastName: '', email: '', role: 'Agent', isActive: true }
      );
    }
  }, [view, currentItem, form]);

  const handleAddNew = () => {
    setCurrentItem(null);
    setView('form');
  };

  const handleEdit = (item: UserProfile) => {
    setCurrentItem(item);
    setView('form');
  };

  const handleBackToList = () => {
    setView('list');
    setCurrentItem(null);
  };

  const onSubmit = (data: FormValues) => {
    if (currentItem) {
      updateUser(currentItem.id, data);
      toast({ title: '✅ User Updated', description: `"${data.firstName} ${data.lastName}" has been saved.` });
    } else {
      addUser(data);
      toast({ title: '✅ User Added', description: `A new user profile has been created.` });
    }
    handleBackToList();
  };

  const handleDelete = (user: UserProfile) => {
    openModal('confirm-delete', {
      title: 'Delete User?',
      description: `Are you sure you want to permanently delete the user "${user.firstName} ${user.lastName}"? This action cannot be undone.`,
      onConfirm: () => {
        deleteUser(user.id);
        toast({ title: '🗑️ User Deleted', description: `The user profile has been removed.` });
      },
    });
  };

  const filteredUsers = users.filter(user =>
    user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedUsers = React.useMemo(() => {
    let sortableUsers = [...filteredUsers];
    if (sortConfig !== null) {
      sortableUsers.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue === undefined || bValue === undefined) return 0;
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [filteredUsers, sortConfig]);

  const variants = {
    enter: { opacity: 0, x: 30 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl p-0 bg-background rounded-[28px] overflow-hidden">
        <DialogHeader className="p-6 flex-row items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <DialogTitle className="text-2xl font-normal tracking-tight">
              {view === 'list' ? 'Users & Agents' : (currentItem ? 'Edit User' : 'Add New User')}
            </DialogTitle>
            <DialogDescription>
              {view === 'list' ? 'Manage system access, profiles, and roles.' : 'Fill in the user details below.'}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="px-6 pb-6 min-h-[60vh] relative overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              {view === 'list' ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-end mb-4 gap-2">
                    <div className="relative flex-1">
                      <MaterialFilledInput
                        label="Search"
                        placeholder="Filter by name, email, or role..."
                        id="user-search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        prefix={<Search className="h-4 w-4" />}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label className="text-xs text-muted-foreground px-1">Sort by</Label>
                      <Select
                        value={sortConfig ? `${sortConfig.key}-${sortConfig.direction}` : ''}
                        onValueChange={(value) => {
                          if (!value) { setSortConfig(null); return; }
                          const [key, direction] = value.split('-') as [keyof UserProfile, 'ascending' | 'descending'];
                          setSortConfig({ key, direction });
                        }}
                      >
                        <SelectTrigger className="w-[180px] h-14 bg-gray-100/80 dark:bg-black/20 border-b-2 border-input/50 rounded-t-md focus:ring-0 focus:ring-offset-0"><SelectValue placeholder="Sort by..." /></SelectTrigger>
                        <SelectContent><SelectItem value="firstName-ascending">Name (A-Z)</SelectItem><SelectItem value="firstName-descending">Name (Z-A)</SelectItem><SelectItem value="role-ascending">Role (A-Z)</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleAddNew} className="rounded-full h-14">
                      <Plus className="mr-2 h-4 w-4" /> Add New User
                    </Button>
                  </div>
                  {sortedUsers.length > 0 ? sortedUsers.map((user) => (
                    <div key={user.id} className="flex items-center p-3 rounded-lg bg-muted/50">
                      <Avatar className="h-10 w-10 mr-4">
                        <AvatarImage src={user.avatarUrl} />
                        <AvatarFallback>{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="secondary" className="font-medium">{user.role}</Badge>
                        <Badge variant={user.isActive ? 'default' : 'outline'} className={user.isActive ? 'bg-green-100 text-green-800' : ''}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(user)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  )) : (
                    <p className="text-center text-muted-foreground py-8">No users found matching your search.</p>
                  )}
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="firstName" render={({ field }) => (<FormItem><MaterialFilledInput label="First Name *" id="firstName" {...field} /><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="lastName" render={({ field }) => (<FormItem><MaterialFilledInput label="Last Name *" id="lastName" {...field} /><FormMessage /></FormItem>)} />
                    </div>
                    <FormField control={form.control} name="email" render={({ field }) => (<FormItem><MaterialFilledInput label="Email *" id="email" type="email" {...field} /><FormMessage /></FormItem>)} />
                    <div className="grid grid-cols-2 gap-4 items-end">
                      <FormField control={form.control} name="role" render={({ field }) => (<FormItem><MaterialFilledSelect label="Role" placeholder="Select a role..." items={roleOptions} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="isActive" render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center gap-4 p-3 rounded-lg bg-gray-100/80 dark:bg-black/20 h-14">
                            <Label htmlFor="isActive" className="text-sm font-medium text-muted-foreground">Status</Label>
                            <div className="flex-1 flex justify-end">
                              <Switch id="isActive" checked={field.value} onCheckedChange={field.onChange} />
                            </div>
                          </div>
                        </FormItem>
                      )} />
                    </div>
                    <div className="flex justify-between items-center pt-8">
                      <Button type="button" variant="ghost" onClick={handleBackToList}>
                        <ChevronLeft className="mr-2 h-4 w-4" /> Cancel
                      </Button>
                      <Button type="submit" className="rounded-full">Save User</Button>
                    </div>
                  </form>
                </Form>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
