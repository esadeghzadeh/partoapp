import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Phone, ArrowLeft, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";

interface MobileLoginProps {
  onClose: () => void;
  onSuccess?: () => void;
  userType?: 'client' | 'consultant';
}

export default function MobileLogin({ onClose, onSuccess, userType = 'client' }: MobileLoginProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendOTP = async () => {
    if (!phoneNumber || phoneNumber.length < 11) {
      toast({
        title: "خطا",
        description: "لطفا شماره موبایل صحیح وارد کنید",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('auth/send-otp', {
        method: "POST",
        body: JSON.stringify({ 
          phoneNumber,
          mode: 'real',
          userType
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setStep("otp");
        
        // در حالت تست، کد را نمایش می‌دهیم
        if (data.test_mode && data.debug_code) {
          toast({
            title: "کد تایید (حالت تست)",
            description: `کد تایید شما: ${data.debug_code}`,
            duration: 10000,
          });
        } else {
          toast({
            title: "کد تایید ارسال شد",
            description: data.message || "کد تایید به شماره شما ارسال شد",
          });
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "خطا در ارسال کد");
      }
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ارسال کد تایید",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length !== 5) {
      toast({
        title: "خطا",
        description: "کد تایید باید 5 رقمی باشد",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('auth/verify-otp', {
        method: "POST",
        body: JSON.stringify({ phoneNumber, code: otpCode, userType }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('OTP verification successful:', data);
        
        // Store auth token and user data
        if (data.authToken) {
          console.log('Storing auth token:', data.authToken);
          localStorage.setItem('authToken', data.authToken);
          localStorage.setItem('currentUser', JSON.stringify(data.user));
          localStorage.setItem('isAuthenticated', 'true');
          
          // Verify token was stored
          const storedToken = localStorage.getItem('authToken');
          console.log('Token verification - stored:', storedToken ? 'SUCCESS' : 'FAILED');
        } else {
          console.error('No authToken in response:', data);
        }
        
        toast({
          title: "ورود موفقیت آمیز",
          description: "خوش آمدید",
        });
        
        // Handle post-authentication routing based on user type and status
        if (onSuccess) {
          onSuccess();
        } else {
          // Check if there's a return URL after authentication
          const returnUrl = localStorage.getItem('returnAfterAuth');
          if (returnUrl) {
            localStorage.removeItem('returnAfterAuth');
            window.location.href = returnUrl;
          } else {
            // Check if admin phone number (09375063632)
            if (phoneNumber === '09375063632') {
              window.location.href = '/admin-dashboard';
            }
            // Route based on user type and status
            else if (userType === 'consultant') {
              const user = data.user;
              
              // Check if consultant needs registration (first time)
              if (user.needsRegistration) {
                window.location.href = '/consultant-registration';
              }
              // Check approval status
              else if (user.approvalStatus === 'pending') {
                // Show pending status - will be handled by App.tsx routing
                window.location.reload();
              }
              else if (user.approvalStatus === 'approved') {
                // Redirect to consultant dashboard
                window.location.href = '/consultant-dashboard';
              }
              else {
                // Default case - probably needs registration
                window.location.href = '/consultant-registration';
              }
            } else {
              // Client - reload to show client dashboard
              window.location.reload();
            }
          }
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('OTP verification failed:', errorData);
        throw new Error(errorData.message || "کد تایید نامعتبر است");
      }
    } catch (error: any) {
      console.error("OTP verification error:", error);
      toast({
        title: "خطا",
        description: error.message || "مشکلی در تایید کد پیش آمده است. کد \"12345\" را امتحان کنید",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatPhoneNumber = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, "");
    
    // Format as Iranian phone number
    if (digits.startsWith("0")) {
      return digits.slice(0, 11);
    } else if (digits.startsWith("98")) {
      return "0" + digits.slice(2, 12);
    } else if (digits.startsWith("9")) {
      return "0" + digits.slice(0, 10);
    }
    
    return digits.slice(0, 11);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md" dir="rtl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="icon" onClick={onClose}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <img
              src="/logo-parto-app_1755625070823.png"
              alt="پرتو"
              className="w-12 h-12"
            />
            <div className="w-10"></div>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            {step === "phone" ? (userType === 'client' ? "ورود مراجعه کننده" : "ورود مشاور") : "تایید شماره موبایل"}
          </CardTitle>
          <p className="text-gray-600 mt-2">
            {step === "phone" 
              ? "شماره موبایل خود را وارد کنید"
              : `کد تایید ارسالی به ${phoneNumber} را وارد کنید`
            }
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {step === "phone" ? (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  شماره موبایل
                </label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="tel"
                    placeholder="09123456789"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                    className="pr-10 text-right"
                    dir="ltr"
                    data-testid="input-phone-number"
                  />
                </div>
              </div>
              
              <Button
                onClick={handleSendOTP}
                className="w-full"
                disabled={isLoading}
                data-testid="button-send-otp"
              >
                {isLoading ? "در حال ارسال..." : "ارسال کد تایید"}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  کد تایید
                </label>
                <div className="relative">
                  <Shield className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="12345"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                    className="pr-10 text-center text-2xl tracking-widest"
                    dir="ltr"
                    maxLength={5}
                    data-testid="input-otp-code"
                  />
                </div>
              </div>
              
              <div className="flex space-x-3 rtl:space-x-reverse">
                <Button
                  variant="outline"
                  onClick={() => setStep("phone")}
                  className="flex-1"
                  data-testid="button-back-to-phone"
                >
                  بازگشت
                </Button>
                <Button
                  onClick={handleVerifyOTP}
                  className="flex-1"
                  disabled={isLoading}
                  data-testid="button-verify-otp"
                >
                  {isLoading ? "در حال تایید..." : "تایید"}
                </Button>
              </div>
              
              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={handleSendOTP}
                  className="text-sm text-primary"
                  disabled={isLoading}
                  data-testid="button-resend-otp"
                >
                  ارسال مجدد کد
                </Button>
              </div>
            </>
          )}
          
          <Separator />
          
          <div className="text-center text-sm text-gray-500">
            <p>با ورود به پرتو، شما با</p>
            <div className="flex justify-center space-x-2 rtl:space-x-reverse mt-1">
              <a href="#" className="text-primary hover:underline">قوانین و مقررات</a>
              <span>و</span>
              <a href="#" className="text-primary hover:underline">حریم خصوصی</a>
              <span>موافق هستید</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}