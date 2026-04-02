'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Map, ParkingSquare, FileText, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const links = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/traffic', label: 'Traffic', icon: Map },
  { href: '/parking', label: 'Parking', icon: ParkingSquare },
  { href: '/challan', label: 'Challan', icon: FileText },
  { href: '/profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  
  if (pathname === '/login' || pathname === '/register') return null;

  return (
    <TooltipProvider delayDuration={0}>
      <nav className="fixed bottom-0 w-full z-50 bg-card/80 backdrop-blur-xl border-t border-border/50 pb-safe">
        <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
          {links.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Tooltip key={href}>
                <TooltipTrigger asChild>
                  <Link 
                    href={href}
                    className={cn(
                      "relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300",
                      isActive 
                        ? "text-primary" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {/* Active pill indicator */}
                    {isActive && (
                      <div className="absolute -top-1 w-8 h-1 rounded-full bg-gradient-to-r from-primary to-violet-500" />
                    )}
                    <div className={cn(
                      "flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300",
                      isActive && "bg-primary/10"
                    )}>
                      <Icon size={22} strokeWidth={isActive ? 2.5 : 2} className={cn(
                        "transition-all duration-300",
                        isActive && "drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]"
                      )} />
                    </div>
                    <span className={cn(
                      "text-[10px] font-medium transition-all duration-300 mt-0.5",
                      isActive ? "text-primary font-bold" : ""
                    )}>{label}</span>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  {label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </nav>
    </TooltipProvider>
  );
}
