import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Calendar, Clock, User, CreditCard } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Navigation from "@/components/Navigation";
import MobileLogin from "@/components/auth/MobileLogin";

// Simple auth hook
const useAuth = () => {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authToken = localStorage.getItem('authToken');
        console.log('Auth check - token from localStorage:', authToken ? 'EXISTS' : 'MISSING');
        
        if (!authToken) {
          setIsLoading(false);
          return;
        }
        
        console.log('Making auth request with token');
        const response = await fetch('/api/auth/user', {
          headers: {
            'X-Auth-Token': authToken
          }
        });
        
        console.log('Auth response status:', response.status);
        
        if (response.ok) {
          const userData = await response.json();
          console.log('Auth successful, user:', userData.id);
          setUser(userData);
        } else {
          console.log('Auth failed, clearing tokens');
          // Clear invalid token
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          localStorage.removeItem('isAuthenticated');
        }
      } catch (error) {
        console.log('Auth check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuth();
  }, []);
  
  const refreshAuth = async () => {
    setIsLoading(true);
    try {
      const authToken = localStorage.getItem('authToken');
      if (!authToken) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      
      const response = await fetch('/api/auth/user', {
        headers: {
          'X-Auth-Token': authToken
        }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        setUser(null);
        // Clear invalid token
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('isAuthenticated');
      }
    } catch (error) {
      console.log('Auth refresh failed:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  return { user, isLoading, refreshAuth };
};

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface CheckoutFormProps {
  bookingData: any;
  onSuccess: (paymentIntentId: string) => void;
}

const CheckoutForm = ({ bookingData, onSuccess }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + '/checkout?success=true',
        },
        redirect: 'if_required'
      });

      if (error) {
        toast({
          title: "خطا در پرداخت",
          description: error.message || "مشکلی در پردازش پرداخت پیش آمده است",
          variant: "destructive",
        });
      } else {
        toast({
          title: "پرداخت موفق",
          description: "پرداخت با موفقیت انجام شد",
        });
        onSuccess('stripe_payment_' + Date.now());
      }
    } catch (err) {
      toast({
        title: "خطا در پرداخت",
        description: "مشکلی در پردازش پرداخت پیش آمده است",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualPayment = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate payment processing delay
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess('mock_payment_' + Date.now());
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 border rounded-lg bg-gray-50">
        <h3 className="text-lg font-medium mb-4">شبیه‌سازی پرداخت (دمو)</h3>
        <PaymentElement />
      </div>
      
      <Button
        onClick={handleManualPayment}
        className="w-full"
        disabled={isProcessing}
        data-testid="button-confirm-payment"
      >
        {isProcessing ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full ml-2"></div>
            در حال پردازش...
          </div>
        ) : (
          `پرداخت ${(bookingData.price / 10).toLocaleString('fa-IR')} تومان`
        )}
      </Button>
    </div>
  );
};

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isLoading: authLoading, refreshAuth } = useAuth();
  const [bookingData, setBookingData] = useState<any>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [showMobileLogin, setShowMobileLogin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [paymentProcessed, setPaymentProcessed] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);

  useEffect(() => {
    // Get booking data from URL params or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const bookingDataStr = urlParams.get('booking') || localStorage.getItem('pendingBooking');
    
    if (!bookingDataStr) {
      toast({
        title: "خطا",
        description: "اطلاعات رزرو یافت نشد",
        variant: "destructive",
      });
      setLocation('/all-doctors');
      return;
    }

    try {
      const booking = JSON.parse(bookingDataStr);
      setBookingData(booking);
    } catch (error) {
      console.error("Error parsing booking data:", error);
      toast({
        title: "خطا",
        description: "اطلاعات رزرو نامعتبر است",
        variant: "destructive",
      });
      setLocation('/all-doctors');
    }
  }, []);

  // Check authentication and create payment intent
  useEffect(() => {
    if (!authLoading && bookingData) {
      if (!user) {
        // User not authenticated, show login modal
        setShowMobileLogin(true);
      } else {
        // User authenticated, create payment intent
        createPaymentIntent();
      }
      setAuthChecked(true);
    }
  }, [user, authLoading, bookingData]);

  const createPaymentIntent = async () => {
    if (clientSecret || paymentProcessed) return; // Don't create if already have clientSecret
    
    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", {
        amount: bookingData.price,
        consultantId: bookingData.consultantId,
        date: bookingData.date,
        timeSlot: bookingData.timeSlot,
        consultationType: bookingData.consultationType
      });
      const data = await response.json();
      
      // Update booking data with correct price from server
      if (data.finalPrice) {
        setBookingData(prev => ({ ...prev, price: data.finalPrice }));
      }
      
      setClientSecret(data.clientSecret);
    } catch (error) {
      console.error("Error creating payment intent:", error);
      toast({
        title: "خطا",
        description: "مشکلی در ایجاد پرداخت پیش آمده است",
        variant: "destructive",
      });
    }
  };

  const handleLoginSuccess = async () => {
    setShowMobileLogin(false);
    
    // Give a moment for localStorage to be updated
    setTimeout(async () => {
      // Force a fresh auth check
      await refreshAuth();
      
      // Then create payment intent
      setTimeout(() => {
        createPaymentIntent();
      }, 200);
    }, 100);
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    if (paymentProcessed && isSuccess) {
      console.log('Payment already processed, skipping...');
      return;
    }
    
    try {
      // Create booking with payment confirmation
      const response = await apiRequest("POST", "/api/bookings", {
        ...bookingData,
        paymentIntentId,
      });

      if (response.ok) {
        setIsSuccess(true);
        localStorage.removeItem('pendingBooking');
        toast({
          title: "پرداخت موفق",
          description: "رزرو شما با موفقیت ثبت شد",
        });
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to create booking");
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      
      let errorMessage = "رزرو ایجاد نشد. لطفاً با پشتیبانی تماس بگیرید";
      
      if (error.message === "This time slot is already booked") {
        errorMessage = "این زمان قبلاً رزرو شده است. لطفاً زمان دیگری انتخاب کنید";
      } else if (error.message.includes("already has booking")) {
        errorMessage = "شما قبلاً برای این زمان رزرو دارید. لطفاً زمان دیگری انتخاب کنید";
      }
      
      toast({
        title: "خطا در رزرو",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  if (!bookingData || authLoading || !authChecked) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  // Show mobile login modal if user not authenticated
  if (!user && showMobileLogin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-md mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">احراز هویت مورد نیاز</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-gray-600 mb-4">
                برای تکمیل فرآیند پرداخت، لطفاً ابتدا احراز هویت کنید.
              </p>
              <MobileLogin onSuccess={handleLoginSuccess} onClose={() => setLocation('/all-doctors')} />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
            <p className="text-gray-600">در حال آماده‌سازی پرداخت...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="text-center">
            <CardContent className="p-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                پرداخت موفق!
              </h1>
              <p className="text-gray-600 mb-6">
                رزرو شما با موفقیت ثبت شد. جزئیات جلسه به زودی برای شما ارسال خواهد شد.
              </p>
              <div className="space-y-2 mb-6">
                <Button
                  onClick={() => {
                    // Navigate to client dashboard
                    window.location.href = '/client-dashboard';
                  }}
                  className="w-full"
                  data-testid="button-user-panel"
                >
                  رفتن به پنل کاربری
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    // Navigate to homepage
                    window.location.href = '/';
                  }}
                  className="w-full"
                  data-testid="button-home"
                >
                  بازگشت به صفحه اصلی
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <Button
                variant="ghost"
                onClick={() => setLocation(`/booking/${bookingData.consultantId}?type=${bookingData.consultationType}`)}
                className="flex items-center"
              >
                <ArrowRight className="w-4 h-4 ml-1" />
                بازگشت
              </Button>
              <div className="h-6 w-px bg-border"></div>
              <h1 className="text-2xl font-bold text-foreground">تکمیل پرداخت</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  پرداخت نهایی
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckoutForm bookingData={bookingData} onSuccess={handlePaymentSuccess} />
                </Elements>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>خلاصه رزرو</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">نوع مشاوره</p>
                  <p className="font-medium">
                    {bookingData.consultationType === 'video' ? 'ویدیویی' : 
                     bookingData.consultationType === 'audio' ? 'صوتی' : 'متنی'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">تاریخ</p>
                  <p className="font-medium">
                    {bookingData.persianDate || new Date(bookingData.date).toLocaleDateString('fa-IR')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">ساعت</p>
                  <p className="font-medium">{bookingData.timeSlot}</p>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">مبلغ کل</span>
                    <span className="text-lg font-bold text-primary">
                      {(bookingData.price / 10).toLocaleString('fa-IR')} تومان
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="max-w-md mx-auto text-center">
          <DialogHeader>
            <div className="mx-auto mb-4">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            <DialogTitle className="text-xl text-green-600">
              رزرو با موفقیت انجام شد!
            </DialogTitle>
          </DialogHeader>
          
          {bookingData && (
            <div className="space-y-4 text-right">
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h3 className="font-medium text-gray-900 mb-3">جزئیات رزرو:</h3>
                
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">نوع مشاوره:</span>
                  <span className="font-medium">
                    {bookingData.consultationType === 'video' ? 'ویدیویی' : 
                     bookingData.consultationType === 'audio' ? 'صوتی' : 'متنی'}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">تاریخ:</span>
                  <span className="font-medium">
                    {bookingData.persianDate || new Date(bookingData.date).toLocaleDateString('fa-IR')}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">ساعت:</span>
                  <span className="font-medium">{bookingData.timeSlot}</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <CreditCard className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">مبلغ پرداختی:</span>
                  <span className="font-medium text-green-600">
                    {(bookingData.price / 10).toLocaleString('fa-IR')} تومان
                  </span>
                </div>
              </div>
              
              <div className="flex flex-col gap-2 pt-4">
                <Button
                  onClick={() => {
                    console.log('Dashboard button clicked, navigating to /client-dashboard');
                    setShowSuccessDialog(false);
                    setTimeout(() => {
                      setLocation('/client-dashboard');
                    }, 100);
                  }}
                  className="w-full"
                  data-testid="button-go-to-dashboard"
                >
                  رفتن به پنل کاربری
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => {
                    console.log('Home button clicked, navigating to /');
                    setShowSuccessDialog(false);
                    setTimeout(() => {
                      setLocation('/');
                    }, 100);
                  }}
                  className="w-full"
                  data-testid="button-go-to-home"
                >
                  رفتن به صفحه اصلی
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}