import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Phone, 
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  Shield
} from "lucide-react";

export default function MobileVerification() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1); // 1: phone input, 2: OTP verification
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // For booking consultation, force userType to be 'client'
  const userType = localStorage.getItem('userType') || 'client';
  const userTypeLabel = 'مراجعه کننده';

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOTP = async () => {
    if (!phoneNumber || phoneNumber.length !== 11) {
      toast({
        title: "خطا",
        description: "لطفاً شماره موبایل معتبر وارد کنید",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });

      if (!response.ok) {
        throw new Error("Failed to send OTP");
      }
      
      toast({
        title: "کد تأیید ارسال شد",
        description: "کد تأیید به شماره شما ارسال شد (کد تست: 12345)"
      });
      
      setStep(2);
      setCountdown(120); // 2 minutes countdown
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ارسال کد تأیید",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length !== 5) {
      toast({
        title: "خطا",
        description: "لطفاً کد تأیید 5 رقمی را وارد کنید",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phoneNumber, 
          code: otpCode,
          userType: 'client'
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to verify OTP");
      }

      const result = await response.json();
      
      // Use API response to get user data
      const userData = result.user || {
        id: `user_${Date.now()}`,
        phoneNumber: phoneNumber,
        firstName: '',
        lastName: 'مراجعه کننده',
        email: null,
        profileImageUrl: null,
        userType: 'client'
      };
      
      // Store phone number and create user session
      localStorage.setItem('phoneNumber', phoneNumber);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      toast({
        title: "احراز هویت موفق",
        description: "شماره موبایل تایید شد. در حال هدایت..."
      });

      // Check for admin phone number
      if (phoneNumber === '09375063632') {
        // Admin access
        localStorage.setItem('isAdmin', 'true');
        window.location.href = "/admin-dashboard";
      } else if (userData.userType === 'consultant' && phoneNumber !== '09375063632') {
        // Check if consultant needs to complete registration
        const hasRegistration = localStorage.getItem('consultantApplicationStatus');
        if (!hasRegistration) {
          window.location.href = "/consultant-registration";
        } else {
          const status = localStorage.getItem('consultantApplicationStatus');
          if (status === 'approved') {
            window.location.href = "/consultant-dashboard";
          } else {
            window.location.href = "/consultant-application-pending";
          }
        }
      } else {
        // Regular client
        // Check if there's a redirect after login
        const redirectUrl = localStorage.getItem('redirectAfterLogin');
        if (redirectUrl) {
          localStorage.removeItem('redirectAfterLogin');
          window.location.href = redirectUrl;
        } else {
          window.location.href = "/user-panel";
        }
      }
      
    } catch (error) {
      console.error("OTP verification error:", error);
      toast({
        title: "خطا",
        description: "کد تایید نادرست است. لطفاً مجدداً تلاش کنید",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setOtpCode("");
    } else {
      setLocation("/user-type-selection");
    }
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    // Limit to 11 digits and format as needed
    return digits.slice(0, 11);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-primary">
            {step === 1 ? (
              <Phone className="w-8 h-8 text-white" />
            ) : (
              <Shield className="w-8 h-8 text-white" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {step === 1 ? 'تایید موبایل مراجعه‌کننده' : 'تأیید شماره موبایل'}
          </h1>
          <p className="text-gray-600">
            {step === 1 
              ? 'احراز هویت مراجعه‌کننده برای رزرو مشاوره'
              : 'کد تأیید ارسال شده را وارد کنید'
            }
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-center">
              {step === 1 ? 'شماره موبایل' : 'کد تأیید'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 ? (
              // Phone Number Input
              <div className="space-y-4">
                <div>
                  <Label htmlFor="phone">شماره موبایل</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 rtl:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="09123456789"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                      className="pl-10 rtl:pr-10 text-left rtl:text-right"
                      dir="ltr"
                      data-testid="input-phone-number"
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    شماره موبایل خود را با 09 وارد کنید
                  </p>
                </div>

                <Button 
                  onClick={handleSendOTP}
                  disabled={isLoading || phoneNumber.length !== 11}
                  className="w-full"
                  size="lg"
                  data-testid="button-send-otp"
                >
                  {isLoading ? 'در حال ارسال...' : 'ارسال کد تأیید'}
                  <MessageCircle className="w-5 h-5 mr-2" />
                </Button>
              </div>
            ) : (
              // OTP Verification
              <div className="space-y-4">
                <div>
                  <Label htmlFor="otp">کد تأیید</Label>
                  <div className="text-sm text-gray-600 mb-2">
                    کد 5 رقمی ارسال شده به <span className="font-medium">{phoneNumber}</span>
                  </div>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="12345"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                    className="text-center text-2xl tracking-wider"
                    maxLength={5}
                    data-testid="input-otp-code"
                  />
                  <p className="text-sm text-blue-600 mt-1 text-center">
                    کد تست: 12345
                  </p>
                </div>

                {countdown > 0 && (
                  <p className="text-sm text-gray-500 text-center">
                    ارسال مجدد کد در {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
                  </p>
                )}

                {countdown === 0 && (
                  <Button 
                    variant="outline" 
                    onClick={handleSendOTP}
                    className="w-full"
                    data-testid="button-resend-otp"
                  >
                    ارسال مجدد کد
                  </Button>
                )}

                <Button 
                  onClick={handleVerifyOTP}
                  disabled={isLoading || otpCode.length !== 5}
                  className="w-full"
                  size="lg"
                  data-testid="button-verify-otp"
                >
                  {isLoading ? 'در حال تأیید...' : 'تأیید و ورود'}
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </div>
            )}

            {/* Back Button */}
            <Button 
              variant="ghost" 
              onClick={handleBack}
              className="w-full"
              data-testid="button-back"
            >
              بازگشت
              <ArrowRight className="w-4 h-4 mr-2" />
            </Button>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            با ورود، شما با 
            <a href="#" className="text-primary hover:underline mx-1">قوانین و مقررات</a>
            موافقت می‌کنید
          </p>
        </div>
      </div>
    </div>
  );
}