import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetMe, getGetMeQueryKey, useListMyNotifications, getListMyNotificationsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, BookOpen, LayoutDashboard, CreditCard, Bell, Shield, LogOut } from "lucide-react";

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();
  const { data: me } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: notifications } = useListMyNotifications({ query: { queryKey: getListMyNotificationsQueryKey() } });
  
  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  const NavLinks = ({ mobile }: { mobile?: boolean }) => (
    <>
      <Link href="/dashboard" className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${location === "/dashboard" ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"}`}>
        <LayoutDashboard className="h-4 w-4" />
        Tableau de bord
      </Link>
      <Link href="/projects" className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${location === "/projects" ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"}`}>
        <BookOpen className="h-4 w-4" />
        Mes PFEs
      </Link>
      <Link href="/payments" className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${location === "/payments" ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"}`}>
        <CreditCard className="h-4 w-4" />
        Paiements
      </Link>
      <Link href="/notifications" className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${location === "/notifications" ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"}`}>
        <Bell className="h-4 w-4" />
        Notifications
        {unreadCount > 0 && (
          <span className="ml-auto bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount}
          </span>
        )}
      </Link>
      {me?.profile?.isAdmin && (
        <Link href="/admin" className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${location === "/admin" ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"}`}>
          <Shield className="h-4 w-4" />
          Admin
        </Link>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6 md:gap-8">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[240px] sm:w-[300px]">
                <div className="py-6 font-serif font-bold text-xl text-primary">
                  AI PFE Generator
                </div>
                <nav className="flex flex-col gap-2 mt-4">
                  <NavLinks mobile />
                </nav>
              </SheetContent>
            </Sheet>
            
            <Link href="/dashboard" className="hidden md:flex font-serif font-bold text-xl text-primary items-center gap-2">
              <BookOpen className="h-6 w-6" />
              AI PFE Generator
            </Link>
            
            <nav className="hidden md:flex items-center gap-1">
              <NavLinks />
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border border-primary/20">
                    <AvatarImage src={me?.user?.profileImageUrl || ""} alt={me?.profile?.fullName || "User"} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {me?.profile?.fullName?.charAt(0)?.toUpperCase() || me?.user?.firstName?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{me?.profile?.fullName || me?.user?.firstName}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {me?.user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">Profil</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/payment" className="cursor-pointer">Nouveau paiement</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Déconnexion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
      
      <footer className="border-t py-6 bg-muted/50">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} AI PFE Generator. Nouakchott, Mauritanie.
        </div>
      </footer>
    </div>
  );
}
