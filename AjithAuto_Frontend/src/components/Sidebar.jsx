import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown, Settings, ShoppingCart, UserPlus, BadgeDollarSign, LayoutDashboard, Circle } from 'lucide-react';
import { cn } from '../lib/utils';

const Sidebar = () => {
    const [expandedItems, setExpandedItems] = useState({});
    const [userRole, setUserRole] = useState(null);
    const [userInfo, setUserInfo] = useState({ role: null, name: null });
    const location = useLocation();

    useEffect(() => {
        setUserRole(localStorage.getItem('role'));
        setUserInfo({
            role: localStorage.getItem('role'),
            name: localStorage.getItem('username')
        });
    }, []);

    const toggleSubmenu = (label) => {
        setExpandedItems(prev => ({ ...prev, [label]: !prev[label] }));
    };

    const menuItems = [
        { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/dashboard', roles: ['admin', 'manager', 'user'], subItems: [] },
        {
            label: 'Directory',
            icon: <UserPlus size={18} />,
            roles: ['admin', 'manager'],
            subItems: [
                { label: 'Customers', href: '/customers', roles: ['admin', 'manager'] },
                { label: 'Vehicles', href: '/vehicles', roles: ['admin', 'manager'] },
                { label: 'Suppliers', href: '/suppliers', roles: ['admin', 'manager'] }
            ]
        },
        { label: 'Purchases', icon: <BadgeDollarSign size={18} />, href: '/purchases', roles: ['admin'], subItems: [] },
        {
            label: 'Jobs',
            icon: <ShoppingCart size={18} />,
            roles: ['admin', 'manager', 'user'],
            subItems: [
                { label: 'Active Orders', href: '/orders/active', roles: ['admin', 'manager', 'user'] },
                { label: 'Completed', href: '/orders/completed', roles: ['admin', 'manager', 'user'] }
            ]
        },
        { label: 'Settings', icon: <Settings size={18} />, href: '/settings', roles: ['admin'], subItems: [] },
    ];

    const hasAccess = (roles) => !roles || (userRole && roles.includes(userRole));
    const isItemActive = (item) => {
        if (item.href === location.pathname) return true;
        return item.subItems?.some(sub => sub.href === location.pathname);
    };

    return (
        <div className="flex">
            <nav className="fixed left-0 top-0 h-screen w-64 bg-card border-r border-border transition-all duration-500 z-40 shadow-xl flex flex-col">

                {/* Logo Section - Compact */}
                <div className="p-6">
                    <a href="/dashboard" className="block group">
                        <h1 className="text-lg font-black text-primary tracking-tighter text-glow">
                            AJITH AUTO
                        </h1>
                        <p className="text-[9px] font-bold tracking-[0.4em] text-muted-foreground uppercase -mt-1">Engineering</p>
                    </a>
                </div>

                {/* Menu List - Removed space-y-3 */}
                <ul className="px-2 flex-1 overflow-y-auto">
                    {menuItems.filter(item => hasAccess(item.roles)).map((item) => {
                        const active = isItemActive(item);
                        const hasSub = item.subItems.filter(sub => hasAccess(sub.roles)).length > 0;
                        const isOpen = expandedItems[item.label];

                        return (
                            <li key={item.label} className="mb-0.5"> {/* Minimal spacing between items */}
                                <div className={cn(
                                    "relative flex items-center transition-all duration-200 rounded-lg group/item",
                                    active ? "bg-primary/10 text-primary" : "text-foreground/70 hover:bg-primary/5 hover:text-foreground"
                                )}>
                                    {active && <div className="absolute left-0 w-1 h-5 bg-primary rounded-r-full" />}

                                    <a
                                        href={item.href || '#'}
                                        target={item.href ? "_blank" : "_self"}
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 flex-1 px-4 py-2.5 font-medium text-sm"
                                        onClick={(e) => {
                                            if (!item.href) {
                                                e.preventDefault();
                                                toggleSubmenu(item.label);
                                            }
                                        }}
                                    >
                                        <span className={cn("transition-transform group-hover/item:scale-110", active && "text-primary")}>
                                            {item.icon}
                                        </span>
                                        <span className="tracking-tight">{item.label}</span>
                                    </a>

                                    {hasSub && (
                                        <button
                                            onClick={() => toggleSubmenu(item.label)}
                                            className="p-2.5 mr-1 hover:text-primary transition-colors"
                                        >
                                            <ChevronDown
                                                size={14}
                                                className={cn("transition-transform duration-300", isOpen && "rotate-180")}
                                            />
                                        </button>
                                    )}
                                </div>

                                {/* Sub-menu Area - Collapsible */}
                                <div className={cn(
                                    "grid transition-all duration-300 ease-in-out overflow-hidden ml-9",
                                    isOpen ? "grid-rows-[1fr] opacity-100 py-1" : "grid-rows-[0fr] opacity-0"
                                )}>
                                    <ul className="space-y-0.5 border-l border-border/60 overflow-hidden">
                                        {item.subItems.filter(sub => hasAccess(sub.roles)).map(subItem => (
                                            <li key={subItem.label}>
                                                <a
                                                    href={subItem.href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={cn(
                                                        "flex items-center gap-3 pl-4 py-2 text-[12px] transition-all",
                                                        location.pathname === subItem.href
                                                            ? "text-primary font-bold"
                                                            : "text-muted-foreground hover:text-foreground hover:translate-x-1"
                                                    )}
                                                >
                                                    <Circle size={4} className={cn("fill-current", location.pathname === subItem.href ? "text-primary" : "text-border")} />
                                                    {subItem.label}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </li>
                        );
                    })}
                </ul>

                {/* Bottom User Section - Enhanced Floating Card */}
                <div className="mt-auto p-4 border-t border-border/50 bg-gradient-to-t from-background to-transparent">
                    <div className="relative group/user p-3 rounded-2xl bg-card border border-border shadow-lg transition-all duration-300 hover:border-primary/30 hover:shadow-primary/5">

                        {/* User Info Row */}
                        <div className="flex items-center gap-3">
                            {/* Avatar with Glow */}
                            <div className="relative">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-sm font-black border border-primary/20 transition-transform group-hover/user:scale-110">
                                    {userInfo.name?.charAt(0).toUpperCase()}
                                </div>
                                {/* Small indicator dot on avatar */}
                                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-card rounded-full" />
                            </div>

                            {/* Name & Role */}
                            <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-black tracking-tight truncate text-foreground uppercase leading-none mb-1">
                                    {userInfo.name}
                                </p>
                                <p className="text-[10px] text-muted-foreground font-medium truncate italic">
                                    {userInfo.role}
                                </p>
                            </div>
                        </div>

                        {/* Status & Decorative Element */}
                        <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                            <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-green-500/5 border border-green-500/20">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]" />
                                <span className="text-[9px] font-bold text-green-600/80 uppercase tracking-widest">Active</span>
                            </div>

                            {/* Subtle App Version or Badge */}
                            <span className="text-[8px] text-muted-foreground/50 font-mono tracking-tighter">v1.0.4</span>
                        </div>

                        {/* Subtle Hover Glow Effect */}
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/user:opacity-100 rounded-2xl transition-opacity pointer-events-none" />
                    </div>
                </div>
            </nav>
        </div>
    );
};

export default Sidebar;