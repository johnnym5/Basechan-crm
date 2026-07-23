"use client";

import { useState, useMemo, useEffect } from 'react';
import { settingsMap } from './settingsMap';
import { cn } from '@/lib/utils';
import { SettingsCategoryView } from './SettingsCategoryView';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function SettingsHubLayout() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategoryId, setActiveCategoryId] = useState(settingsMap[0]?.id);

    const filteredSettingsMap = useMemo(() => {
        if (!searchQuery.trim()) {
            return settingsMap;
        }
        const lowercasedQuery = searchQuery.toLowerCase();
        return settingsMap
            .map(category => {
                const filteredItems = category.items.filter(
                    item =>
                        item.title.toLowerCase().includes(lowercasedQuery) ||
                        item.description.toLowerCase().includes(lowercasedQuery)
                );
                if (filteredItems.length > 0) {
                    return { ...category, items: filteredItems };
                }
                return null;
            })
            .filter((c): c is NonNullable<typeof c> => !!c);
    }, [searchQuery]);

    useEffect(() => {
        if (filteredSettingsMap.length > 0 && !filteredSettingsMap.find(c => c.id === activeCategoryId)) {
            setActiveCategoryId(filteredSettingsMap[0].id);
        } else if (filteredSettingsMap.length === 0) {
            setActiveCategoryId(undefined);
        }
    }, [filteredSettingsMap, activeCategoryId]);

    const activeCategory = useMemo(
        () => filteredSettingsMap.find(cat => cat.id === activeCategoryId),
        [activeCategoryId, filteredSettingsMap]
    );

    return (
        <div>
            <div className="relative mb-6 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search settings..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-10 bg-muted/50 border-border"
                />
            </div>
            <div className="flex flex-col md:flex-row gap-8 lg:gap-12 pt-4">
                {/* Left Rail (Master) */}
                <aside className="md:w-64 lg:w-72 shrink-0">
                    <div className="md:sticky md:top-24">
                        <h2 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3 px-4">Categories</h2>
                        <nav className="flex flex-col gap-1">
                            {filteredSettingsMap.map((category) => {
                                const isActive = category.id === activeCategoryId;
                                const Icon = category.icon;
                                return (
                                    <button
                                        key={category.id}
                                        onClick={() => setActiveCategoryId(category.id)}
                                        className={cn(
                                            "flex items-center gap-3 text-left p-3 rounded-full text-sm font-medium transition-colors duration-200",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "text-foreground/70 hover:bg-muted/50 hover:text-foreground"
                                        )}
                                    >
                                        <div className={cn("flex items-center justify-center h-8 w-8 rounded-full", isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <span>{category.title}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </aside>

                {/* Main Content (Detail) */}
                <main className="flex-1 min-w-0">
                    {activeCategory ? (
                        <SettingsCategoryView key={activeCategory.id} category={activeCategory} />
                    ) : searchQuery.trim() && (
                        <div className="text-center py-10 text-muted-foreground">
                            <p className="font-medium">No settings found for "{searchQuery}"</p>
                            <p className="text-sm mt-1">Try searching for something else.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}