import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight, ArrowLeft } from "lucide-react";
import { useState } from "react";

export default function HealthMagazine() {
  const [searchQuery, setSearchQuery] = useState("");

  const articles = [
    {
      id: "1",
      title: "نشانه‌های کمبود ویتامین D و راه‌های تامین آن",
      excerpt: "ویتامین D برای سلامت استخوان‌ها و سیستم ایمنی بدن حیاتی است",
      category: "پزشکی",
      image: "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      gradient: "from-yellow-400 to-orange-500"
    },
    {
      id: "2", 
      title: "کاربرد عملکرد اسنپ‌دکتر در سال ۱۴۰۳ منتشر شد",
      excerpt: "گزارش جامع از عملکرد پلتفرم در سال گذشته",
      category: "اخبار",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      gradient: "from-blue-400 to-blue-600"
    },
    {
      id: "3",
      title: "آیا کاهش وزن ناگهانی خطرناک است؟", 
      excerpt: "علل و عوارض کاهش وزن غیرطبیعی و راه‌های مقابله",
      category: "تغذیه و رژیم",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      gradient: "from-purple-400 to-pink-500"
    },
    {
      id: "4",
      title: "خواب‌ها و ویتامین‌های مفید بعد از ترک سیگار",
      excerpt: "نکاتی برای بازیابی سلامت پس از ترک سیگار",
      category: "نیم‌ساعت‌ها",
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      gradient: "from-green-400 to-blue-500"
    },
    {
      id: "5",
      title: "مدیریت استرس در محل کار",
      excerpt: "روش‌های کاربردی برای کنترل استرس شغلی",
      category: "روانشناسی",
      image: "https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      gradient: "from-indigo-400 to-purple-500"
    },
    {
      id: "6",
      title: "تاثیر ورزش بر سلامت روان",
      excerpt: "چگونه فعالیت بدنی بر روحیه و سلامت ذهنی تاثیر می‌گذارد",
      category: "سلامت",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      gradient: "from-teal-400 to-green-500"
    }
  ];

  const featuredArticles = [
    {
      id: "featured-1",
      title: "نشانه‌های کمبود ویتامین D و راه‌های تامین آن",
      category: "پزشکی", 
      image: "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      gradient: "from-orange-400 to-yellow-500"
    },
    {
      id: "featured-2",
      title: "خواب‌ها و ویتامین‌های مفید بعد از ترک سیگار",
      category: "بیشتر",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      gradient: "from-green-400 to-teal-500"
    }
  ];

  const filteredArticles = articles.filter(article =>
    article.title.includes(searchQuery) || article.category.includes(searchQuery)
  );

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
              onClick={() => window.location.href = '/'}
              className="flex items-center space-x-2 rtl:space-x-reverse"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative max-w-md mx-auto">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="جستجو در مقالات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 text-right"
            data-testid="input-search-articles"
          />
        </div>
      </div>

      {/* Featured Articles */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {featuredArticles.map((article) => (
            <Card 
              key={article.id} 
              className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
              onClick={() => window.location.href = `/article/${article.id}`}
              data-testid={`featured-article-${article.id}`}
            >
              <div className={`h-48 bg-gradient-to-br ${article.gradient} relative overflow-hidden`}>
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded-lg text-sm">
                  {article.category}
                </div>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{article.title}</h3>
                <Button size="sm" variant="ghost" className="text-primary p-0">
                  مطالعه
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">جدیدترین‌های مجله سلامت اسنپ دکتر</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <Card 
              key={article.id} 
              className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
              onClick={() => window.location.href = `/article/${article.id}`}
              data-testid={`article-card-${article.id}`}
            >
              <div className={`h-48 bg-gradient-to-br ${article.gradient} relative overflow-hidden`}>
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute bottom-4 right-4 bg-white rounded-lg px-3 py-1">
                  <span className="text-xs text-gray-600">{article.category}</span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{article.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{article.excerpt}</p>
                <Button size="sm" variant="ghost" className="text-primary p-0">
                  مطالعه
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}