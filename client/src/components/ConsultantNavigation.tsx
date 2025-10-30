import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import {
  Home,
  Calendar,
  Users,
  User,
  MessageCircle,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  DollarSign,
  FileText,
  Star
} from "lucide-react";

export default function ConsultantNavigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();

  const handleLogout = async () => {
    try {
      // Call logout API endpoint to clear session
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.log('Logout API call failed, proceeding with local cleanup');
    }
    
    // Clear all local storage and session storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Clear any cached data
    if (typeof window !== 'undefined') {
      // Clear React Query cache if available
      try {
        const queryClient = (window as any).queryClient;
        if (queryClient) {
          queryClient.clear();
        }
      } catch (e) {
        console.log('Query client not available');
      }
    }
    
    // Force redirect to main page
    window.location.href = "/";
  };

  const navigationItems = [
    {
      name: "داشبورد",
      href: "/consultant-dashboard",
      icon: Home,
      current: location === "/" || location === "/consultant-dashboard"
    },
    {
      name: "تقویم من",
      href: "/consultant-calendar",
      icon: Calendar,
      current: location === "/consultant-calendar"
    },
    {
      name: "مراجعان",
      href: "/consultant-clients",
      icon: Users,
      current: location === "/consultant-clients"
    },
    {
      name: "پیام‌ها",
      href: "/consultant-messages",
      icon: MessageCircle,
      current: location === "/consultant-messages",
      badge: "3"
    },
    {
      name: "گزارش‌ها",
      href: "/consultant-reports",
      icon: BarChart3,
      current: location === "/consultant-reports"
    },
    {
      name: "درآمدها",
      href: "/consultant-earnings",
      icon: DollarSign,
      current: location === "/consultant-earnings"
    },
    {
      name: "پروفایل من",
      href: "/consultant-profile",
      icon: User,
      current: location === "/consultant-profile"
    }
  ];

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:flex bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <img
                src="/logo-parto-app_1755625070823.png"
                alt="پرتو"
                className="w-10 h-10"
                data-testid="logo-parto"
              />
              <div>
                <span className="font-bold text-xl text-gray-900">پرتو</span>
                <Badge variant="secondary" className="mr-2">مشاور</Badge>
              </div>
            </div>

            {/* Navigation Items */}
            <div className="flex items-center space-x-8 rtl:space-x-reverse">
              {navigationItems.map((item) => (
                <Link key={item.name} href={item.href}>
                  <div className={`flex items-center space-x-2 rtl:space-x-reverse px-3 py-2 rounded-md text-sm font-medium transition-colors relative ${
                    item.current
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                  }`} data-testid={`nav-link-${item.name}`}>
                    <item.icon className="w-5 h-5" />
                    <span>{item.name}</span>
                    {item.badge && (
                      <Badge variant="destructive" className="text-xs px-1 py-0 h-5">
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
              </Button>
              
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">مشاور تأیید شده</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="lg:hidden bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 sm:px-6">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <img
                src="/logo-parto-app_1755625070823.png"
                alt="پرتو"
                className="w-8 h-8"
                data-testid="logo-parto-mobile"
              />
              <span className="font-bold text-lg text-gray-900">پرتو</span>
              <Badge variant="secondary" className="text-xs">مشاور</Badge>
            </div>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="border-t border-gray-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigationItems.map((item) => (
                <Link key={item.name} href={item.href}>
                  <div
                    className={`flex items-center space-x-3 rtl:space-x-reverse px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      item.current
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    data-testid={`mobile-nav-link-${item.name}`}
                  >
                    <item.icon className="w-6 h-6" />
                    <span>{item.name}</span>
                    {item.badge && (
                      <Badge variant="destructive" className="text-xs px-1 py-0 h-5 mr-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
              
              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex items-center px-3 py-2">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="mr-3">
                    <p className="text-base font-medium text-gray-900">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">مشاور تأیید شده</p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start px-3 py-2 mt-2"
                  onClick={handleLogout}
                  data-testid="button-mobile-logout"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  خروج
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}