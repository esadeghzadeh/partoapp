import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";
import { 
  Video, 
  Calendar, 
  Clock, 
  User, 
  Pill,
  ArrowRight,
  Activity,
  Heart,
  Brain
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();

  const { data: consultations, isLoading } = useQuery({
    queryKey: ['/api/consultations'],
    enabled: !!user
  });

  const { data: orders } = useQuery({
    queryKey: ['/api/orders'],
    enabled: !!user
  });

  const { data: topDoctors } = useQuery({
    queryKey: ['/api/doctors'],
    enabled: !!user
  });

  const upcomingConsultations = Array.isArray(consultations) ? consultations.filter((c: any) => 
    c.status === 'scheduled' && new Date(c.scheduledAt) > new Date()
  ).slice(0, 3) : [];

  const recentOrders = Array.isArray(orders) ? orders.slice(0, 3) : [];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-welcome">
            خوش آمدید، {user?.firstName || 'کاربر عزیز'}
          </h1>
          <p className="text-muted-foreground">
            پنل کاربری شما برای دسترسی به تمام خدمات بهداشتی و درمانی
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link href="/specialties">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-online-consultation">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Video className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-bold text-lg text-foreground mb-2">مشاوره آنلاین</h3>
                <p className="text-muted-foreground">شروع مشاوره با متخصص روانشناسی</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/appointments">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-appointments">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="font-bold text-lg text-foreground mb-2">قرارهای ملاقات</h3>
                <p className="text-muted-foreground">مدیریت و مشاهده نوبت‌های شما</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/medical-records">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-medical-records">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-accent" />
                </div>
                <h3 className="font-bold text-lg text-foreground mb-2">پرونده پزشکی</h3>
                <p className="text-muted-foreground">مدیریت اطلاعات سلامت شما</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/progress">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-progress">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-bold text-lg text-foreground mb-2">پیشرفت سلامت</h3>
                <p className="text-muted-foreground">دنبال کردن مسیر بهبود و کسب جوایز</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upcoming Consultations */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  مشاوره‌های آتی
                </CardTitle>
                <Link href="/consultation">
                  <Button variant="ghost" size="sm" data-testid="button-view-all-consultations">
                    مشاهده همه
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-20 bg-gray-200 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : upcomingConsultations.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingConsultations.map((consultation: any) => (
                      <div 
                        key={consultation.id} 
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                        data-testid={`consultation-${consultation.id}`}
                      >
                        <div className="flex items-center space-x-4 rtl:space-x-reverse">
                          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            {consultation.type === 'video' ? <Video className="w-6 h-6 text-primary" /> : 
                             consultation.type === 'audio' ? <Heart className="w-6 h-6 text-primary" /> :
                             <Brain className="w-6 h-6 text-primary" />}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">
                              دکتر {consultation.doctor?.user?.firstName} {consultation.doctor?.user?.lastName}
                            </h4>
                            <p className="text-sm text-gray-600">{consultation.doctor?.specialty}</p>
                          </div>
                        </div>
                        <div className="text-left rtl:text-right">
                          <p className="font-medium text-gray-900">
                            {new Date(consultation.scheduledAt).toLocaleDateString('fa-IR')}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(consultation.scheduledAt).toLocaleTimeString('fa-IR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">مشاوره‌ای رزرو نشده است</p>
                    <Link href="/doctors">
                      <Button className="mt-4" data-testid="button-book-consultation">
                        رزرو مشاوره
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders & Health Stats */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  خلاصه پروفایل
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">نام کامل</p>
                      <p className="text-sm text-gray-600">
                        {user?.firstName} {user?.lastName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">ایمیل</p>
                      <p className="text-sm text-gray-600">
                        {user?.email || 'تنظیم نشده'}
                      </p>
                    </div>
                  </div>
                </div>
                <Link href="/profile">
                  <Button variant="outline" className="w-full mt-4">
                    ویرایش پروفایل
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Health Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  خلاصه سلامت
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">مشاوره‌های انجام شده</span>
                    <span className="font-semibold text-primary" data-testid="text-total-consultations">
                      {Array.isArray(consultations) ? consultations.filter((c: any) => c.status === 'completed').length : 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">جلسات آتی</span>
                    <span className="font-semibold text-secondary" data-testid="text-upcoming-consultations">
                      {upcomingConsultations.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">وضعیت پرونده</span>
                    <Badge variant="outline">
                      {(user as any)?.medicalHistory ? 'کامل' : 'نیاز به تکمیل'}
                    </Badge>
                  </div>
                </div>
                <Link href="/medical-records">
                  <Button variant="outline" className="w-full mt-4" data-testid="button-complete-profile">
                    تکمیل پرونده پزشکی
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Top Consultants Section */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">مشاوران برتر پرتو</h2>
            <Link href="/doctors">
              <Button variant="outline" data-testid="button-view-all-doctors">
                مشاهده همه مشاوران
                <ArrowRight className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.isArray(topDoctors) && topDoctors.length > 0 ? (
              topDoctors.slice(0, 3).map((doctor: any) => (
                <Card key={doctor.id} className="hover:shadow-lg transition-shadow" data-testid={`doctor-card-${doctor.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 rtl:space-x-reverse mb-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden">
                        {doctor.profileImageUrl ? (
                          <img 
                            src={doctor.profileImageUrl}
                            alt={`${doctor.firstName} ${doctor.lastName}`}
                            className="w-16 h-16 object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = '<div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center"><svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg></div>';
                              }
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="w-8 h-8 text-primary" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">
                          دکتر {doctor.user?.firstName || doctor.firstName} {doctor.user?.lastName || doctor.lastName}
                        </h3>
                        <p className="text-gray-600">{doctor.specialties?.[0] || doctor.specialty}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">سابقه کار:</span>
                        <span className="font-medium">{doctor.yearsOfExperience} سال</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">امتیاز:</span>
                        <span className="font-medium">⭐ {doctor.rating}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">تعرفه:</span>
                        <span className="font-medium">{Number(doctor.consultationFee).toLocaleString()} تومان</span>
                      </div>
                    </div>
                    
                    <Link href={`/consultant/${doctor.id}`}>
                      <Button className="w-full" data-testid={`button-request-consultation-${doctor.id}`}>
                        درخواست مشاوره
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">مشاوری در دسترس نیست</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
