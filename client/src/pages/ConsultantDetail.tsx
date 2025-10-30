import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Clock, Users, CheckCircle, MapPin, Calendar, Phone, Video, MessageSquare, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import Navigation from "@/components/Navigation";

export default function ConsultantDetail() {
  const { id } = useParams<{ id: string }>();
  const [location, setLocation] = useLocation();
  
  // Extract reschedule parameter from URL
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const rescheduleAppointmentId = urlParams.get('reschedule');

  // Fetch consultant details
  const { data: consultant, isLoading, error } = useQuery({
    queryKey: [`/api/doctors/${id}`],
    enabled: !!id,
  }) as any;

  // Fetch pricing settings from admin settings
  const { data: pricing } = useQuery({
    queryKey: ['/api/settings'],
  }) as any;

  // Fetch consultant reviews
  const { data: reviews = [] } = useQuery({
    queryKey: [`/api/consultants/${id}/reviews`],
    enabled: !!id,
  }) as any;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error || !consultant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">مشاور یافت نشد</h2>
          <p className="text-muted-foreground mb-4">متأسفانه اطلاعات این مشاور در دسترس نیست.</p>
          <Button onClick={() => setLocation('/all-doctors')}>
            بازگشت به لیست مشاوران
          </Button>
        </div>
      </div>
    );
  }

  const handleBooking = (type: string) => {
    console.log('HandleBooking called with type:', type, 'and id:', id);
    if (rescheduleAppointmentId) {
      setLocation(`/booking-slots/${id}?reschedule=${rescheduleAppointmentId}&type=${type}`);
    } else {
      setLocation(`/booking/${id}?type=${type}`);
    }
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Navigation />
      
      {/* Back Button */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation('/all-doctors')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            بازگشت به لیست مشاوران
          </Button>
        </div>
      </div>

      {/* Header Section */}
      <div className="bg-card border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-reverse md:space-x-6">
            {/* Profile Image */}
            <div className="relative">
              {consultant.profileImageUrl && consultant.profileImageUrl.startsWith('/objects/') ? (
                <img
                  src={consultant.profileImageUrl}
                  alt={`${consultant.firstName} ${consultant.lastName}`}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/api/placeholder/120/120";
                  }}
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 border-4 border-white shadow-lg flex items-center justify-center">
                  <div className="text-4xl font-bold text-primary">
                    {consultant.firstName?.[0]}{consultant.lastName?.[0]}
                  </div>
                </div>
              )}
              <Badge className="absolute -top-2 -right-2 bg-green-500">PRO</Badge>
            </div>

            {/* Basic Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {consultant.firstName} {consultant.lastName}
              </h1>
              <p className="text-lg text-gray-600 mb-3">
                {consultant.field || consultant.specialty || 'روانشناس و مشاور'}
              </p>
              
              {rescheduleAppointmentId && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
                  <p className="text-amber-800 text-sm font-medium">
                    🔄 در حال تغییر زمان نوبت - مشاور جدید انتخاب شد
                  </p>
                </div>
              )}
              
              {/* Stats Row */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current ml-1" />
                  <span className="font-semibold">{consultant.rating || '4.8'}</span>
                  <span className="mr-1">({consultant.totalReviews || reviews.length || '25'} نظر)</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-blue-500 ml-1" />
                  <span>{consultant.totalSessions || '123'} جلسه</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 text-green-500 ml-1" />
                  <span>زمان پاسخ: {consultant.responseTime || '2.4 ساعت'}</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-purple-500 ml-1" />
                  <span>نرخ موفقیت: {consultant.successRate || '94%'}</span>
                </div>
              </div>
            </div>


          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="bio" className="space-y-6" dir="rtl">
          {/* Tab Navigation */}
          <TabsList className="grid w-full grid-cols-3 text-right">
            <TabsTrigger value="pricing" className="text-right">انواع مشاوره و قیمت</TabsTrigger>
            <TabsTrigger value="reviews" className="text-right">نظرات و امتیازات</TabsTrigger>
            <TabsTrigger value="bio" className="text-right">بیوگرافی و تخصص</TabsTrigger>
          </TabsList>

          {/* Biography and Specialties Tab */}
          <TabsContent value="bio" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 ml-2" />
                  درباره مشاور
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">بیوگرافی</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {consultant.bio || consultant.biography || 
                    `${consultant.firstName} ${consultant.lastName} متخصص ${consultant.field || 'روانشناسی'} با ${consultant.yearsOfExperience || '5'} سال سابقه کار در زمینه مشاوره و درمان روانشناختی است. ایشان با استفاده از روش‌های نوین درمانی و تجربه گسترده خود، به ارائه خدمات مشاوره‌ای با کیفیت می‌پردازد.`}
                  </p>
                </div>

                {consultant.university && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">تحصیلات</h3>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 text-gray-500 ml-2" />
                      <span>{consultant.degree || consultant.lastDegree} - {consultant.university}</span>
                    </div>
                  </div>
                )}

                {consultant.yearsOfExperience && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">سابقه کار</h3>
                    <p className="text-gray-700">{consultant.yearsOfExperience} سال سابقه فعالیت حرفه‌ای</p>
                  </div>
                )}

                {/* Specialties */}
                {Array.isArray(consultant.specialties) && consultant.specialties.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">تخصص‌ها</h3>
                    <div className="flex flex-wrap gap-2">
                      {consultant.specialties.map((specialty: string, index: number) => (
                        <Badge key={index} variant="secondary">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 ml-2" />
                  نظرات مراجعین
                </CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length === 0 ? (
                  <div className="text-center py-8">
                    <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">هنوز نظری ثبت نشده</h3>
                    <p className="text-gray-500">اولین نفری باشید که نظر خود را درباره این مشاور ثبت می‌کند.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review: any) => (
                      <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating
                                      ? 'text-yellow-500 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600 mr-2">{review.clientName}</span>
                          </div>
                          <span className="text-xs text-gray-500">{review.date}</span>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pricing Tab */}
          <TabsContent value="pricing" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              {/* Video Consultation */}
              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Video className="w-5 h-5 ml-2 text-blue-500" />
                    مشاوره ویدیویی
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">
                      {pricing?.videoPricing ? `${pricing.videoPricing.toLocaleString('fa-IR')}` : '500,000'}
                    </div>
                    <div className="text-sm text-gray-500">ریال / جلسه</div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      تصویری و صوتی
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      ضبط جلسه
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      پیگیری پس از جلسه
                    </li>
                  </ul>
                  <Button 
                    className="w-full" 
                    onClick={() => handleBooking('video')}
                  >
                    انتخاب این نوع مشاوره
                  </Button>
                </CardContent>
              </Card>

              {/* Audio Consultation */}
              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Phone className="w-5 h-5 ml-2 text-green-500" />
                    مشاوره صوتی
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {pricing?.audioPricing ? `${pricing.audioPricing.toLocaleString('fa-IR')}` : '400,000'}
                    </div>
                    <div className="text-sm text-gray-500">ریال / جلسه</div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      فقط صوتی
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      ضبط جلسه
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      مصرف پهنای باند کمتر
                    </li>
                  </ul>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleBooking('audio')}
                  >
                    انتخاب این نوع مشاوره
                  </Button>
                </CardContent>
              </Card>

              {/* Text Consultation */}
              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MessageSquare className="w-5 h-5 ml-2 text-purple-500" />
                    مشاوره متنی
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {pricing?.textPricing ? `${pricing.textPricing.toLocaleString('fa-IR')}` : '300,000'}
                    </div>
                    <div className="text-sm text-gray-500">ریال / جلسه</div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      پیام‌رسانی متنی
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      ارسال فایل و تصویر
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                      دسترسی ۲۴ ساعته
                    </li>
                  </ul>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleBooking('text')}
                  >
                    انتخاب این نوع مشاوره
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}