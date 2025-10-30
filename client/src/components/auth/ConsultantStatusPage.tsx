import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Clock, XCircle, CheckCircle, Home, ArrowLeft } from "lucide-react";

interface ConsultantStatusPageProps {
  approvalStatus: 'pending' | 'approved' | 'rejected';
  onReturnHome: () => void;
}

export default function ConsultantStatusPage({ approvalStatus, onReturnHome }: ConsultantStatusPageProps) {
  const getStatusConfig = () => {
    switch (approvalStatus) {
      case 'pending':
        return {
          icon: Clock,
          title: "در انتظار تایید",
          description: "درخواست مشاوره شما در حال بررسی است",
          color: "text-yellow-600",
          bgColor: "bg-yellow-50 border-yellow-200",
          message: "درخواست ثبت نام شما با موفقیت ارسال شده و در حال بررسی توسط تیم مدیریت می‌باشد. لطفاً صبور باشید.",
          details: [
            "زمان بررسی معمولاً ۲۴ تا ۴۸ ساعت است",
            "در صورت نیاز، تیم پشتیبانی با شما تماس خواهد گرفت",
            "نتیجه بررسی از طریق پیامک اطلاع رسانی می‌شود"
          ]
        };
      case 'rejected':
        return {
          icon: XCircle,
          title: "درخواست رد شده",
          description: "متأسفانه درخواست مشاوره شما تایید نشد",
          color: "text-red-600",
          bgColor: "bg-red-50 border-red-200",
          message: "درخواست ثبت نام شما پس از بررسی تایید نشده است. می‌توانید مجدداً درخواست دهید.",
          details: [
            "مدارک ارسالی ممکن است کامل نباشد",
            "اطلاعات وارد شده نیاز به بازنگری دارد",
            "می‌توانید با تیم پشتیبانی تماس بگیرید: ۰۲۱-۸۸۸۸۸۸۸۸"
          ]
        };
      default:
        return {
          icon: CheckCircle,
          title: "تایید شده",
          description: "درخواست شما تایید شده است",
          color: "text-green-600",
          bgColor: "bg-green-50 border-green-200",
          message: "تبریک! حساب مشاوره شما تایید شده است.",
          details: []
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-dark to-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader className="text-center">
          <div className={`w-16 h-16 rounded-full ${config.bgColor} flex items-center justify-center mx-auto mb-4`}>
            <IconComponent className={`w-8 h-8 ${config.color}`} />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            {config.title}
          </CardTitle>
          <p className="text-gray-600 mt-2">
            {config.description}
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <Alert className={config.bgColor}>
            <AlertDescription className="text-gray-700">
              {config.message}
            </AlertDescription>
          </Alert>

          {config.details.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">اطلاعات تکمیلی:</h4>
              <ul className="space-y-2">
                {config.details.map((detail, index) => (
                  <li key={index} className="flex items-start text-sm text-gray-600">
                    <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {approvalStatus === 'rejected' && (
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.location.href = '/consultant-registration'}
                data-testid="button-reapply"
              >
                درخواست مجدد
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </div>
          )}

          <Button 
            onClick={onReturnHome}
            className="w-full"
            data-testid="button-return-home"
          >
            <Home className="w-4 h-4 ml-2" />
            بازگشت به صفحه اصلی
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}