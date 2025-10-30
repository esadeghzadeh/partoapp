import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, LogOut, Phone, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ConsultantPendingStatusProps {
  user: any;
  onLogout: () => void;
}

export default function ConsultantPendingStatus({ user, onLogout }: ConsultantPendingStatusProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
      onLogout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (user.approvalStatus) {
      case 'approved':
        return <CheckCircle className="w-12 h-12 text-green-500" />;
      case 'rejected':
        return <AlertCircle className="w-12 h-12 text-red-500" />;
      default:
        return <Clock className="w-12 h-12 text-yellow-500" />;
    }
  };

  const getStatusMessage = () => {
    switch (user.approvalStatus) {
      case 'approved':
        return {
          title: "تبریک! حساب شما تایید شد",
          description: "شما می‌توانید از پنل مشاور استفاده کنید",
          variant: "default" as const
        };
      case 'rejected':
        return {
          title: "متأسفانه درخواست شما رد شد",
          description: "لطفاً با پشتیبانی تماس بگیرید",
          variant: "destructive" as const
        };
      default:
        return {
          title: "در انتظار تایید مدیریت",
          description: "درخواست ثبت نام شما در حال بررسی است",
          variant: "secondary" as const
        };
    }
  };

  const statusInfo = getStatusMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-dark to-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getStatusIcon()}
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            {statusInfo.title}
          </CardTitle>
          <p className="text-gray-600 mt-2">
            {statusInfo.description}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* User Info */}
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">نام:</span>
                  <span className="font-medium">{user.firstName} {user.lastName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">شماره تماس:</span>
                  <span className="font-medium" dir="ltr">{user.phoneNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">وضعیت:</span>
                  <Badge variant={statusInfo.variant}>
                    {user.approvalStatus === 'pending' && 'در انتظار تایید'}
                    {user.approvalStatus === 'approved' && 'تایید شده'}
                    {user.approvalStatus === 'rejected' && 'رد شده'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Details */}
          {user.approvalStatus === 'pending' && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3 rtl:space-x-reverse">
                  <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800">
                      درخواست شما در حال بررسی است
                    </h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      مدیریت پلتفرم پرتو درخواست ثبت نام شما را بررسی می‌کند. این فرآیند معمولاً ۲۴-۴۸ ساعت طول می‌کشد.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {user.approvalStatus === 'approved' && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3 rtl:space-x-reverse">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-800">
                      حساب شما فعال شده است
                    </h4>
                    <p className="text-sm text-green-700 mt-1">
                      اکنون می‌توانید از تمام امکانات پنل مشاور استفاده کنید و جلسات مشاوره خود را مدیریت کنید.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {user.approvalStatus === 'rejected' && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3 rtl:space-x-reverse">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-red-800">
                      درخواست رد شده
                    </h4>
                    <p className="text-sm text-red-700 mt-1">
                      متأسفانه درخواست ثبت نام شما توسط مدیریت رد شده است. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Contact Support */}
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <Phone className="w-5 h-5 text-gray-500" />
                <div>
                  <h4 className="font-medium text-gray-800">
                    تماس با پشتیبانی
                  </h4>
                  <p className="text-sm text-gray-600 mt-1" dir="ltr">
                    ۰۲۱-۱۲۳۴۵۶۷۸
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logout Button */}
          <Button 
            variant="outline" 
            onClick={handleLogout}
            disabled={isLoading}
            className="w-full"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 ml-2" />
            خروج از حساب کاربری
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}