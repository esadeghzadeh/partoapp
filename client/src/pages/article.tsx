import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Star, Calendar, User } from "lucide-react";
import { useLocation } from "wouter";

export default function Article() {
  const [location] = useLocation();
  const articleId = location.split('/')[2]; // Extract ID from URL

  // Sample article data
  const article = {
    id: articleId,
    title: "خواب‌ها و ویتامین‌های مفید بعد از ترک سیگار",
    subtitle: "نکاتی برای بازیابی سلامت پس از ترک سیگار",
    author: "دکتر سارا احمدی",
    publishDate: "۵ روز پیش",
    readTime: "۱۰ دقیقه مطالعه",
    category: "سلامت",
    tags: ["سیگار", "ویتامین"],
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500",
    content: `
      <p>سیگار کشیدن یکی از زیان‌آورترین عادات است که سلامتی افراد بسیاری را به خطر می‌اندازد. این ماده مخرب شامل نیکوتین و تعداد زیادی مواد سمی است که بر عملکرد کلیه ارگان‌های بدن تأثیر منفی می‌گذارد.</p>
      
      <p>پس از ترک سیگار، بدن شما در مراحل مختلف بازیابی قرار می‌گیرد. در این مرحله، دریافت ویتامین‌های مناسب می‌تواند به تسریع فرآیند بهبودی کمک کند. اما چه ویتامین‌هایی بهترین انتخاب هستند؟</p>
      
      <h3 className="text-lg font-semibold mb-4 mt-6">ویتامین C برای سیستم ایمنی</h3>
      <p>ویتامین C یکی از مهم‌ترین ویتامین‌هایی است که برای تقویت سیستم ایمنی و ترمیم بافت‌های آسیب دیده ضروری است. این ویتامین به عنوان یک آنتی اکسیدان قوی عمل کرده و در مقابله با رادیکال‌های آزاد کمک می‌کند.</p>
      
      <h3 className="text-lg font-semibold mb-4 mt-6">ویتامین E برای حفاظت از ریه‌ها</h3>
      <p>ویتامین E نیز به دلیل خواص آنتی اکسیدانی خود، نقش مهمی در حفاظت از ریه‌ها و بافت‌های تنفسی ایفا می‌کند. این ویتامین می‌تواند در فرآیند بهبودی ریه‌ها پس از ترک سیگار کمک کننده باشد.</p>
      
      <h3 className="text-lg font-semibold mb-4 mt-6">ویتامین D برای سلامت استخوان‌ها</h3>
      <p>سیگار کشیدن بر جذب کلسیم تأثیر منفی می‌گذارد و می‌تواند منجر به ضعف استخوان‌ها شود. ویتامین D در تنظیم جذب کلسیم نقش کلیدی دارد و مصرف آن پس از ترک سیگار توصیه می‌شود.</p>
      
      <h3 className="text-lg font-semibold mb-4 mt-6">خواب مناسب برای بازیابی</h3>
      <p>خواب کافی و با کیفیت یکی از مهم‌ترین عوامل بازیابی پس از ترک سیگار محسوب می‌شود. در طول خواب، بدن فرصت ترمیم و بازسازی سلول‌ها را پیدا می‌کند.</p>
      
      <p>برای بهبود کیفیت خواب پس از ترک سیگار، توصیه می‌شود:</p>
      <ul>
        <li>برنامه منظم خواب داشته باشید</li>
        <li>از مصرف کافئین قبل از خواب اجتناب کنید</li>
        <li>اتاق خواب خود را تاریک و خنک نگه دارید</li>
        <li>قبل از خواب فعالیت‌های آرام‌بخش انجام دهید</li>
      </ul>
      
      <p>در نهایت، ترک سیگار فرآیندی است که زمان‌بر بوده و نیاز به صبر و پشتکار دارد. اما با رعایت نکات تغذیه‌ای و درنظر گیری ویتامین‌های مناسب، می‌توانید این فرآیند را تسهیل کنید.</p>
    `
  };

  // Sample related doctors
  const relatedDoctors = [
    {
      id: "1",
      name: "دکتر نسرین فخاری",
      specialty: "متخصص ریه‌های داخلی",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200"
    },
    {
      id: "2", 
      name: "دکتر پیمان فروهی",
      specialty: "متخصص بیماری‌های داخلی",
      rating: 4.6,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200"
    },
    {
      id: "3",
      name: "دکتر بابک قلی‌زادگان",
      specialty: "متخصص داخلی",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200"
    },
    {
      id: "4",
      name: "دکتر نسیم ابله نادری",
      specialty: "متخصص بیماری‌های داخلی",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1594824475952-7e95b29d6c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200"
    },
    {
      id: "5",
      name: "دکتر میلاد مظفری",
      specialty: "متخصص بیماری‌های داخلی", 
      rating: 4.5,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <img
                src="/logo-parto-app_1755625070823.png"
                alt="پرتو"
                className="w-10 h-10"
              />
              <h1 className="text-xl font-bold text-gray-900">مجله سلامت پرتو</h1>
            </div>
            <Button 
              variant="ghost" 
              onClick={() => window.location.href = '/health-magazine'}
              className="flex items-center space-x-2 rtl:space-x-reverse"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Related Doctors */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">پزشک با خدمات مشابه</h3>
                
                <div className="space-y-4">
                  {relatedDoctors.map((doctor) => (
                    <div key={doctor.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                      <div className="flex items-center space-x-3 rtl:space-x-reverse mb-3">
                        <img
                          src={doctor.image}
                          alt={doctor.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold text-gray-900">{doctor.name}</h4>
                          <p className="text-xs text-gray-600">{doctor.specialty}</p>
                          <div className="flex items-center mt-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className="text-xs text-gray-600 mr-1">{doctor.rating}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="w-full text-xs"
                        data-testid={`button-consult-${doctor.id}`}
                      >
                        درخواست مشاوره
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <div className="relative h-64 overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4">
                  <Badge className="bg-blue-500">{article.category}</Badge>
                </div>
              </div>
              
              <CardContent className="p-8">
                {/* Article Header */}
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-gray-900 mb-4">{article.title}</h1>
                  
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-1" />
                        <span>{article.author}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{article.publishDate}</span>
                      </div>
                      <span>{article.readTime}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 rtl:space-x-reverse">
                    {article.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Article Content */}
                <div 
                  className="prose prose-lg max-w-none text-gray-800 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />

                {/* Action Buttons */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <Button 
                      variant="outline"
                      onClick={() => window.location.href = '/health-magazine'}
                    >
                      مقالات بیشتر
                    </Button>
                    <Button className="bg-primary text-white">
                      اشتراک‌گذاری
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}