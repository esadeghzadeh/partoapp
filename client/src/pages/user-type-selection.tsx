import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  UserCheck, 
  Video, 
  Calendar,
  FileText,
  Brain,
  ArrowLeft,
  ArrowRight,
  Home
} from "lucide-react";

export default function UserTypeSelection({ onSelectType }: { onSelectType?: (type: 'client' | 'consultant') => void } = {}) {
  const [, setLocation] = useLocation();
  const [selectedType, setSelectedType] = useState<string>("");

  const handleContinue = () => {
    if (selectedType === "client") {
      // Store user type and redirect to mobile verification
      localStorage.setItem('userType', 'client');
      if (onSelectType) {
        onSelectType('client');
      } else {
        setLocation("/mobile-verification");
      }
    } else if (selectedType === "consultant") {
      // Store user type and redirect to mobile verification  
      localStorage.setItem('userType', 'consultant');
      if (onSelectType) {
        onSelectType('consultant');
      } else {
        setLocation("/mobile-verification");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Back to Home Button */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="flex items-center text-gray-600 hover:text-gray-900"
            data-testid="button-back-home"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            <Home className="w-4 h-4 ml-1" />
            بازگشت به صفحه اصلی
          </Button>
        </div>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            خوش آمدید به پرتو
          </h1>
          <p className="text-gray-600 text-lg">
            لطفاً نوع کاربری خود را انتخاب کنید
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Client Card */}
          <Card 
            className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
              selectedType === "client" 
                ? "ring-2 ring-primary border-primary bg-primary/5" 
                : "hover:border-primary/30"
            }`}
            onClick={() => setSelectedType("client")}
            data-testid="card-client-type"
          >
            <CardHeader className="text-center pb-4">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${
                selectedType === "client" 
                  ? "bg-primary text-white" 
                  : "bg-blue-100 text-blue-600"
              }`}>
                <User className="w-10 h-10" />
              </div>
              <CardTitle className="text-2xl text-gray-900">مراجعه کننده</CardTitle>
              <p className="text-gray-600">برای دریافت مشاوره و خدمات درمانی</p>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">دسترسی به مشاوره آنلاین</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">رزرو جلسات مشاوره</span>
                </div>
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">مدیریت پرونده پزشکی</span>
                </div>
                <div className="flex items-center gap-3">
                  <Brain className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">انتخاب از ۱۴ تخصص مشاوره</span>
                </div>
              </div>
              <Badge variant="secondary" className="w-full justify-center py-2">
                رایگان برای شروع
              </Badge>
            </CardContent>
          </Card>

          {/* Consultant Card */}
          <Card 
            className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
              selectedType === "consultant" 
                ? "ring-2 ring-purple-500 border-purple-500 bg-purple-50" 
                : "hover:border-purple-300"
            }`}
            onClick={() => setSelectedType("consultant")}
            data-testid="card-consultant-type"
          >
            <CardHeader className="text-center pb-4">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${
                selectedType === "consultant" 
                  ? "bg-purple-600 text-white" 
                  : "bg-purple-100 text-purple-600"
              }`}>
                <UserCheck className="w-10 h-10" />
              </div>
              <CardTitle className="text-2xl text-gray-900">مشاور</CardTitle>
              <p className="text-gray-600">برای ارائه خدمات مشاوره و درمان</p>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">مدیریت تقویم و جلسات</span>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">مدیریت مراجعان</span>
                </div>
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">ثبت گزارش‌های درمان</span>
                </div>
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">برگزاری جلسات آنلاین</span>
                </div>
              </div>
              <Badge variant="outline" className="w-full justify-center py-2 border-purple-200 text-purple-700">
                نیاز به تأیید مدارک
              </Badge>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button 
            onClick={handleContinue}
            disabled={!selectedType}
            size="lg"
            className="px-8 py-3 text-lg"
            data-testid="button-continue"
          >
            ادامه
            <ArrowLeft className="w-5 h-5 mr-2" />
          </Button>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            با ادامه، شما با 
            <a href="#" className="text-primary hover:underline mx-1">قوانین و مقررات</a>
            و
            <a href="#" className="text-primary hover:underline mx-1">حریم خصوصی</a>
            موافقت می‌کنید
          </p>
        </div>
      </div>
    </div>
  );
}