import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Doctors from "@/pages/doctors";
import Consultation from "@/pages/consultation";
import Resources from "@/pages/resources";
import Profile from "@/pages/profile";
import Specialties from "@/pages/specialties";
import AllDoctors from "@/pages/all-doctors";
import HealthMagazine from "@/pages/health-magazine";
import Article from "@/pages/article";
import Appointments from "@/pages/Appointments";
import MedicalRecords from "@/pages/medical-records";
import UserTypeSelection from "@/components/auth/UserTypeSelection";
import MobileRegistration from "@/components/auth/MobileRegistration";
import ConsultantPendingStatus from "@/components/auth/ConsultantPendingStatus";
import ConsultantStatusPage from "@/components/auth/ConsultantStatusPage";
// Old consultant registration form - disabled
import ConsultantRegistration from "@/pages/ConsultantRegistration";
import ConsultantDetail from "@/pages/ConsultantDetail";
import BookingSlots from "@/pages/BookingSlots";
import ConsultantApplicationPending from "@/pages/consultant-application-pending";
import ConsultantDashboard from "@/pages/consultant-dashboard";
import ConsultantProfile from "@/pages/consultant-profile-comprehensive";
import ConsultantCalendar from "@/pages/consultant-calendar";
import ConsultantClients from "@/pages/consultant-clients";
import ConsultantReports from "@/pages/consultant-reports";
import ConsultantEarnings from "@/pages/consultant-earnings";
import ConsultantMessages from "@/pages/consultant-messages";
import AdminDashboard from "@/pages/admin-dashboard";
import UserPanel from "@/pages/user-panel";
import ProgressPage from "@/pages/ProgressPage";
import Checkout from "@/pages/Checkout";
import PaymentGateway from "@/pages/payment-gateway";
import NotFound from "@/pages/not-found";

interface AuthUser {
  id: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  phoneNumber: string;
  userType: 'client' | 'consultant';
  approvalStatus?: string;
  needsRegistration?: boolean;
}

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as AuthUser | null;
  const [authStep, setAuthStep] = useState<'select-type' | 'register' | null>(null);
  const [selectedUserType, setSelectedUserType] = useState<'client' | 'consultant' | null>(null);

  // Authentication flow handler
  const handleTypeSelection = (userType: 'client' | 'consultant') => {
    setSelectedUserType(userType);
    setAuthStep('register');
  };

  const handleAuthBack = () => {
    setAuthStep('select-type');
    setSelectedUserType(null);
  };

  const handleAuthSuccess = (userData: any) => {
    setAuthStep(null);
    setSelectedUserType(null);
    // Clear any cached data and refresh to get fresh authentication state
    queryClient.clear();
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  // Show authentication flow
  if (authStep === 'select-type') {
    return <UserTypeSelection onSelectType={handleTypeSelection} />;
  }

  if (authStep === 'register' && selectedUserType) {
    return (
      <MobileRegistration 
        userType={selectedUserType}
        onBack={handleAuthBack}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      {isLoading || !isAuthenticated || !typedUser ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/doctors" component={Doctors} />
          <Route path="/specialties" component={Specialties} />
          <Route path="/all-doctors" component={AllDoctors} />
          <Route path="/consultant/:id" component={ConsultantDetail} />
          <Route path="/booking/:consultantId" component={BookingSlots} />
          <Route path="/booking-slots/:consultantId" component={BookingSlots} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/user-type-selection" component={UserTypeSelection} />
          <Route path="/mobile-verification" component={MobileRegistration} />
          <Route path="/health-magazine" component={HealthMagazine} />
          <Route path="/article/:id" component={Article} />
          <Route path="/consultant-registration" component={ConsultantRegistration} />
        </>
      ) : (
        <>
          {/* Check if user is admin (phone: 09375063632) */}
          {typedUser?.phoneNumber === '09375063632' ? (
            <>
              <Route path="/" component={AdminDashboard} />
              <Route path="/admin" component={AdminDashboard} />
              <Route path="/admin-dashboard" component={AdminDashboard} />
            </>
          ) : typedUser?.userType === 'consultant' ? (
            <>
              {/* Consultant approval status check */}
              {typedUser?.approvalStatus === 'approved' ? (
                <>
                  {/* Approved consultant routes */}
                  <Route path="/" component={ConsultantDashboard} />
                  <Route path="/consultant-dashboard" component={ConsultantDashboard} />
                  <Route path="/consultant-profile" component={ConsultantProfile} />
                  <Route path="/consultant-calendar" component={ConsultantCalendar} />
                  <Route path="/consultant-clients" component={ConsultantClients} />
                  <Route path="/consultant-reports" component={ConsultantReports} />
                  <Route path="/consultant-earnings" component={ConsultantEarnings} />
                  <Route path="/consultant-messages" component={ConsultantMessages} />
                </>
              ) : typedUser?.needsRegistration ? (
                <>
                  {/* New consultant - needs full registration */}
                  <Route path="/" component={ConsultantRegistration} />
                  <Route path="/consultant-registration" component={ConsultantRegistration} />
                </>
              ) : (
                <>
                  {/* Pending/rejected consultant - show status page */}
                  <Route path="/" component={() => 
                    <ConsultantStatusPage 
                      approvalStatus={typedUser?.approvalStatus as 'pending' | 'approved' | 'rejected' || 'pending'} 
                      onReturnHome={handleLogout}
                    />
                  } />
                  <Route path="*" component={() => 
                    <ConsultantStatusPage 
                      approvalStatus={typedUser?.approvalStatus as 'pending' | 'approved' | 'rejected' || 'pending'} 
                      onReturnHome={handleLogout}
                    />
                  } />
                </>
              )}
            </>
          ) : (
            <>
              {/* Client routes - they can access both main site and user panel */}
              <Route path="/" component={UserPanel} />
              <Route path="/user-panel" component={UserPanel} />
              <Route path="/client-dashboard" component={UserPanel} />
            </>
          )}
          
          {/* Common routes for all user types */}
          <Route path="/doctors" component={Doctors} />
          <Route path="/consultation/:id?" component={Consultation} />
          <Route path="/resources" component={Resources} />
          <Route path="/profile" component={Profile} />
          <Route path="/specialties" component={Specialties} />
          <Route path="/all-doctors" component={AllDoctors} />
          <Route path="/consultant/:id" component={ConsultantDetail} />
          <Route path="/booking/:consultantId" component={BookingSlots} />
          <Route path="/booking-slots/:consultantId" component={BookingSlots} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/health-magazine" component={HealthMagazine} />
          <Route path="/article/:id" component={Article} />
          <Route path="/appointments" component={Appointments} />
          <Route path="/medical-records" component={MedicalRecords} />
          <Route path="/progress" component={ProgressPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background" dir="rtl">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
