import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Phone, ArrowLeft, Shield, User, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";

interface MobileRegistrationProps {
  userType: 'client' | 'consultant';
  onBack: () => void;
  onSuccess: (user: any) => void;
}

export default function MobileRegistration({ userType, onBack, onSuccess }: MobileRegistrationProps) {
  const [step, setStep] = useState<"phone" | "otp" | "details">("phone");
  const [formData, setFormData] = useState({
    phoneNumber: "",
    otpCode: "",
    firstName: "",
    lastName: "",
    email: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendOTP = async () => {
    if (!formData.phoneNumber || formData.phoneNumber.length < 11) {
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
          phoneNumber: formData.phoneNumber,
          mode: 'real'
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send OTP");
      }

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
    if (!formData.otpCode || formData.otpCode.length !== 5) {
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
        body: JSON.stringify({ 
          phoneNumber: formData.phoneNumber, 
          code: formData.otpCode,
          userType: userType 
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to verify OTP");
      }

      const result = await response.json();
      
      // Store auth token if received
      if (result.authToken) {
        localStorage.setItem('authToken', result.authToken);
        localStorage.setItem('isAuthenticated', 'true');
        console.log('Auth token saved:', result.authToken);
      }
      
      // For consultants, check if user already exists and their status
      if (userType === 'consultant' && result.user) {
        // Store user data
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        // User exists, let the app routing handle the flow based on approval status
        onSuccess(result.user);
        return;
      }

      // For clients, skip details form and go directly to main site
      if (userType === 'client') {
        const userData = result.user || { phoneNumber: formData.phoneNumber, userType: 'client' };
        localStorage.setItem('currentUser', JSON.stringify(userData));
        onSuccess(userData);
      } else {
        // New consultant - redirect to comprehensive registration
        const userData = { needsRegistration: true, phoneNumber: formData.phoneNumber };
        localStorage.setItem('currentUser', JSON.stringify(userData));
        onSuccess(userData);
      }
    } catch (error) {
      toast({
        title: "خطا",
        description: "کد تایید نامعتبر است",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteRegistration = async () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast({
        title: "خطا",
        description: "لطفا تمام فیلدها را پر کنید",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phoneNumber: formData.phoneNumber, 
          code: formData.otpCode,
          userType,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
        }),
      });

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      const data = await response.json();

      toast({
        title: "ثبت نام موفق",
        description: "شما با موفقیت ثبت نام کردید",
      });
      
      onSuccess(data.user);
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ثبت نام",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-dark to-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <Button
            variant="ghost"
            onClick={onBack}
            className="absolute top-4 right-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          
          <div className="flex items-center justify-center mb-4">
            {userType === 'client' ? (
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-blue-600" />
              </div>
            ) : (
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <UserCheck className="w-8 h-8 text-green-600" />
              </div>
            )}
          </div>
          
          <CardTitle className="text-2xl font-bold text-gray-900">
            {userType === 'client' ? 'ورود مراجعه کننده' : 'ثبت نام مشاور'}
          </CardTitle>
          <p className="text-gray-600 mt-2">
            {step === "phone" && "شماره موبایل خود را وارد کنید"}
            {step === "otp" && "کد تایید ارسال شده را وارد کنید"}
            {step === "details" && "اطلاعات شخصی خود را وارد کنید"}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {step === "phone" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="phone">شماره موبایل</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="09123456789"
                    value={formData.phoneNumber}
                    onChange={(e) => updateFormData("phoneNumber", e.target.value)}
                    className="pr-10"
                    data-testid="input-phone"
                  />
                </div>
              </div>
              <Button 
                onClick={handleSendOTP} 
                disabled={isLoading} 
                className="w-full"
                data-testid="button-send-otp"
              >
                {isLoading ? "در حال ارسال..." : "ارسال کد تایید"}
              </Button>
            </>
          )}

          {step === "otp" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="otp">کد تایید</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="12345"
                  value={formData.otpCode}
                  onChange={(e) => updateFormData("otpCode", e.target.value)}
                  maxLength={5}
                  data-testid="input-otp"
                />
                <p className="text-sm text-gray-500">
                  کد تایید به شماره {formData.phoneNumber} ارسال شد
                </p>
              </div>
              <div className="space-y-3">
                <Button 
                  onClick={handleVerifyOTP} 
                  disabled={isLoading} 
                  className="w-full"
                  data-testid="button-verify-otp"
                >
                  {isLoading ? "در حال تایید..." : "تایید کد"}
                </Button>
                
                <div className="flex space-x-2 rtl:space-x-reverse">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep("phone")}
                    className="flex-1"
                    data-testid="button-change-phone"
                  >
                    تغییر شماره
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = '/'}
                    className="flex-1"
                    data-testid="button-home"
                  >
                    بازگشت به خانه
                  </Button>
                </div>
              </div>
            </>
          )}

          {step === "details" && (
            <>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">نام</Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="نام خود را وارد کنید"
                    value={formData.firstName}
                    onChange={(e) => updateFormData("firstName", e.target.value)}
                    data-testid="input-first-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="lastName">نام خانوادگی</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="نام خانوادگی خود را وارد کنید"
                    value={formData.lastName}
                    onChange={(e) => updateFormData("lastName", e.target.value)}
                    data-testid="input-last-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">ایمیل</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@email.com"
                    value={formData.email}
                    onChange={(e) => updateFormData("email", e.target.value)}
                    data-testid="input-email"
                  />
                </div>
              </div>
              
              <Button 
                onClick={handleCompleteRegistration} 
                disabled={isLoading} 
                className="w-full"
                data-testid="button-complete-registration"
              >
                {isLoading ? "در حال ثبت نام..." : "تکمیل ثبت نام"}
              </Button>
            </>
          )}

          <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse text-sm text-gray-500">
            <Shield className="w-4 h-4" />
            <span>اطلاعات شما محفوظ و امن است</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}