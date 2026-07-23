"use client";

import { type SettingsCategory, type SettingItem } from '@/lib/config/settingsMap';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { Badge } from '@/components/ui/badge';
import { ChevronRight } from 'lucide-react';

interface SettingsCategoryViewProps {
    category: SettingsCategory;
}

export function SettingsCategoryView({ category }: SettingsCategoryViewProps) {
    const openModal = useUIStore((state) => state.openModal);
    const userProfile = useAuthStore((state) => state.profile);

    const handleItemClick = (item: SettingItem) => {
        openModal(item.modal, item.modalData);
    };

    // Filter items based on the user's role.
    // We assume `userProfile.role` is a string like 'Admin'.
    // This might need adjustment if the UserProfile type has a different structure (e.g., `userProfile.role.name`).
    const visibleItems = category.items.filter(item => {
        if (!item.allowedRoles || item.allowedRoles.length === 0) {
            return true; // If no roles are specified, the item is visible to everyone.
        }
        // @ts-ignore because UserProfile type is not available in context.
        const userRole = userProfile?.role;
        return userRole && item.allowedRoles.includes(userRole);
    });

    if (visibleItems.length === 0) {
        return null; // Don't render the category if no items are visible to the user.
    }

    return (
        <div className="animate-in fade-in-50 duration-300">
            <h2 className="text-xl font-semibold tracking-tight mb-6">{category.title}</h2>
            <div className="border rounded-2xl overflow-hidden">
                {visibleItems.map((item, index) => (
                    <button
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className="w-full text-left flex items-center justify-between p-4 transition-colors hover:bg-muted/50"
                    >
                        <div className="flex-1 min-w-0 pr-4">
                            <div className="flex items-center gap-2 mb-0.5">
                                <p className="font-medium text-foreground truncate">{item.title}</p>
                                {item.isNew && <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 rounded-full text-xs font-bold">New</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                    </button>
                ))}
            </div>
        </div>
    );
}