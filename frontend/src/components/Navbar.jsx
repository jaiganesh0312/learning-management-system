import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Icon } from "@iconify/react";
import { useAuth } from '../context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Avatar, Button } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import BrandMark from '@/components/layout/BrandMark';
import NavigationDrawer from '@/components/NavigationDrawer';
import { cn } from '@/lib/utils';

export default function Navbar({ hasSidebar = false }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { user, activeRole, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { isDark, setDark } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-4 sm:px-6">
        {isAuthenticated && (
          <Button isIconOnly variant="light" className={cn(hasSidebar && 'lg:hidden')} onPress={() => setIsDrawerOpen(true)} aria-label="Toggle navigation">
            <Icon icon="mdi:menu" className="text-xl" />
          </Button>
        )}
        <Link to={isAuthenticated ? '/dashboard' : '/'} className={cn('rounded-md', hasSidebar && 'lg:hidden')}>
          <BrandMark />
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <Button isIconOnly variant="light" onPress={() => setDark(!isDark)}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Icon icon={isDark ? "mdi:weather-sunny" : "mdi:weather-night"} className="text-lg" />
          </Button>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Account menu" className="flex items-center gap-3 rounded-lg p-1 hover:bg-muted">
                  <span className="hidden text-right leading-tight sm:block">
                    <span className="block text-sm font-semibold">{user?.firstName} {user?.lastName}</span>
                    <span className="block text-xs capitalize text-muted-foreground">{activeRole?.displayName || 'User'}</span>
                  </span>
                  <Avatar name={`${user?.firstName} ${user?.lastName}`} src={user?.avatarUrl} size="sm" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-60">
                <DropdownMenuLabel>
                  <span className="block text-xs text-muted-foreground">Signed in as</span>
                  <span className="block truncate font-semibold">{user?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate('/profile')}><Icon icon="mdi:account" className="text-lg" />My Profile</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/settings')}><Icon icon="mdi:cog" className="text-lg" />Settings</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/roles')}><Icon icon="mdi:shield-account" className="text-lg" />Manage Roles</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onSelect={handleLogout}><Icon icon="mdi:logout" className="text-lg" />Log Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button as={Link} to="/enquiry" variant="light" startContent={<Icon icon="mdi:email" />}>Contact</Button>
              <Button as={Link} to="/login" color="primary" startContent={<Icon icon="mdi:login" />}>Login</Button>
            </>
          )}
        </div>
      </header>

      {isAuthenticated && <NavigationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />}
    </>
  );
}
