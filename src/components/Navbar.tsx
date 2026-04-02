'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Map, ParkingSquare, FileText, User, Zap, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/AuthProvider';
import { useTRPC } from '@/trpc/client';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const navLinks = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/traffic', label: 'Traffic', icon: Map },
  { href: '/parking', label: 'Parking', icon: ParkingSquare },
  { href: '/challan', label: 'Challan', icon: FileText },
  { href: '/routes', label: 'Routes', icon: Map },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, refetch } = useAuth();
  const trpc = useTRPC();

  const logoutMutation = useMutation(trpc.auth.logout.mutationOptions({
    onSuccess: () => {
      refetch();
      router.replace('/login');
    }
  }));

  if (pathname === '/login' || pathname === '/register') return null;

  const initials = user?.name?.split(' ').map((w: string) => w[0]).join('').toUpperCase() || '?';

  return (
    <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-xl border-b border-border/40">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-14 px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-violet-500 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/30 transition-shadow">
            <Zap size={16} className="text-white" />
          </div>
          <span className="text-lg font-black tracking-tight">SAVER</span>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon size={15} strokeWidth={isActive ? 2.5 : 2} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link href="/profile" className="flex items-center gap-2 group">
                <Avatar className="w-8 h-8 ring-2 ring-background shadow-sm">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-violet-500 text-white text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden lg:inline text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                  {user?.name?.split(' ')[0]}
                </span>
              </Link>
              <Button
                variant="ghost" size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-lg h-8 px-2.5"
              >
                <LogOut size={14} />
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm" className="rounded-lg h-8 px-4 text-xs font-semibold bg-primary hover:bg-primary/90">
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav - only shows on small screens */}
      <div className="md:hidden flex items-center justify-around border-t border-border/30 h-11">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link key={href} href={href} className={cn(
              "flex items-center gap-1 px-2 py-1.5 text-xs font-medium transition-colors",
              isActive ? "text-primary" : "text-muted-foreground"
            )}>
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
