"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Compass,
  Home,
  LogOut,
  MessageSquare,
  PlusCircle,
  Settings,
  User as UserIcon,
  Users,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { KollabinLogo } from "@/components/shared/kollabin-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, formatHandle, getInitials } from "@/lib/utils";
import type { UserProfile } from "@/types/database";

interface AppNavbarProps {
  profile: UserProfile | null;
  initialUnreadNotifications?: number;
  initialUnreadMessages?: number;
}

export function AppNavbar({
  profile,
  initialUnreadNotifications = 0,
  initialUnreadMessages = 0,
}: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [unreadNotifications, setUnreadNotifications] = useState(
    initialUnreadNotifications
  );
  const [unreadMessages, setUnreadMessages] = useState(initialUnreadMessages);

  useEffect(() => {
    setUnreadNotifications(initialUnreadNotifications);
  }, [initialUnreadNotifications]);

  useEffect(() => {
    setUnreadMessages(initialUnreadMessages);
  }, [initialUnreadMessages]);

  useEffect(() => {
    if (!profile) return;
    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`navbar-realtime-${profile.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${profile.id}`,
        },
        () => {
          setUnreadNotifications((prev) => prev + 1);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${profile.id}`,
        },
        () => {
          setUnreadMessages((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile]);

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  const navItems = [
    { href: "/feed", label: "Feed", icon: Home },
    { href: "/discover", label: "Discover", icon: Compass },
    { href: "/network", label: "Network", icon: Users },
    {
      href: "/messages",
      label: "Messages",
      icon: MessageSquare,
      badge: unreadMessages,
    },
    {
      href: "/notifications",
      label: "Alerts",
      icon: Bell,
      badge: unreadNotifications,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-emerald-950/[0.07] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <KollabinLogo href={profile ? "/feed" : "/"} />

          {profile ? (
            <>
              <nav className="hidden items-center gap-1 md:flex">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                        active
                          ? "bg-[#D1FAE5]/70 text-[#0F3D2E]"
                          : "text-gray-600 hover:bg-[#F8FAF9] hover:text-[#0F3D2E]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {item.badge && item.badge > 0 ? (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#10B981] px-1.5 text-[11px] font-bold text-white">
                          {item.badge > 99 ? "99+" : item.badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2.5">
                <Button asChild variant="accent" size="sm" className="hidden sm:inline-flex">
                  <Link href="/collabs/new">
                    <PlusCircle className="h-4 w-4" />
                    Post Collab
                  </Link>
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-emerald-950/10 bg-[#F8FAF9] p-1 pr-3 transition-colors hover:border-[#10B981]/50 cursor-pointer"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                        <AvatarFallback>
                          {getInitials(profile.full_name, profile.instagram_handle)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden max-w-[120px] truncate text-xs font-semibold text-[#0F3D2E] sm:inline">
                        {formatHandle(profile.instagram_handle)}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold text-[#0F3D2E]">
                        {profile.full_name || formatHandle(profile.instagram_handle)}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {formatHandle(profile.instagram_handle)} •{" "}
                        <span className="capitalize">{profile.account_type}</span>
                      </p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={`/profile/${profile.instagram_handle}`}>
                        <UserIcon className="h-4 w-4 text-[#0F3D2E]" />
                        View Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile/edit">
                        <UserIcon className="h-4 w-4 text-[#10B981]" />
                        Edit Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings">
                        <Settings className="h-4 w-4 text-gray-600" />
                        Settings &amp; Privacy
                      </Link>
                    </DropdownMenuItem>
                    {profile.verification_status !== "verified" && (
                      <DropdownMenuItem asChild>
                        <Link href="/onboarding?step=verify">
                          <ShieldCheck className="h-4 w-4 text-amber-600" />
                          Verify Instagram
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="text-red-600 focus:bg-red-50 focus:text-red-700"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/discover">Explore</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="accent" size="sm">
                <Link href="/signup">Join Kollabin</Link>
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      {profile ? (
        <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-emerald-950/10 bg-white/95 py-2 backdrop-blur-md md:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold",
                  active ? "text-[#0F3D2E]" : "text-gray-500"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-[#10B981]" : "text-gray-500"
                  )}
                />
                <span>{item.label}</span>
                {item.badge && item.badge > 0 ? (
                  <span className="absolute right-1.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#10B981] px-1 text-[10px] font-bold text-white">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </>
  );
}
