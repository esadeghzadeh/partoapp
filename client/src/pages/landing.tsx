import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MobileLogin from "@/components/auth/MobileLogin";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { 
  Video, 
  Phone, 
  MessageCircle, 
  Brain, 
  Heart, 
  FileText,
  Star,
  Users,
  Clock,
  CheckCircle,
  Play,
  Shield,
  BookOpen,
  Tablets,
  Stethoscope,
  Baby,
  UserCheck,
  PersonStanding,
  Zap,
  Target,
  ArrowLeft,
  User
} from "lucide-react";

interface LandingProps {
  onStartAuth?: () => void;
}

export default function Landing({ onStartAuth }: LandingProps) {
  const [showMobileLogin, setShowMobileLogin] = useState(false);
  const [loginUserType, setLoginUserType] = useState<'client' | 'consultant'>('client');
  const { user, isAuthenticated } = useAuth();
  
  // Check for auth parameter in URL to trigger login flow
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auth') === 'true') {
      setShowMobileLogin(true);
      // Clean up URL
      const url = new URL(window.location.href);
      url.searchParams.delete('auth');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);
  
  // Fetch top-rated doctors for homepage display
  const { data: topDoctors = [] } = useQuery<any[]>({
    queryKey: ['/api/doctors?limit=4&orderBy=rating'],
    enabled: true
  });
  
  const handleLogin = (userType: 'client' | 'consultant' = 'client') => {
    setLoginUserType(userType);
    setShowMobileLogin(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-dark to-secondary">
      {/* Navigation */}
      <nav className="relative z-50 bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <img
                src="/logo-parto-app_1755625070823.png"
                alt="پرتو"
                className="w-12 h-12"
                data-testid="logo-parto"
              />
              <span className="font-bold text-xl text-white">پرتو</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
              <a href="#services" className="text-white/90 hover:text-white transition-colors font-medium">
                خدمات
              </a>
              <a href="#therapists" className="text-white/90 hover:text-white transition-colors font-medium">
                مشاوران
              </a>
              <a href="#resources" className="text-white/90 hover:text-white transition-colors font-medium">
                منابع آموزشی
              </a>
              <a href="#contact" className="text-white/90 hover:text-white transition-colors font-medium">
                تماس
              </a>
            </div>
            
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              {isAuthenticated && user ? (
                <Link href="/user-panel">
                  <Button
                    className="bg-white text-primary hover:bg-white/90"
                    data-testid="button-user-panel"
                  >
                    <User className="w-4 h-4 ml-2" />
                    پنل کاربری
                  </Button>
                </Link>
              ) : (
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Button
                    variant="ghost"
                    onClick={() => handleLogin('client')}
                    className="text-white hover:bg-white/20 text-sm"
                    data-testid="button-login-client"
                  >
                    ورود مراجعه‌کننده
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleLogin('consultant')}
                    className="text-white hover:bg-white/20 text-sm"
                    data-testid="button-login-consultant"
                  >
ورود مشاور
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-right">
              <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                مشاوره روانشناسی<br />
                آنلاین با پرتو
              </h1>
              <p className="text-xl text-white/90 mb-8 leading-relaxed">
                دسترسی ۲۴ ساعته به متخصصان روانشناسی. 
                مشاوره آنلاین امن و حرفه‌ای برای سلامت روحی شما.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
                {isAuthenticated && user ? (
                  <>
                    <Link href="/specialties">
                      <Button
                        size="lg"
                        className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4"
                        data-testid="button-start-consultation"
                      >
                        <Video className="w-5 h-5 ml-2" />
                        شروع مشاوره آنلاین
                      </Button>
                    </Link>
                    <Link href="/all-doctors">
                      <Button
                        variant="outline"
                        size="lg"
                        className="border-white text-white hover:bg-blue-600 hover:border-blue-600 text-lg px-8 py-4 bg-red-600 border-red-600"
                        data-testid="button-find-doctor"
                      >
                        <Users className="w-5 h-5 ml-2" />
                        جستجوی مشاور
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Button
                      size="lg"
                      onClick={() => window.location.href = '/specialties'}
                      className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4"
                      data-testid="button-start-consultation"
                    >
                      <Video className="w-5 h-5 ml-2" />
                      شروع مشاوره آنلاین
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => window.location.href = '/all-doctors'}
                      className="border-white text-white hover:bg-blue-600 hover:border-blue-600 text-lg px-8 py-4 bg-red-600 border-red-600"
                      data-testid="button-find-doctor"
                    >
                      <Users className="w-5 h-5 ml-2" />
                      جستجوی مشاور
                    </Button>
                  </>
                )}
              </div>
              
              {/* Stats */}
              <div className="flex justify-center lg:justify-start space-x-8 rtl:space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white" data-testid="stat-doctors">+۲۰۰</div>
                  <div className="text-sm text-white/70">روانشناس متخصص</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white" data-testid="stat-availability">۲۴/۷</div>
                  <div className="text-sm text-white/70">دسترسی</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white" data-testid="stat-consultations">+۱۰۰K</div>
                  <div className="text-sm text-white/70">مشاوره انجام شده</div>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-8 shadow-2xl">
                <img
                  src="/pic02.png"
                  alt="Online medical consultation"
                  className="w-full rounded-xl shadow-lg"
                  data-testid="img-hero"
                />
                
                <div className="absolute -bottom-6 -right-6 bg-white rounded-xl p-4 shadow-xl">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">مشاوره آنلاین</div>
                      <div className="text-sm text-gray-600">در حال انجام</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                مشاوره با روانشناسان
              </h2>
              <p className="text-gray-600">تخصص مورد نظر خود را انتخاب کنید تا با بهترین مشاوران آن حوزه ارتباط برقرار کنید</p>
            </div>
            <Button variant="ghost" className="text-primary" onClick={() => window.location.href = '/specialties'} data-testid="button-view-all-specialties">
              همه تخصص ها
              <ArrowLeft className="w-4 h-4 mr-2" />
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            <div className="flex flex-col items-center group cursor-pointer" data-testid="specialty-clinical-psychology" onClick={() => window.location.href = '/doctors?specialty=clinical_psychology'}>
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                <Brain className="w-8 h-8 text-blue-600" />
              </div>
              <span className="text-sm text-gray-700 text-center">روانشناسی بالینی</span>
            </div>
            
            <div className="flex flex-col items-center group cursor-pointer" data-testid="specialty-cognitive-behavioral" onClick={() => window.location.href = '/doctors?specialty=cognitive_behavioral_therapy'}>
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-green-200 transition-colors">
                <Target className="w-8 h-8 text-green-600" />
              </div>
              <span className="text-sm text-gray-700 text-center">درمان شناختی رفتاری</span>
            </div>
            
            <div className="flex flex-col items-center group cursor-pointer" data-testid="specialty-family-therapy" onClick={() => window.location.href = '/doctors?specialty=family_therapy'}>
              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-orange-200 transition-colors">
                <Users className="w-8 h-8 text-orange-600" />
              </div>
              <span className="text-sm text-gray-700 text-center">درمان خانوادگی</span>
            </div>
            
            <div className="flex flex-col items-center group cursor-pointer" data-testid="specialty-child-psychology" onClick={() => window.location.href = '/doctors?specialty=child_psychology'}>
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-purple-200 transition-colors">
                <Baby className="w-8 h-8 text-purple-600" />
              </div>
              <span className="text-sm text-gray-700 text-center">روانشناسی کودک</span>
            </div>
            
            <div className="flex flex-col items-center group cursor-pointer" data-testid="specialty-couples-therapy" onClick={() => window.location.href = '/doctors?specialty=couples_therapy'}>
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-red-200 transition-colors">
                <Heart className="w-8 h-8 text-red-600" />
              </div>
              <span className="text-sm text-gray-700 text-center">درمان زوجین</span>
            </div>
            
            <div className="flex flex-col items-center group cursor-pointer" data-testid="specialty-anxiety-disorders" onClick={() => window.location.href = '/doctors?specialty=anxiety_disorders'}>
              <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-yellow-200 transition-colors">
                <Zap className="w-8 h-8 text-yellow-600" />
              </div>
              <span className="text-sm text-gray-700 text-center">اختلالات اضطرابی</span>
            </div>
          </div>
        </div>
      </section>

      {/* Top Psychologists Section */}
      <section className="py-16 bg-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                روانشناسان برتر پرتو
              </h2>
            </div>
            <Button variant="ghost" className="text-primary" onClick={() => window.location.href = '/all-doctors'} data-testid="button-view-all-doctors">
              نمایش همه
              <ArrowLeft className="w-4 h-4 mr-2" />
            </Button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {topDoctors.length > 0 ? (
              topDoctors.map((doctor: any, index: number) => (
                <Card key={doctor.id} className="hover:shadow-lg transition-shadow" data-testid={`doctor-card-${index + 1}`}>
                  <CardContent className="p-4 text-center">
                    <div className="relative mb-3">
                      {/* Show uploaded profile image or placeholder */}
                      {doctor.profileImageUrl ? (
                        <img
                          src={doctor.profileImageUrl}
                          alt={`${doctor.firstName} ${doctor.lastName}`}
                          className="w-16 h-16 rounded-full mx-auto object-cover border-2 border-gray-200"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full mx-auto bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                          <User className="w-8 h-8 text-white" />
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1 text-sm">
                      {doctor.user?.firstName || doctor.firstName} {doctor.user?.lastName || doctor.lastName}
                    </h3>
                    <p className="text-xs text-gray-600 mb-1">
                      {doctor.lastDegree || doctor.degree || doctor.education || 'کارشناسی ارشد'} - {doctor.field || 'روانشناسی'}
                    </p>
                    <div className="flex items-center justify-center mb-3">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-xs text-gray-600 mr-1">{doctor.rating || '4.8'}</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs" 
                      data-testid={`button-start-consultation-${index + 1}`}
                      onClick={() => window.location.href = `/consultant/${doctor.id}`}
                    >
                      درخواست مشاوره
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              // Fallback when no approved consultants exist yet
              <Card className="hover:shadow-lg transition-shadow" data-testid="doctor-card-1">
                <CardContent className="p-6 text-center">
                  <div className="relative mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200"
                      alt="مشاوران متخصص"
                      className="w-20 h-20 rounded-full mx-auto object-cover"
                    />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">مشاوران متخصص</h3>
                  <p className="text-sm text-gray-600 mb-2">در حال تایید درخواست‌ها</p>
                  <div className="flex items-center justify-center mb-3">
                    <Star className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-500 mr-1">-</span>
                  </div>
                  <Button size="sm" variant="outline" className="w-full" disabled>
                    به زودی...
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
              چرا مشاوره با پرتو؟
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center" data-testid="feature-privacy">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">حفظ حریم شخصی</h3>
              <p className="text-sm text-gray-600">حذف تمامی اطلاعات</p>
            </div>
            
            <div className="text-center" data-testid="feature-waiting">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">بدون صف و انتظار</h3>
              <p className="text-sm text-gray-600">بدون ترافیک و آلودگی</p>
            </div>
            
            <div className="text-center" data-testid="feature-appointment">
              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">ثبت نسخه</h3>
              <p className="text-sm text-gray-600">آنلاین با کد رهگیری پا تصویر</p>
            </div>
            
            <div className="text-center" data-testid="feature-availability">
              <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">۲۴ ساعته</h3>
              <p className="text-sm text-gray-600">در هر زمان و مکان</p>
            </div>
          </div>
        </div>
      </section>

      {/* Health Magazine Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                مجله سلامت
              </h2>
            </div>
            <Button variant="ghost" className="text-primary" onClick={() => window.location.href = '/health-magazine'} data-testid="button-view-more-articles">
              بیشتر
              <ArrowLeft className="w-4 h-4 mr-2" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-lg transition-shadow" data-testid="article-card-1">
              <div className="h-48 bg-gradient-to-br from-yellow-400 to-orange-500 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
                  alt="معجزه پناسه"
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute bottom-4 right-4 bg-white rounded-lg px-3 py-1">
                  <span className="text-xs text-gray-600">نیم‌ساعت‌ها</span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">معجزه پناسه</h3>
                <p className="text-sm text-gray-600 mb-3">بعد از ترک سپ</p>
                <Button size="sm" variant="ghost" className="text-primary p-0" onClick={() => window.location.href = '/article/1'} data-testid="button-read-article-1">
                  مطالعه
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow" data-testid="article-card-2">
              <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
                  alt="کاربرد عملکرد اسنپ‌دکتر در سال"
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute bottom-4 right-4 bg-white rounded-lg px-3 py-1">
                  <span className="text-xs text-gray-600">نخبار</span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">کاربرد عملکرد اسنپ‌دکتر در سال</h3>
                <p className="text-sm text-gray-600 mb-3">۱۴۰۳ منتشر شد</p>
                <Button size="sm" variant="ghost" className="text-primary p-0" onClick={() => window.location.href = '/article/2'} data-testid="button-read-article-2">
                  مطالعه
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow" data-testid="article-card-3">
              <div className="h-48 bg-gradient-to-br from-green-400 to-blue-500 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
                  alt="آیا کاهش وزن باک‌ئاین خطرناک است؟"
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute bottom-4 right-4 bg-white rounded-lg px-3 py-1">
                  <span className="text-xs text-gray-600">پزشکی</span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">آیا کاهش وزن باک‌ئاین خطرناک است؟</h3>
                <p className="text-sm text-gray-600 mb-3">نشانه‌های کمبود ویتامین D و</p>
                <Button size="sm" variant="ghost" className="text-primary p-0" onClick={() => window.location.href = '/article/3'} data-testid="button-read-article-3">
                  مطالعه
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow" data-testid="article-card-4">
              <div className="h-48 bg-gradient-to-br from-orange-400 to-pink-500 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
                  alt="خواب‌ها و ویتامین‌های مفید بعد"
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute bottom-4 right-4 bg-white rounded-lg px-3 py-1">
                  <span className="text-xs text-gray-600">نیم‌ساعت‌ها</span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">خواب‌ها و ویتامین‌های مفید بعد</h3>
                <p className="text-sm text-gray-600 mb-3">از ترک سیگار</p>
                <Button size="sm" variant="ghost" className="text-primary p-0" onClick={() => window.location.href = '/article/4'} data-testid="button-read-article-4">
                  مطالعه
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Discount Banner */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="bg-white text-red-500 px-3 py-1 rounded-lg font-bold text-sm">
                  FirstDr کد
                </div>
                <div className="mr-4">
                  <h3 className="text-xl font-bold">۶۰٪ تخفیف</h3>
                  <p className="text-sm opacity-90">برای اولین مشاوره پزشکی و روانشناسی</p>
                </div>
              </div>
              <div className="text-6xl opacity-20">🎁</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              خدمات پلتفرم پرتو
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              مجموعه کاملی از خدمات روانشناسی برای بهبود سلامت روحی و رشد شخصی شما
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <Video className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">مشاوره ویدیویی</h3>
                <p className="text-gray-600 mb-6">ارتباط ویدیویی مستقیم با روانشناسان متخصص</p>
                <Button 
                  variant="ghost" 
                  className="text-primary p-0 hover:bg-transparent"
                  data-testid="button-video-consultation"
                >
                  شروع مشاوره ←
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-secondary/10 rounded-xl flex items-center justify-center mb-6">
                  <Phone className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">مشاوره تلفنی</h3>
                <p className="text-gray-600 mb-6">تماس تلفنی ۲۴ ساعته با روانشناسان مجرب</p>
                <Button 
                  variant="ghost" 
                  className="text-primary p-0 hover:bg-transparent"
                  data-testid="button-phone-consultation"
                >
                  تماس بگیرید ←
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-accent/10 rounded-xl flex items-center justify-center mb-6">
                  <MessageCircle className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">مشاوره متنی</h3>
                <p className="text-gray-600 mb-6">پیام‌رسانی امن و محرمانه برای مشاوره روانشناسی</p>
                <Button 
                  variant="ghost" 
                  className="text-primary p-0 hover:bg-transparent"
                  data-testid="button-text-consultation"
                >
                  پیام بفرستید ←
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <BookOpen className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">منابع آموزشی</h3>
                <p className="text-gray-600 mb-6">مطالعه کتاب‌ها، مقالات و ویدیوهای روانشناسی</p>
                <Button 
                  variant="ghost" 
                  className="text-primary p-0 hover:bg-transparent"
                  data-testid="button-resources"
                >
                  مطالعه منابع ←
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-secondary/10 rounded-xl flex items-center justify-center mb-6">
                  <Shield className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">حریم خصوصی</h3>
                <p className="text-gray-600 mb-6">مشاوره کاملاً محرمانه با حفظ امنیت اطلاعات شما</p>
                <Button 
                  variant="ghost" 
                  className="text-primary p-0 hover:bg-transparent"
                  data-testid="button-privacy"
                >
                  درباره امنیت ←
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-accent/10 rounded-xl flex items-center justify-center mb-6">
                  <FileText className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">پرونده روانشناسی</h3>
                <p className="text-gray-600 mb-6">نگهداری امن اطلاعات و تاریخچه مشاوره‌های شما</p>
                <Button 
                  variant="ghost" 
                  className="text-primary p-0 hover:bg-transparent"
                  data-testid="button-health-record"
                >
                  مشاهده پرونده ←
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              نظرات کاربران
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              تجربه کاربران ما از استفاده از پلتفرم پرتو
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-8">
                <div className="flex text-yellow-500 mb-4">
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  "سرویس فوق‌العاده‌ای است. توانستم در کمترین زمان با دکتر مشاوره کنم و مشکلم حل شد. بسیار راحت و سریع."
                </p>
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <img
                    src="https://images.unsplash.com/photo-1494790108755-2616b612b789?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
                    alt="Customer testimonial"
                    className="w-12 h-12 rounded-full object-cover"
                    data-testid="img-testimonial-1"
                  />
                  <div>
                    <div className="font-semibold text-gray-900" data-testid="text-customer-name-1">فاطمه احمدی</div>
                    <div className="text-sm text-gray-500">کاربر پرتو</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-8">
                <div className="flex text-yellow-500 mb-4">
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  "پزشکان بسیار متخصص و با تجربه هستند. حتی در ساعات شب هم میتوانم مشاوره بگیرم. عالی است."
                </p>
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
                    alt="Customer testimonial"
                    className="w-12 h-12 rounded-full object-cover"
                    data-testid="img-testimonial-2"
                  />
                  <div>
                    <div className="font-semibold text-gray-900" data-testid="text-customer-name-2">محمد رضایی</div>
                    <div className="text-sm text-gray-500">کاربر پرتو</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-8">
                <div className="flex text-yellow-500 mb-4">
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  "داروخانه آنلاین بسیار مفید است. سفارش دارو خیلی آسان شده و تحویل هم سریع است."
                </p>
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <img
                    src="https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
                    alt="Customer testimonial"
                    className="w-12 h-12 rounded-full object-cover"
                    data-testid="img-testimonial-3"
                  />
                  <div>
                    <div className="font-semibold text-gray-900" data-testid="text-customer-name-3">زهرا موسوی</div>
                    <div className="text-sm text-gray-500">کاربر پرتو</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            آماده برای شروع؟
          </h2>
          <p className="text-xl text-white/90 mb-8">
            همین الان ثبت نام کنید و به جامعه بزرگ کاربران پلتفرم مشاوره پرتو بپیوندید
          </p>
          <Button
            size="lg"
            onClick={() => handleLogin('client')}
            className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4"
            data-testid="button-cta-signup"
          >
            ثبت نام رایگان
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
                <img
                  src="/logo-parto-app_1755625070823.png"
                  alt="پرتو"
                  className="w-10 h-10"
                />
                <span className="font-bold text-xl">پرتو</span>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">
                پلتفرم مشاوره پرتو، پیشرو مشاوره روانشناسی آنلاین در ایران. دسترسی ۲۴ ساعته به بیش از ۶۰۰ روانشناس متخصص.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-6">لینک‌های سریع</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">درباره ما</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">خدمات</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">پزشکان</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">تماس با ما</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-6">خدمات</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">مشاوره ویدیویی</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">مشاوره تلفنی</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">داروخانه آنلاین</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">خدمات در منزل</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-6">تماس با ما</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <Phone className="w-5 h-5 text-primary" />
                  <span className="text-gray-300">۰۲۱-۸۸۹۹۴۷۵۵</span>
                </div>
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  <span className="text-gray-300">info@parto-app.ir</span>
                </div>
                <div className="text-gray-300 text-sm mt-3">
                  آدرس: تهران، خیابان ولیعصر(ع)، خیابان فاطمی، نرسیده به میدان جهاد، پلاک 49، ساختمان 37، طبقه اول، واحد 3
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-12 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              © ۱۴۰۳ پلتفرم مشاوره پرتو. تمام حقوق محفوظ است.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating CTA */}
      <div className="fixed bottom-6 left-6 z-50">
        <Button
          size="icon"
          onClick={() => handleLogin('client')}
          className="w-16 h-16 bg-primary hover:bg-primary-dark rounded-full shadow-2xl"
          data-testid="button-floating-cta"
        >
          <Video className="w-6 h-6 text-white" />
        </Button>
      </div>
      
      {/* Mobile Login Modal */}
      {showMobileLogin && (
        <MobileLogin 
          userType={loginUserType}
          onClose={() => setShowMobileLogin(false)} 
        />
      )}
    </div>
  );
}
