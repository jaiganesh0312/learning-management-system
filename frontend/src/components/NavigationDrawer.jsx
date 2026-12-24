import { Link, useLocation } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { Icon } from "@iconify/react";
import { useAuth } from '../context/AuthContext';
import { Avatar } from "@/components/ui";
import BrandMark from '@/components/layout/BrandMark';
import { cn } from '@/lib/utils';

const QUICK_LINKS = [
    { name: 'My Profile', path: '/profile', icon: 'mdi:account' },
    { name: 'Settings', path: '/settings', icon: 'mdi:cog' },
    { name: 'Help & Support', path: '/help', icon: 'mdi:help-circle' },
];

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400';

function NavLink({ item, active, onClick }) {
    return (
        <Link
            to={item.path}
            onClick={onClick}
            aria-current={active ? 'page' : undefined}
            className={cn(
                'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors', focusRing,
                active ? 'bg-primary-500/15 text-white' : 'text-navy-muted hover:bg-white/5 hover:text-white'
            )}
        >
            {active && <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-400" />}
            <Icon icon={item.icon} className={cn('text-lg', active && 'text-primary-300')} />
            {item.name}
        </Link>
    );
}

export function SidebarContent({ onNavigate, onClose }) {
    const { user, activeRole, logout } = useAuth();
    const location = useLocation();

    const getNavigationSections = () => {
        if (!activeRole) return [];

        const roleName = activeRole.name;

        // Common sections for all roles
        const commonSections = [
            {
                title: 'Overview',
                items: [
                    { name: 'Dashboard', path: '/dashboard', icon: 'mdi:view-dashboard' },
                ],
            },
        ];

        // Role-specific sections
        const roleSections = {
            learner: [
                {
                    title: 'Learning',
                    items: [
                        { name: 'My Courses', path: '/my-courses', icon: 'mdi:book-open-page-variant' },
                        { name: 'Browse Courses', path: '/courses', icon: 'mdi:magnify' },
                        { name: 'My Certificates', path: '/certificates', icon: 'mdi:certificate' },
                    ],
                },
            ],
            super_admin: [
                {
                    title: 'Administration',
                    items: [
                        { name: 'User Management', path: '/admin/users', icon: 'mdi:account-group' },
                        { name: 'Departments', path: '/admin/departments', icon: 'mdi:office-building' },
                        { name: 'Roles & Permissions', path: '/admin/roles', icon: 'mdi:shield-account' },
                    ],
                },
                {
                    title: 'System',
                    items: [
                        { name: 'Audit Logs', path: '/admin/audit-logs', icon: 'mdi:file-document' },
                        { name: 'System Settings', path: '/admin/settings', icon: 'mdi:cog' },
                    ],
                },
            ],
            content_creator: [
                {
                    title: 'Content Management',
                    items: [
                        { name: 'My Courses', path: '/creator/courses', icon: 'mdi:book-open-page-variant' },
                        { name: 'Create Course', path: '/creator/courses/create', icon: 'mdi:plus-circle' },
                        { name: 'Learning Paths', path: '/creator/learning-paths', icon: 'mdi:map-marker-path' },
                    ],
                },
                {
                    title: 'Analytics',
                    items: [
                        { name: 'Course Analytics', path: '/creator/analytics', icon: 'mdi:chart-line' },
                        { name: 'Enrollment Reports', path: '/creator/reports', icon: 'mdi:file-chart' },
                    ],
                },
            ],
            compliance_officer: [
                {
                    title: 'Compliance',
                    items: [
                        { name: 'Compliance Dashboard', path: '/compliance', icon: 'mdi:shield-check' },
                        { name: 'Training Reports', path: '/compliance/reports', icon: 'mdi:file-chart' },
                        { name: 'Certifications', path: '/compliance/certifications', icon: 'mdi:certificate' },
                    ],
                },
            ],
            department_manager: [
                {
                    title: 'Team Management',
                    items: [
                        { name: 'My Team', path: '/manager/team', icon: 'mdi:account-group' },
                        { name: 'Team Progress', path: '/manager/progress', icon: 'mdi:chart-box' },
                    ],
                },
                {
                    title: 'Learning',
                    items: [
                        { name: 'Learning Paths', path: '/manager/learning-paths', icon: 'mdi:map-marker-path' },
                        { name: 'Assign Training', path: '/manager/assign', icon: 'mdi:account-plus' },
                        { name: 'Reports', path: '/manager/reports', icon: 'mdi:file-chart' },
                    ],
                },
            ],
            auditor: [
                {
                    title: 'Audit & Compliance',
                    items: [
                        { name: 'Audit Logs', path: '/auditor/logs', icon: 'mdi:file-document-edit' },
                        { name: 'Compliance Review', path: '/auditor/compliance', icon: 'mdi:clipboard-check' },
                        { name: 'Access Reports', path: '/auditor/access', icon: 'mdi:account-key' },
                    ],
                },
            ],
        };

        return [...commonSections, ...(roleSections[roleName] || [])];
    };

    const sections = getNavigationSections();

    // Only the most specific match is highlighted (e.g. "Create Course", not also "My Courses").
    const activePath = [...sections.flatMap((s) => s.items), ...QUICK_LINKS]
        .map((i) => i.path)
        .filter((path) => location.pathname === path || location.pathname.startsWith(path + '/'))
        .sort((a, b) => b.length - a.length)[0];

    const handleLogout = () => {
        logout();
        onNavigate?.();
        window.location.href = '/login';
    };

    const group = (title, items) => (
        <div key={title}>
            <h3 className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-navy-muted/80">{title}</h3>
            <div className="space-y-0.5">
                {items.map((item) => (
                    <NavLink key={item.path} item={item} active={item.path === activePath} onClick={onNavigate} />
                ))}
            </div>
        </div>
    );

    return (
        <div className="flex h-full flex-col bg-navy text-white">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
                <BrandMark inverted />
                {onClose && (
                    <button type="button" onClick={onClose} aria-label="Close navigation" className={cn('rounded-md p-1.5 text-navy-muted hover:bg-white/10 hover:text-white', focusRing)}>
                        <Icon icon="mdi:close" className="text-xl" />
                    </button>
                )}
            </div>

            <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
                {sections.map((section) => group(section.title, section.items))}
                {group('Account', QUICK_LINKS)}
            </nav>

            <div className="shrink-0 space-y-3 border-t border-white/10 p-4">
                {user && (
                    <div className="flex items-center gap-3">
                        <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size="md" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{user.firstName} {user.lastName}</p>
                            <p className="truncate text-xs text-navy-muted">{user.email}</p>
                        </div>
                        <button type="button" onClick={handleLogout} aria-label="Log out" title="Log out" className={cn('rounded-md p-2 text-navy-muted hover:bg-white/10 hover:text-white', focusRing)}>
                            <Icon icon="mdi:logout" className="text-lg" />
                        </button>
                    </div>
                )}
                {activeRole && (
                    <Link to="/roles" onClick={onNavigate} className={cn('flex items-center justify-between gap-2 rounded-md bg-white/5 px-3 py-2 text-xs hover:bg-white/10', focusRing)}>
                        <span className="flex min-w-0 items-center gap-2 capitalize">
                            <Icon icon="mdi:shield-account" className="text-base text-primary-300" />
                            <span className="truncate">{activeRole.displayName}</span>
                        </span>
                        <span className="shrink-0 text-navy-muted">Manage Roles</span>
                    </Link>
                )}
            </div>
        </div>
    );
}

export default function NavigationDrawer({ isOpen, onClose }) {
    return (
        <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/60 animate-in fade-in-0 lg:hidden" />
                <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl outline-none animate-in slide-in-from-left lg:hidden">
                    <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                    <SidebarContent onNavigate={onClose} onClose={onClose} />
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
