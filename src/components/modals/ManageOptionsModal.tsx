'use client';

import * as React from 'react';
import { useSettingsStore, DropdownOption } from '@/store/useSettingsStore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Edit, Plus, Save, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type FieldKey = keyof Omit<ReturnType<typeof useSettingsStore.getState>, 'addOption' | 'updateOption' | 'deleteOption'>;

interface ManageOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  fieldKey: FieldKey;
  title: string;
}

export function ManageOptionsModal({ isOpen, onClose, fieldKey, title }: ManageOptionsModalProps) {
  const { toast } = useToast();
  const options = useSettingsStore((state) => state[fieldKey]);
  const { addOption, updateOption, deleteOption } = useSettingsStore();

  const [newOptionLabel, setNewOptionLabel] = React.useState('');
  const [editingValue, setEditingValue] = React.useState<string | null>(null);
  const [editingLabel, setEditingLabel] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleAddOption = () => {
    if (!newOptionLabel.trim()) return;
    const newValue = newOptionLabel.trim().toLowerCase().replace(/\s+/g, '_');
    if (options.some(opt => opt.value === newValue)) {
      toast({
        variant: 'destructive',
        title: 'Duplicate Value',
        description: 'An option with this value already exists.',
      });
      return;
    }
    addOption(fieldKey, { value: newValue, label: newOptionLabel.trim() });
    setNewOptionLabel('');
  };

  const handleStartEdit = (option: DropdownOption) => {
    setEditingValue(option.value);
    setEditingLabel(option.label);
  };

  const handleSaveEdit = () => {
    if (!editingValue || !editingLabel.trim()) return;
    updateOption(fieldKey, editingValue, editingLabel.trim());
    setEditingValue(null);
    setEditingLabel('');
  };

  const handleCancelEdit = () => {
    setEditingValue(null);
    setEditingLabel('');
  };

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage {title}</DialogTitle>
          <DialogDescription>Add, edit, or remove options for the "{title}" field.</DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="flex gap-2">
            <Input placeholder="New option label..." value={newOptionLabel} onChange={(e) => setNewOptionLabel(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddOption()} />
            <Button onClick={handleAddOption} size="icon" className="flex-shrink-0"><Plus className="h-4 w-4" /></Button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={`Search ${options.length} options...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="space-y-2 border-t pt-4">
            {filteredOptions.length > 0 ? filteredOptions.map((option) => (
              <div key={option.value} className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                {editingValue === option.value ? (
                  <><Input value={editingLabel} onChange={(e) => setEditingLabel(e.target.value)} className="h-9" onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()} /><Button onClick={handleSaveEdit} size="icon" variant="ghost" className="text-green-600 hover:text-green-700"><Save className="h-4 w-4" /></Button><Button onClick={handleCancelEdit} size="icon" variant="ghost"><Trash2 className="h-4 w-4" /></Button></>
                ) : (
                  <><div className="flex-1"><p className="text-sm font-medium">{option.label}</p><p className="text-xs text-muted-foreground">Value: {option.value}</p></div><Button onClick={() => handleStartEdit(option)} size="icon" variant="ghost"><Edit className="h-4 w-4" /></Button><Button onClick={() => deleteOption(fieldKey, option.value)} size="icon" variant="ghost" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button></>
                )}
              </div>
            )) : (
              <p className="text-sm text-muted-foreground text-center py-4">No options found.</p>
            )}
          </div>
        </div>

        <DialogFooter><Button variant="outline" onClick={onClose}>Done</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}