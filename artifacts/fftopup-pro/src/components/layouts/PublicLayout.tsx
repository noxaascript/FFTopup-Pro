import React from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetUnreadNotificationCount, getGetUnreadNotificationCountQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Bell, Menu, UserCircle, LogOut, Settings, History } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function PublicNavbar() {
  const { user, logout } = useAuth();
  
  const { data: unreadData } = useGetUnreadNotificationCount({
    query: {
      enabled: !!user,
      queryKey: getGetUnreadNotificationCountQueryKey(),
    }
  });

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <span className="text-white font-black text-xl italic leading-none">FF</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white hidden sm:inline-block">
              FFTopup <span className="text-primary">Pro</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium ml-4">
            <Link href="/topup" className="text-white/70 hover:text-primary transition-colors">Top Up</Link>
            <Link href="/leaderboard" className="text-white/70 hover:text-primary transition-colors">Leaderboard</Link>
            <Link href="/promo" className="text-white/70 hover:text-primary transition-colors">Promo</Link>
            <Link href="/news" className="text-white/70 hover:text-primary transition-colors">News</Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link href="/notification" className="relative p-2 text-white/70 hover:text-white transition-colors">
                <Bell className="h-5 w-5" />
                {unreadData?.count ? (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                    {unreadData.count}
                  </span>
                ) : null}
              </Link>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 w-10 rounded-full bg-white/5 border border-white/10 p-0 overflow-hidden hover:border-primary/50 transition-colors">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.username} className="h-full w-full object-cover" />
                    ) : (
                      <UserCircle className="h-6 w-6 text-white/70" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card border-white/10">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      {user.username && <p className="font-medium text-white">{user.username}</p>}
                      {user.email && <p className="w-[200px] truncate text-sm text-white/60">{user.email}</p>}
                    </div>
                  </div>
                  <DropdownMenuSeparator className="bg-white/10" />
                  
                  {['admin', 'superadmin'].includes(user.role) && (
                    <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/5 focus:text-white">
                      <Link href="/admin" className="flex items-center w-full">
                        <Settings className="mr-2 h-4 w-4" />
                        Admin Dashboard
                      </Link>
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/5 focus:text-white">
                    <Link href="/profile" className="flex items-center w-full">
                      <UserCircle className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/5 focus:text-white">
                    <Link href="/history" className="flex items-center w-full">
                      <History className="mr-2 h-4 w-4" />
                      Transaction History
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" className="text-white/80 hover:text-white hover:bg-white/5 hidden sm:inline-flex">
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild className="bg-primary text-white hover:bg-primary/90">
                <Link href="/register">Sign Up</Link>
              </Button>
            </div>
          )}
          
          <Button variant="ghost" size="icon" className="md:hidden text-white/70">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-white/5 bg-background py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                <span className="text-white font-black text-xl italic leading-none">FF</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                FFTopup <span className="text-primary">Pro</span>
              </span>
            </Link>
            <p className="text-sm text-white/50 leading-relaxed">
              The fastest, safest, and most reliable platform for Free Fire diamond top-ups. Level up your game today.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/topup" className="hover:text-primary transition-colors">Top Up Diamonds</Link></li>
              <li><Link href="/promo" className="hover:text-primary transition-colors">Promos & Offers</Link></li>
              <li><Link href="/leaderboard" className="hover:text-primary transition-colors">Leaderboard</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-white mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-white mb-4">Connect</h3>
            <p className="text-sm text-white/60 mb-4">Follow us on social media for the latest events and diamond giveaways.</p>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">IG</div>
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">FB</div>
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">TT</div>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-white/5 text-center text-sm text-white/40">
          &copy; {new Date().getFullYear()} FFTopup Pro. All rights reserved. This is a simulation project.
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <PublicNavbar />
      <main className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
