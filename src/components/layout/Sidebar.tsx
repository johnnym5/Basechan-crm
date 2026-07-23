"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  Pin,
  PinOff,
  Kanban,
  CheckSquare,
  Settings,
  ChevronDown,
  ChevronRight,
  WalletCards,
  Building2,
  Search,
  FileText,
  Plane,
  Globe,
  CheckCircle2,
  Lock,
  History,
  Star
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { FEATURE_TEMPLATES } from '@/lib/rbac';

const FAVORITES_KEY = 'basechan-favorites';

export type FavoriteItem = {
  id: string;
  name: string;
  href: string;
  type: 'student' | 'institution' | 'application' | 'program';
};

export const useFavorites = () => {
  const [items, setItems] = useState<FavoriteItem[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const storedItems = localStorage.getItem(FAVORITES_KEY);
      if (storedItems) {
        setItems(JSON.parse(storedItems));
      }
    } catch (error) {
      console.error("Failed to load favorites from localStorage", error);
    }
  }, []);

  const saveItems = (newItems: FavoriteItem[]) => {
    setItems(newItems);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newItems));
    } catch (error) {
      console.error("Failed to save favorites to localStorage", error);
    }
  };

  const toggleFavorite = useCallback((itemToToggle: FavoriteItem) => {
    setItems(currentItems => {
      const isAlreadyFavorite = currentItems.some(item => item.id === itemToToggle.id);
      let updatedItems;
      if (isAlreadyFavorite) {
        updatedItems = currentItems.filter(item => item.id !== itemToToggle.id);
      } else {
        updatedItems = [...currentItems, itemToToggle];
      }
      saveItems(updatedItems);
      return updatedItems;
    });
  }, []);

  const isFavorite = useCallback((itemId: string) => items.some(item => item.id === itemId), [items]);

  return { favoriteItems: items, toggleFavorite, isFavorite };
};

const RECENTLY_VIEWED_KEY = 'basechan-recently-viewed';
const MAX_RECENT_ITEMS = 5;

export type RecentlyViewedItem = {
  id: string;
  name: string;
  href: string;
  type: 'student' | 'institution' | 'application' | 'program';
};

export const useRecentlyViewed = () => {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const storedItems = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (storedItems) {
        setItems(JSON.parse(storedItems));
      }
    } catch (error) {
      console.error("Failed to load recently viewed items from localStorage", error);
    }
  }, []);

  const addRecentlyViewed = useCallback((newItem: RecentlyViewedItem) => {
    setItems(currentItems => {
      const updatedItems = [
        newItem,
        ...currentItems.filter(item => item.id !== newItem.id)
      ].slice(0, MAX_RECENT_ITEMS);

      try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updatedItems));
      } catch (error) {
        console.error("Failed to save recently viewed items to localStorage", error);
      }

      return updatedItems;
    });
  }, []);

  return { recentlyViewedItems: items, addRecentlyViewed };
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, studentName: 'My Portal', agentName: 'Agent Portal' },
  {
    id: 'recruitment',
    name: 'Recruitment',
    icon: Users,
    auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations', 'finance', 'student'],
    subItems: [
      { id: 'students', name: 'Leads Management', href: '/dashboard/leads-management', icon: Users, agentName: 'My Students', auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations', 'finance'] },
      { id: 'leads-management', name: 'Leads Management', href: '/dashboard/leads-management', icon: Users, agentName: 'My Students', auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations', 'finance'] },
      { id: 'pipeline', name: 'Pipelines', href: '/dashboard/pipeline', icon: Kanban, auth: ['admin', 'superadmin', 'operations'] },
      { id: 'applications', name: 'Admissions Dashboard', href: '/dashboard/admissions', icon: FileText, studentName: 'My Applications', auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance', 'student'] },
    ]
  },
  {
    id: 'academics',
    name: 'Academics',
    icon: Globe,
    auth: ['admin', 'superadmin', 'counselor', 'operations', 'teacher'],
    subItems: [
      { id: 'programs', name: 'Course Search', href: '/dashboard/programs', icon: Search },
      { id: 'institutions', name: 'Universities', href: '/dashboard/institutions', icon: Building2, auth: ['admin', 'superadmin', 'operations', 'counselor'] },
      { id: 'discovery', name: 'Discovery', href: '/dashboard/discovery', icon: Globe, auth: ['admin', 'superadmin', 'counselor', 'operations'] },
      { id: 'attendance', name: 'Attendance', href: '/dashboard/attendance', icon: CheckCircle2, auth: ['admin', 'superadmin', 'teacher', 'operations', 'counselor'] },
    ]
  },
  {
    id: 'operations',
    name: 'Operations',
    icon: CheckSquare,
    auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance'],
    subItems: [
      { id: 'tasks', name: 'Task Center', href: '/dashboard/tasks', icon: CheckSquare, auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance'] },
      { id: 'finance', name: 'Financial Hub', href: '/dashboard/finance', icon: WalletCards, auth: ['admin', 'superadmin', 'finance'] },
      { id: 'visa', name: 'Visa Command', href: '/dashboard/visa', icon: Plane, auth: ['admin', 'superadmin', 'counselor', 'operations'] },
    ]
  },
  { id: 'settings', name: 'Admin Center', href: '/dashboard/settings', icon: Settings, auth: ['admin', 'superadmin'] },
];

type NavItem = (typeof NAV_ITEMS)[number];

export default function Sidebar() {
  const pathname = usePathname();
  const { profile, isStudent, isAgent, featureStatus } = useAuth();
  const [isPinned, setIsPinned] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const { recentlyViewedItems } = useRecentlyViewed();
  const { favoriteItems } = useFavorites();

  const isExpanded = isPinned || isHovered;

  const Highlight = ({ text, query }: { text: string; query: string }) => {
    if (!query.trim()) {
      return <>{text}</>;
    }
    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'));
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={index} className="bg-white/20 rounded-sm">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleMenuToggle = (id: string) => {
    if (isExpanded) {
      setOpenMenus(prev => ({ ...prev, [id]: !prev[id] }));
    }
  };

  const getDisplayName = (item: { name: string, studentName?: string, agentName?: string }) => {
    return isStudent && item.studentName ? item.studentName : (isAgent && item.agentName ? item.agentName : item.name);
  };

  const lowerCaseQuery = debouncedSearchQuery.toLowerCase();
  const isSearching = lowerCaseQuery.trim().length > 0;

  const filteredNavItems = useMemo(() => {

    // First, filter by role
    const roleFiltered = NAV_ITEMS.map(item => {
      if (!item.auth || (profile && item.auth.includes(profile.role))) {
        if (item.subItems) {
          const filteredSubItems = item.subItems.filter(subItem =>
            !subItem.auth || (profile && subItem.auth.includes(profile.role))
          );
          if (filteredSubItems.length > 0) {
            return { ...item, subItems: filteredSubItems };
          }
          return null;
        }
        return item;
      }
      return null;
    }).filter((i): i is NavItem => !!i);

    if (!isSearching) {
      return roleFiltered;
    }

    // Then, filter by search query
    return roleFiltered.map(item => {
      const itemNameMatches = getDisplayName(item).toLowerCase().includes(lowerCaseQuery);

      if (item.subItems) {
        const matchingSubItems = item.subItems.filter(subItem =>
          getDisplayName(subItem).toLowerCase().includes(lowerCaseQuery)
        );

        if (itemNameMatches) {
          // If parent name matches, show it and all its role-filtered sub-items
          return item;
        }

        if (matchingSubItems.length > 0) {
          // If parent name doesn't match, but sub-items do, show parent with filtered sub-items
          return { ...item, subItems: matchingSubItems };
        }
      } else if (itemNameMatches) {
        // If it's a top-level item without sub-items and it matches
        return item;
      }

      return null;
    }).filter((i): i is NavItem => !!i);
  }, [profile, lowerCaseQuery, isStudent, isAgent]);

  const filteredFavoriteItems = useMemo(() => {
    return favoriteItems.filter(item =>
      item.name.toLowerCase().includes(lowerCaseQuery)
    );
  }, [favoriteItems, lowerCaseQuery]);

  const filteredRecentlyViewedItems = useMemo(() => {
    return recentlyViewedItems.filter(item =>
      item.name.toLowerCase().includes(lowerCaseQuery)
    );
  }, [recentlyViewedItems, lowerCaseQuery]);

  const noResults =
    isSearching &&
    filteredNavItems.length === 0 &&
    filteredFavoriteItems.length === 0 &&
    filteredRecentlyViewedItems.length === 0;

  useEffect(() => {
    const newOpenMenus: Record<string, boolean> = {};
    const isSearching = lowerCaseQuery.trim().length > 0;

    filteredNavItems.forEach(item => {
      const hasActiveSubItem = item.subItems?.some(sub => sub.href && pathname.startsWith(sub.href));

      if (isSearching && item.subItems) {
        // If searching, expand all submenus that have items in the filtered list
        newOpenMenus[item.id] = true;
      } else if (hasActiveSubItem) {
        // Otherwise, only expand if it contains the active path
        newOpenMenus[item.id] = true;
      }
    });
    setOpenMenus(newOpenMenus);
  }, [pathname, filteredNavItems, lowerCaseQuery]);

  const getRecentItemIcon = (type: RecentlyViewedItem['type']) => {
    const className = "w-3.5 h-3.5 text-slate-400 shrink-0";
    switch (type) {
      case 'student': return <Users className={className} />;
      case 'institution': return <Building2 className={className} />;
      case 'application': return <FileText className={className} />;
      case 'program': return <Search className={className} />;
      default: return <FileText className={className} />;
    }
  };

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "fixed left-0 top-0 z-40 h-screen flex flex-col bg-[#0d1e30] dark:bg-slate-950 border-r border-white/5 shadow-2xl overflow-hidden transition-all duration-300",
        isExpanded ? "w-64" : "w-16"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center justify-between py-5 border-b border-white/5 transition-all duration-300 shrink-0", isExpanded ? "px-5" : "px-3")}>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#cab348] flex items-center justify-center shrink-0 shadow-lg">
            <Image src="/logo.png" alt="Basechan" width={28} height={28} className="object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>
          <div className={cn("transition-opacity duration-300 overflow-hidden whitespace-nowrap", isExpanded ? "opacity-100" : "opacity-0")}>
            <p className="text-white font-black text-sm uppercase tracking-widest leading-none">Basechan</p>
            <p className="text-[#cab348] text-[9px] font-black uppercase tracking-[0.3em] mt-0.5">CRM</p>
          </div>
        </div>
        <button onClick={() => setIsPinned(!isPinned)} className={cn("text-slate-400 hover:text-white transition-opacity", isExpanded ? "opacity-100" : "opacity-0 pointer-events-none")}>
          {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
        </button>
      </div>

      {/* Search and Filter */}
      <div className={cn("p-4 transition-all duration-300", isExpanded ? "px-4" : "px-3")}>
        <div className="relative flex items-center">
          <Search className="absolute left-3 w-5 h-5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              "w-full h-10 bg-white/5 border border-white/10 rounded-lg text-white text-sm transition-all duration-300 pl-10 pr-4 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#cab348]/50",
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          />
        </div>
      </div>

      <TooltipProvider>
        <nav className="flex-1 px-4 py-4 flex flex-col space-y-1.5 overflow-y-auto scrollbar-hide">
          {noResults ? (
            <div className="text-center py-10 px-4 animate-in fade-in-50">
              <p className="text-slate-400 text-xs font-bold">No results found</p>
              <p className="text-slate-500 text-[10px] mt-1">for "{debouncedSearchQuery}"</p>
            </div>
          ) : (
            <>
              <div>
                {filteredNavItems.map((item) => (
                  <div key={item.id} className="pb-1.5">
                    {item.subItems ? (
                      <SubMenu item={item} />
                    ) : (
                      <NavItemLink item={item} />
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                {isExpanded && filteredFavoriteItems.length > 0 && (
                  <div className="pt-4 border-t border-white/10">
                    <div className="px-4 mb-2 flex items-center gap-3">
                      <Star className="w-4 h-4 text-amber-400" />
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                        Favorites
                      </p>
                    </div>
                    <div className="space-y-1">
                      {filteredFavoriteItems.map(item => (
                        <Link
                          key={item.id}
                          href={item.href}
                          title={item.name}
                          className="flex items-center gap-3 px-4 py-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors group"
                        >
                          {getRecentItemIcon(item.type)}
                          <span className="text-xs font-medium truncate">
                            <Highlight text={item.name} query={debouncedSearchQuery} />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {isExpanded && filteredRecentlyViewedItems.length > 0 && (
                  <div className="pt-4 border-t border-white/10">
                    <div className="px-4 mb-2 flex items-center gap-3">
                      <History className="w-4 h-4 text-slate-400" />
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                        Recently Viewed
                      </p>
                    </div>
                    <div className="space-y-1">
                      {filteredRecentlyViewedItems.map(item => (
                        <Link
                          key={item.id}
                          href={item.href}
                          title={item.name}
                          className="flex items-center gap-3 px-4 py-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors group"
                        >
                          {getRecentItemIcon(item.type)}
                          <span className="text-xs font-medium truncate">
                            <Highlight text={item.name} query={debouncedSearchQuery} />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </nav>
      </TooltipProvider>

      {/* User profile footer */}
      <div className={cn("border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 mt-auto transition-all duration-300", isExpanded ? "p-6" : "p-4")}>
        <Link
          href="/dashboard/profile"
          className={cn(
            "flex items-center gap-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 transition-all duration-300 overflow-hidden hover:bg-slate-200 dark:hover:bg-white/10",
            isExpanded ? "p-2" : "p-1.5"
          )}
        >
          <div className="w-10 h-10 rounded-xl bg-[#cab348] flex items-center justify-center text-xs font-black text-[#0d1e30] border-2 border-white/10 shadow-xl shrink-0">
            {(profile?.fullName || profile?.name || 'US').slice(0, 2).toUpperCase()}
          </div>
          <div className={cn("min-w-0 flex-1 transition-opacity duration-300 whitespace-nowrap hidden md:block", isExpanded ? "opacity-100" : "opacity-0")}>
            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">{profile?.fullName || profile?.name || 'User'}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-slate-500 text-[9px] truncate uppercase font-black tracking-tighter">Online</p>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );

  function NavItemLink({ item }: { item: Omit<NavItem, 'subItems'> }) {
    const { href } = item;
    if (!href) return null;

    const [itemPath] = href.split('?');
    const isActive = itemPath === '/dashboard' ? pathname === href : pathname.startsWith(itemPath);
    const Icon = item.icon;
    const displayName = getDisplayName(item);
    const isDisabled = featureStatus ? featureStatus(item.id) === 'disabled' : false;

    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Link
            href={isDisabled ? '#' : href}
            className={cn(
              "flex items-center justify-between py-3.5 rounded-xl transition-all duration-300 group/item relative overflow-hidden",
              isExpanded ? "px-4" : "px-6",
              isActive
                ? "bg-[#cab348] text-[#0d1e30] shadow-lg border border-slate-200 dark:border-white/20"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40",
              isDisabled && "opacity-40 grayscale cursor-not-allowed pointer-events-none"
            )}
          >
            <div className="flex items-center gap-4 z-10 shrink-0">
              <Icon className={cn("w-5 h-5 transition-transform group-hover/item:scale-110 shrink-0", isActive ? "text-[#0d1e30]" : "text-[#cab348]/50")} />
              <span className={cn("text-[10px] font-black uppercase tracking-widest transition-opacity duration-300 whitespace-nowrap hidden md:block", isExpanded ? "opacity-100" : "opacity-0")}>
                <Highlight text={displayName} query={debouncedSearchQuery} />
                {isDisabled && <Lock className="inline w-2.5 h-2.5 ml-2 opacity-50" />}
              </span>
            </div>
            {isActive && <ChevronRight className={cn("w-3.5 h-3.5 z-10 animate-in slide-in-from-left-2 duration-300", isExpanded ? "opacity-100" : "opacity-0")} />}
          </Link>
        </TooltipTrigger>
        {!isExpanded && (
          <TooltipContent side="right" className="bg-[#0d1e30] text-white border-white/10 ml-2">
            <p className="text-xs font-black uppercase tracking-widest">{displayName}</p>
          </TooltipContent>
        )}
      </Tooltip>
    );
  }

  function SubMenu({ item }: { item: NavItem }) {
    if (!item.subItems) return null;
    const Icon = item.icon;
    const isMenuOpen = openMenus[item.id] && isExpanded;
    const isParentActive = item.subItems.some(sub => sub.href && pathname.startsWith(sub.href));

    return (
      <>
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <button
              onClick={() => handleMenuToggle(item.id)}
              className={cn(
                "w-full flex items-center justify-between py-3.5 rounded-xl transition-all duration-300 group/item",
                isExpanded ? "px-4" : "px-6",
                isParentActive ? "text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40"
              )}
            >
              <div className="flex items-center gap-4">
                <Icon className={cn("w-5 h-5 shrink-0", isParentActive ? "text-[#cab348]" : "text-[#cab348]/50")} />
                <span className={cn("text-[10px] font-black uppercase tracking-widest transition-opacity duration-300 whitespace-nowrap", isExpanded ? "opacity-100" : "opacity-0")}>
                  <Highlight text={item.name} query={debouncedSearchQuery} />
                </span>
              </div>
              <ChevronDown className={cn("w-4 h-4 transition-all duration-300", isExpanded ? "opacity-100" : "opacity-0", isMenuOpen && "rotate-180")} />
            </button>
          </TooltipTrigger>
          {!isExpanded && (
            <TooltipContent side="right" className="bg-[#0d1e30] text-white border-white/10 ml-2">
              <p className="text-xs font-black uppercase tracking-widest">{item.name}</p>
            </TooltipContent>
          )}
        </Tooltip>
        {isMenuOpen && (
          <div className="pl-6 pr-2 py-2 space-y-1.5 animate-in fade-in-50">
            {item.subItems.map(subItem => (
              <NavItemLink key={subItem.id} item={subItem} />
            ))}
          </div>
        )}
      </>
    );
  }
}
