import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { queryClient } from "@/lib/queryClient";
import { 
  Video, 
  User, 
  Brain, 
  Calendar, 
  Menu, 
  X,
  LogOut,
  Bell,
  BookOpen,
  UserCheck
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

interface AuthUser {
  id: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  phoneNumber: string;
  userType: 'client' | 'consultant';
}

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  
  const typedUser = user as AuthUser | null;

  const handleLogout = async () => {
    try {
      // Call server logout endpoint to clear session
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    // Clear query cache first
    queryClient.clear();
    
    // Clear all authentication and session data
    localStorage.clear();
    sessionStorage.clear();
    
    // Force a complete page reload to landing page
    window.location.replace("/");
  };

  // Main landing navigation (before authentication)
  const landingNavigationItems = [
    {
      href: "/",
      label: "خانه",
      icon: Video,
      active: location === "/"
    },
    {
      href: "/doctors", 
      label: "مشاوران",
      icon: UserCheck,
      active: location === "/doctors"
    },
    {
      href: "/specialties",
      label: "تخصص‌ها", 
      icon: Brain,
      active: location === "/specialties"
    },
    {
      href: "/health-magazine",
      label: "مجله سلامت",
      icon: BookOpen,
      active: location === "/health-magazine"
    }
  ];

  // Client navigation (after authentication)
  const clientNavigationItems = [
    {
      href: "/user-panel",
      label: "پنل کاربری",
      icon: User,
      active: location === "/user-panel"
    },
    {
      href: "/appointments",
      label: "قرارهای ملاقات",
      icon: Calendar,
      active: location === "/appointments"
    },
    {
      href: "/medical-records",
      label: "پرونده پزشکی",
      icon: BookOpen,
      active: location === "/medical-records"
    },
    {
      href: "/doctors",
      label: "مشاوران",
      icon: UserCheck,
      active: location === "/doctors"
    }
  ];

  // Consultant navigation (after authentication)
  const consultantNavigationItems = [
    {
      href: "/consultant-dashboard",
      label: "داشبورد",
      icon: Video,
      active: location === "/consultant-dashboard"
    },
    {
      href: "/consultant-calendar",
      label: "تقویم",
      icon: Calendar,
      active: location === "/consultant-calendar"
    },
    {
      href: "/consultant-clients",
      label: "مراجعه‌کنندگان",
      icon: User,
      active: location === "/consultant-clients"
    },
    {
      href: "/consultant-messages",
      label: "پیام‌ها",
      icon: Bell,
      active: location === "/consultant-messages"
    }
  ];

  // Admin navigation (after authentication)
  const adminNavigationItems = [
    {
      href: "/admin-dashboard",
      label: "مدیریت سیستم",
      icon: User,
      active: location === "/admin-dashboard"
    }
  ];

  // Determine which navigation to show
  const getNavigationItems = () => {
    if (!isAuthenticated) {
      return landingNavigationItems;
    }
    
    // Check if user is admin (phone number 09375063632)
    if (typedUser?.phoneNumber === '09375063632') {
      return adminNavigationItems;
    }
    
    if (typedUser?.userType === 'consultant') {
      return consultantNavigationItems;
    }
    
    return clientNavigationItems;
  };
  
  const navigationItems = getNavigationItems();

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-lg border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-3 rtl:space-x-reverse cursor-pointer">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl text-foreground">پرتو</span>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`flex items-center space-x-2 rtl:space-x-reverse px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                      item.active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-foreground hover:text-primary hover:bg-primary/10'
                    }`}
                    data-testid={`nav-link-${item.label}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
          
          {/* User Actions */}
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
                  <Bell className="w-5 h-5" />
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 text-xs">3</Badge>
                </Button>
                
                {/* Theme Toggle */}
                <ThemeToggle />
                
                {/* User Menu */}
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <Link href={typedUser?.userType === 'client' ? "/user-panel" : "/profile"}>
                    <div className="flex items-center space-x-2 rtl:space-x-reverse cursor-pointer">
                      {typedUser?.profileImageUrl ? (
                        <img
                          src={`${typedUser.profileImageUrl}?t=${Date.now()}`}
                          alt="Profile"
                          className="w-8 h-8 rounded-full object-cover"
                          data-testid="img-user-avatar"
                          onError={(e) => {
                            console.error('Navigation profile image failed to load:', typedUser.profileImageUrl);
                            // Hide failed image and show fallback
                            const target = e.currentTarget as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-primary" />
                        </div>
                      )}
                      <span className="hidden sm:block font-medium text-foreground" data-testid="text-user-name">
                        {(typedUser?.firstName && typedUser?.lastName) 
                          ? `${typedUser.firstName} ${typedUser.lastName}` 
                          : typedUser?.firstName 
                          ? typedUser.firstName 
                          : typedUser?.phoneNumber?.slice(-4) ? `کاربر ${typedUser.phoneNumber.slice(-4)}` : 'کاربر'
                        }
                      </span>
                    </div>
                  </Link>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <ThemeToggle />
              </>
            )}
            
            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={`flex items-center space-x-3 rtl:space-x-reverse px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                        item.active
                          ? 'bg-primary text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      data-testid={`mobile-nav-link-${item.label}`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
