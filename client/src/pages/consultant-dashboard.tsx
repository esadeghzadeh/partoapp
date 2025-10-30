import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import ConsultantNavigation from "@/components/ConsultantNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  User, 
  Video, 
  Clock,
  TrendingUp,
  FileText,
  Star,
  MessageCircle,
  Phone,
  DollarSign,
  Users,
  Activity,
  Plus,
  Eye,
  Edit,
  Play,
  Wallet,
  CreditCard,
  History,
  TrendingDown
} from "lucide-react";
import { Link } from "wouter";

export default function ConsultantDashboard() {
  const { user } = useAuth();
  
  const { data: consultations = [], isLoading } = useQuery({
    queryKey: ['/api/consultant/consultations'],
    enabled: !!user
  });

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['/api/appointments'],
    enabled: !!user
  });

  const { data: earnings } = useQuery({
    queryKey: ['/api/consultant/earnings'],
    enabled: !!user
  });

  // Real appointments from database
  const upcomingAppointments = Array.isArray(appointments) ? appointments.filter((apt: any) => 
    apt.status === 'confirmed' && new Date(`${apt.date} ${apt.timeSlot}`) > new Date()
  ).slice(0, 5) : [];

  const todayAppointments = upcomingAppointments.filter((apt: any) => {
    const today = new Date().toISOString().split('T')[0];
    return apt.date === today;
  });

  // Legacy - keeping for compatibility
  const upcomingConsultations = Array.isArray(consultations) ? consultations.filter((c: any) => 
    c.status === 'scheduled' && new Date(c.scheduledAt) > new Date()
  ).slice(0, 5) : [];

  const todayConsultations = upcomingConsultations.filter((c: any) => {
    const today = new Date().toDateString();
    return new Date(c.scheduledAt).toDateString() === today;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Badge className="bg-blue-100 text-blue-800">تایید شده</Badge>;
      case 'pending':
        return <Badge variant="outline">در انتظار تایید</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">تکمیل شده</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">لغو شده</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getConsultationIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-blue-600" />;
      case 'audio':
        return <Phone className="w-5 h-5 text-green-600" />;
      case 'chat':
        return <MessageCircle className="w-5 h-5 text-purple-600" />;
      default:
        return <User className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-consultant-welcome">
            سلام دکتر {(user as any)?.firstName || 'عزیز'}
          </h1>
          <p className="text-gray-600">
            پنل مشاور شما برای مدیریت جلسات و مراجعان
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{todayConsultations.length}</h3>
              <p className="text-sm text-gray-600">جلسات امروز</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{upcomingConsultations.length}</h3>
              <p className="text-sm text-gray-600">جلسات آتی</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {Array.isArray(consultations) ? consultations.filter((c: any) => c.status === 'completed').length : 0}
              </h3>
              <p className="text-sm text-gray-600">جلسات تکمیل شده</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {earnings ? `${(earnings as any).thisMonth?.toLocaleString() || '0'}` : '0'}
              </h3>
              <p className="text-sm text-gray-600">درآمد این ماه (تومان)</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link href="/consultant-calendar">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-schedule">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">مدیریت تقویم</h3>
                <p className="text-gray-600">تنظیم ساعات کاری و مدیریت نوبت‌ها</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/consultant-clients">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-clients">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">مراجعان</h3>
                <p className="text-gray-600">مشاهده و مدیریت مراجعان شما</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/consultant-reports">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-reports">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">گزارش‌ها</h3>
                <p className="text-gray-600">آمار و گزارش‌های درمانی</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Today's Schedule */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  برنامه امروز
                </CardTitle>
                <Link href="/consultant-calendar">
                  <Button variant="ghost" size="sm">
                    مشاهده همه
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {appointmentsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-20 bg-gray-200 rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : todayAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {todayAppointments.map((appointment: any) => (
                      <div 
                        key={appointment.id} 
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
                        data-testid={`today-appointment-${appointment.id}`}
                      >
                        <div className="flex items-center space-x-4 rtl:space-x-reverse">
                          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            {getConsultationIcon(appointment.consultationType)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">
                              {appointment.client?.firstName} {appointment.client?.lastName}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {appointment.timeSlot}
                            </p>
                            <p className="text-xs text-gray-500">
                              {appointment.consultationType === 'video' ? 'ویدیو کال' : 
                               appointment.consultationType === 'audio' ? 'تماس صوتی' : 'پیام متنی'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          {getStatusBadge(appointment.status)}
                          {appointment.canStartCall ? (
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              <Play className="w-4 h-4 ml-1" />
                              شروع جلسه
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" disabled>
                              در انتظار زمان
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">امروز نوبتی ندارید</p>
                    <Link href="/consultant-calendar">
                      <Button className="mt-4">
                        مدیریت تقویم
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Profile & Earnings Summary */}
          <div className="space-y-6">
            {/* Profile Completion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">تکمیل پروفایل</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">اطلاعات شخصی</span>
                    <Badge variant={(user as any)?.firstName && (user as any)?.lastName ? "default" : "outline"}>
                      {(user as any)?.firstName && (user as any)?.lastName ? "تکمیل" : "ناتمام"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">مدارک تحصیلی</span>
                    <Badge variant="outline">
                      در حال بررسی
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">تصویر پروفایل</span>
                    <Badge variant={(user as any)?.profileImageUrl ? "default" : "outline"}>
                      {(user as any)?.profileImageUrl ? "تکمیل" : "ناتمام"}
                    </Badge>
                  </div>
                </div>
                <Link href="/consultant-profile">
                  <Button variant="outline" className="w-full mt-4">
                    تکمیل پروفایل
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Financial Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  خلاصه مالی
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">کل درآمد</span>
                      <span className="font-bold text-green-600">
                        {earnings ? `${((earnings as any).totalEarnings / 10)?.toLocaleString() || '0'} تومان` : '0 تومان'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">تعداد جلسات</span>
                      <span className="font-semibold">
                        {earnings ? `${(earnings as any).totalSessions || '0'}` : '0'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">کمیسیون پرداختی</span>
                      <span className="font-semibold text-red-600">
                        -{earnings ? `${((earnings as any).totalCommissions / 10)?.toLocaleString() || '0'} تومان` : '0 تومان'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Link href="/consultant-earnings" className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">
                      <History className="w-4 h-4 ml-1" />
                      تراکنش‌ها
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" className="px-3">
                    <CreditCard className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}