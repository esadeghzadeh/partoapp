import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navigation from "@/components/Navigation";
import { 
  Video, 
  Calendar, 
  Clock, 
  User, 
  FileText,
  ArrowRight,
  Activity,
  Heart,
  Brain,
  MessageCircle,
  Phone,
  Settings,
  LogOut,
  Wallet,
  CreditCard,
  TrendingUp,
  TrendingDown,
  History
} from "lucide-react";
import { Link } from "wouter";

export default function UserPanel() {
  const { user, isLoading } = useAuth();

  const { data: consultations, isLoading: consultationsLoading } = useQuery({
    queryKey: ['/api/consultations'],
    enabled: !!user
  });

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['/api/appointments'],
    enabled: !!user,
    retry: 3
  });

  const { data: walletBalance = { balance: 0 }, isLoading: balanceLoading } = useQuery({
    queryKey: ['/api/wallet/balance'],
    enabled: !!user,
    retry: 3
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery({
    queryKey: ['/api/wallet/transactions'],
    enabled: !!user,
    retry: 3
  });

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.log('Logout API call failed, proceeding with local cleanup');
    }
    
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = "/";
  };

  const upcomingConsultations = Array.isArray(consultations) ? consultations.filter((c: any) => 
    c.status === 'scheduled' && new Date(c.scheduledAt) > new Date()
  ).slice(0, 3) : [];

  const upcomingAppointments = Array.isArray(appointments) ? appointments.filter((a: any) => 
    a.status === 'confirmed' && new Date(`${a.date} ${a.timeSlot}`) > new Date()
  ).slice(0, 3) : [];

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  // Show login prompt if user is not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card className="text-center">
            <CardContent className="p-12">
              <User className="w-16 h-16 text-gray-400 mx-auto mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                ورود به پنل کاربری
              </h1>
              <p className="text-gray-600 mb-8">
                برای دسترسی به پنل کاربری، لطفاً وارد حساب خود شوید
              </p>
              <div className="space-y-3">
                <Link href="/user-type-selection">
                  <Button className="w-full" data-testid="button-login">
                    ورود / ثبت نام
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full">
                    بازگشت به صفحه اصلی
                  </Button>
                </Link>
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
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="text-welcome">
              خوش آمدید، {user?.firstName || 'کاربر عزیز'}
            </h1>
            <p className="text-gray-600 mt-1">
              پنل کاربری شما برای دسترسی به تمام خدمات روانشناسی
            </p>
          </div>
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="text-gray-600 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 ml-2" />
            خروج
          </Button>
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              خلاصه
            </TabsTrigger>
            <TabsTrigger value="appointments" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              نوبت‌ها
            </TabsTrigger>
            <TabsTrigger value="wallet" className="flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              کیف پول
            </TabsTrigger>
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              تراکنش‌ها
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              پروفایل
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link href="/specialties">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-online-consultation">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Video className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">مشاوره آنلاین</h3>
                    <p className="text-gray-600 text-sm">شروع مشاوره با متخصص</p>
                  </CardContent>
                </Card>
              </Link>

              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Wallet className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">موجودی کیف پول</h3>
                  <p className="text-2xl font-bold text-green-600" data-testid="text-wallet-balance">
                    {balanceLoading ? '...' : `${(walletBalance as any)?.balance?.toLocaleString() || 0} تومان`}
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">نوبت‌های آینده</h3>
                  <p className="text-2xl font-bold text-blue-600">
                    {appointmentsLoading ? '...' : upcomingAppointments.length}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  فعالیت‌های اخیر
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingAppointments.length > 0 ? (
                    upcomingAppointments.slice(0, 3).map((appointment: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-sm">نوبت مشاوره</span>
                        </div>
                        <div className="text-sm text-gray-600">
                          {appointment.date} - {appointment.timeSlot}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">فعالیت اخیری وجود ندارد</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  نوبت‌های من
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appointmentsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : (appointments as any[]).length > 0 ? (
                  <div className="space-y-4">
                    {(appointments as any[]).slice(0, 5).map((appointment: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{appointment.consultantName || 'مشاور'}</h4>
                          <p className="text-sm text-gray-600">{appointment.date} - {appointment.timeSlot}</p>
                        </div>
                        <Badge variant={appointment.status === 'confirmed' ? 'default' : 'secondary'}>
                          {appointment.status === 'confirmed' ? 'تأیید شده' : 
                           appointment.status === 'completed' ? 'انجام شده' : 'در انتظار'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">هیچ نوبتی وجود ندارد</p>
                    <Link href="/specialties">
                      <Button>
                        <Calendar className="w-4 h-4 ml-2" />
                        رزرو نوبت جدید
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wallet Tab */}
          <TabsContent value="wallet" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm">موجودی کیف پول</p>
                      <p className="text-3xl font-bold mt-2" data-testid="text-wallet-balance-main">
                        {balanceLoading ? '...' : `${(walletBalance as any)?.balance?.toLocaleString() || 0}`}
                      </p>
                      <p className="text-blue-100 text-sm">تومان</p>
                    </div>
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <Wallet className="w-8 h-8" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <Button className="w-full" variant="outline">
                      <CreditCard className="w-4 h-4 ml-2" />
                      شارژ کیف پول
                    </Button>
                    <Button className="w-full" variant="outline">
                      <TrendingDown className="w-4 h-4 ml-2" />
                      برداشت از کیف پول
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5" />
                  تاریخچه تراکنش‌ها
                </CardTitle>
              </CardHeader>
              <CardContent>
                {transactionsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : (transactions as any[]).length > 0 ? (
                  <div className="space-y-4">
                    {(transactions as any[]).map((transaction: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            parseFloat(transaction.amount) > 0 ? 'bg-green-100' : 'bg-red-100'
                          }`}>
                            {parseFloat(transaction.amount) > 0 ? 
                              <TrendingUp className="w-5 h-5 text-green-600" /> : 
                              <TrendingDown className="w-5 h-5 text-red-600" />
                            }
                          </div>
                          <div>
                            <p className="font-medium">
                              {transaction.type === 'payment' ? 'پرداخت' :
                               transaction.type === 'refund' ? 'بازگشت وجه' :
                               transaction.type === 'charge' ? 'شارژ کیف پول' : 'تراکنش'}
                            </p>
                            <p className="text-sm text-gray-600">{transaction.description}</p>
                          </div>
                        </div>
                        <div className="text-left">
                          <p className={`font-bold ${parseFloat(transaction.amount) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {parseFloat(transaction.amount) > 0 ? '+' : ''}
                            {Math.abs(parseFloat(transaction.amount)).toLocaleString()} تومان
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(transaction.createdAt).toLocaleDateString('fa-IR')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">هیچ تراکنشی وجود ندارد</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  اطلاعات شخصی
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">نام:</label>
                      <p className="font-medium">{user?.firstName || 'نامشخص'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">نام خانوادگی:</label>
                      <p className="font-medium">{user?.lastName || 'نامشخص'}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">شماره تلفن:</label>
                    <p className="font-medium">{user?.phoneNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">ایمیل:</label>
                    <p className="font-medium">{user?.email || 'وارد نشده'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">وضعیت:</label>
                    <Badge variant="secondary">کاربر فعال</Badge>
                  </div>
                  <div className="pt-4">
                    <Link href="/profile">
                      <Button className="w-full">
                        <Settings className="w-4 h-4 ml-2" />
                        ویرایش پروفایل
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}