import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { HelpCircle, Home, LogOut, Moon, Sun, User } from "lucide-react";
import { useTheme } from "next-themes";
import { useGetCallerUserProfile } from "../hooks/useQueries";

interface HeaderProps {
  currentView: "feed" | "dashboard" | "recovery";
  onViewChange: (view: "feed" | "dashboard" | "recovery") => void;
}

export default function Header({ currentView, onViewChange }: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === "logging-in";

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      onViewChange("feed");
    } else {
      try {
        await login();
      } catch (error: unknown) {
        const err = error as Error;
        console.error("Login error:", err);
        if (err.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const avatarUrl =
    userProfile?.avatar?.getDirectURL() ||
    "/assets/generated/default-avatar.dim_200x200.png";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        <button
          type="button"
          className="flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0"
          onClick={() => onViewChange("feed")}
          data-ocid="header.logo_link"
          aria-label="Go to feed"
        >
          <img
            src="/assets/generated/linkora-logo-transparent.dim_200x200.png"
            alt="Linkora"
            className="h-8 w-8"
          />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Linkora
          </h1>
        </button>

        {isAuthenticated && (
          <nav className="hidden md:flex items-center gap-1">
            <Button
              data-ocid="header.feed_tab"
              variant={currentView === "feed" ? "default" : "ghost"}
              onClick={() => onViewChange("feed")}
              className="gap-2"
            >
              <Home className="h-4 w-4" />
              Feed
            </Button>
            <Button
              data-ocid="header.dashboard_tab"
              variant={currentView === "dashboard" ? "default" : "ghost"}
              onClick={() => onViewChange("dashboard")}
              className="gap-2"
            >
              <User className="h-4 w-4" />
              My Posts
            </Button>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {!isAuthenticated && (
            <Button
              data-ocid="header.recovery_link"
              variant="ghost"
              size="sm"
              onClick={() => onViewChange("recovery")}
              className="flex gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <HelpCircle className="h-4 w-4" />
              Need Help?
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-ocid="header.theme_toggle"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {isAuthenticated && userProfile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  data-ocid="header.user_menu_button"
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={avatarUrl} alt={userProfile.username} />
                    <AvatarFallback>
                      {getInitials(userProfile.username)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56"
                data-ocid="header.user_dropdown_menu"
              >
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {userProfile.username}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile.bio}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  data-ocid="header.feed_nav_item"
                  onClick={() => onViewChange("feed")}
                  className="md:hidden"
                >
                  <Home className="mr-2 h-4 w-4" />
                  Feed
                </DropdownMenuItem>
                <DropdownMenuItem
                  data-ocid="header.dashboard_nav_item"
                  onClick={() => onViewChange("dashboard")}
                  className="md:hidden"
                >
                  <User className="mr-2 h-4 w-4" />
                  My Posts
                </DropdownMenuItem>
                <DropdownMenuSeparator className="md:hidden" />
                <DropdownMenuItem
                  data-ocid="header.logout_button"
                  onClick={handleAuth}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                data-ocid="header.create_account_button"
                onClick={handleAuth}
                disabled={disabled}
                className="hidden sm:flex"
              >
                {loginStatus === "logging-in"
                  ? "Connecting..."
                  : "Create Account"}
              </Button>
              <Button
                data-ocid="header.sign_in_button"
                onClick={handleAuth}
                disabled={disabled}
                variant="ghost"
              >
                {loginStatus === "logging-in" ? "..." : "Sign In"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
