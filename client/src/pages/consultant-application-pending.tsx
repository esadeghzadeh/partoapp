import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  CheckCircle, 
  XCircle,
  FileText,
  Phone,
  Mail,
  ArrowLeft
} from "lucide-react";

export default function ConsultantApplicationPending() {
  const [, setLocation] = useLocation();
  const [applicationData, setApplicationData] = useState<any>(null);
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    const data = localStorage.getItem('consultantApplicationData');
    const currentStatus = localStorage.getItem('consultantApplicationStatus') || 'pending';
    
    if (data) {
      setApplicationData(JSON.parse(data));
    }
    setStatus(currentStatus);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5" />;
      case 'rejected': return <XCircle className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'تأیید شده';
      case 'rejected': return 'رد شده';
      default: return 'در انتظار بررسی';
    }
  };

  const handleGoToDashboard = () => {
    if (status === 'approved') {
      setLocation('/consultant-dashboard');
    } else {
      setLocation('/');
    }
  };

  if (!applicationData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600">اطلاعات درخواست یافت نشد</p>
            <Button 
              onClick={() => setLocation('/')} 
              className="mt-4"
              data-testid="button-go-home"
            >
              بازگشت به صفحه اصلی
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">وضعیت درخواست مشاور</h1>
          <p className="text-gray-600">وضعیت درخواست عضویت در تیم مشاوران پرتو</p>
        </div>

        {/* Status Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-center">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${getStatusColor(status)}`}>
                {getStatusIcon(status)}
                {getStatusText(status)}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            {status === 'pending' && (
              <div className="space-y-4">
                <p className="text-gray-600">
                  درخواست شما با موفقیت ارسال شد و در حال بررسی توسط تیم پرتو است.
                </p>
                <p className="text-sm text-gray-500">
                  زمان بررسی معمولاً ۲-۳ روز کاری است. پس از بررسی، از طریق ایمیل یا پیامک با شما تماس گرفته خواهد شد.
                </p>
              </div>
            )}
            
            {status === 'approved' && (
              <div className="space-y-4">
                <p className="text-green-600 font-medium">
                  تبریک! درخواست شما تأیید شد.
                </p>
                <p className="text-gray-600">
                  حالا می‌توانید وارد پنل مشاور خود شوید و شروع به ارائه خدمات کنید.
                </p>
                <Button 
                  onClick={handleGoToDashboard}
                  className="bg-green-600 hover:bg-green-700"
                  data-testid="button-go-to-dashboard"
                >
                  ورود به پنل مشاور
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </div>
            )}
            
            {status === 'rejected' && (
              <div className="space-y-4">
                <p className="text-red-600 font-medium">
                  متأسفانه درخواست شما تأیید نشد.
                </p>
                <p className="text-gray-600">
                  برای اطلاع از دلایل رد درخواست، لطفاً با پشتیبانی تماس بگیرید.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button variant="outline" data-testid="button-contact-support">
                    <Phone className="w-4 h-4 mr-2" />
                    تماس با پشتیبانی
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setLocation('/consultant-registration')}
                    data-testid="button-reapply"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    درخواست مجدد
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Application Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              جزئیات درخواست
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">نام و نام خانوادگی</p>
                <p className="font-medium">{applicationData.firstName} {applicationData.lastName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">شماره موبایل</p>
                <p className="font-medium">{applicationData.phoneNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">ایمیل</p>
                <p className="font-medium">{applicationData.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">مدرک تحصیلی</p>
                <p className="font-medium">{applicationData.degree}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">دانشگاه</p>
                <p className="font-medium">{applicationData.university}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">سابقه کاری</p>
                <p className="font-medium">{applicationData.workExperience} سال</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-500">تخصص‌ها</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {applicationData.specialties?.map((specialty: string) => (
                    <Badge key={specialty} variant="secondary">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">تاریخ ارسال</p>
                <p className="font-medium">
                  {new Date(applicationData.submissionDate).toLocaleDateString('fa-IR')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">شماره درخواست</p>
                <p className="font-medium">#{applicationData.submissionDate.slice(-8)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>اطلاعات تماس</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">تلفن پشتیبانی</p>
                  <p className="font-medium">021-1234567</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">ایمیل پشتیبانی</p>
                  <p className="font-medium">support@parto.com</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <Button 
            variant="outline" 
            onClick={() => setLocation('/')}
            data-testid="button-back-home"
          >
            بازگشت به صفحه اصلی
            <ArrowLeft className="w-4 h-4 mr-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}