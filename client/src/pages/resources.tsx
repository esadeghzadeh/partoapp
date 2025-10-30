import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navigation from "@/components/Navigation";
import { 
  BookOpen, 
  Video, 
  FileText, 
  Brain, 
  Heart,
  Search,
  Filter,
  Play,
  Download
} from "lucide-react";

interface Resource {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'article' | 'video' | 'audio' | 'guide';
  duration?: string;
  url?: string;
  downloadUrl?: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
}

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: resources = [], isLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources", { search: searchTerm, category: selectedCategory !== "all" ? selectedCategory : undefined }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory !== "all") params.append('category', selectedCategory);
      
      const response = await fetch(`/api/resources?${params}`);
      if (!response.ok) throw new Error('Failed to fetch resources');
      return response.json();
    },
  });

  const categories = [
    { value: "all", label: "همه منابع" },
    { value: "anxiety", label: "اضطراب" },
    { value: "depression", label: "افسردگی" },
    { value: "stress", label: "استرس" },
    { value: "relationships", label: "روابط" },
    { value: "self_care", label: "خودمراقبتی" },
    { value: "mindfulness", label: "ذهن‌آگاهی" }
  ];

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-5 h-5" />;
      case 'audio': return <Play className="w-5 h-5" />;
      case 'guide': return <FileText className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const getResourceTypeLabel = (type: string) => {
    switch (type) {
      case 'video': return 'ویدیو';
      case 'audio': return 'صوتی';
      case 'guide': return 'راهنما';
      default: return 'مقاله';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center ml-4">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">منابع آموزشی</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            مجموعه‌ای از منابع علمی و آموزشی برای بهبود سلامت روحی و رشد شخصی
          </p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="جستجو در منابع..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
                data-testid="input-search"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <Button
                  key={category.value}
                  variant={selectedCategory === category.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.value)}
                  data-testid={`filter-${category.value}`}
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Resource Categories */}
        <Tabs defaultValue="featured" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="featured">برگزیده</TabsTrigger>
            <TabsTrigger value="articles">مقالات</TabsTrigger>
            <TabsTrigger value="videos">ویدیوها</TabsTrigger>
            <TabsTrigger value="guides">راهنماها</TabsTrigger>
          </TabsList>

          <TabsContent value="featured" className="space-y-8">
            {/* Featured Resources */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Sample featured resources */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-red-500" />
                      <Badge variant="secondary">مدیریت استرس</Badge>
                    </div>
                    <Badge variant="outline">ویدیو</Badge>
                  </div>
                  <CardTitle className="text-lg font-semibold">
                    تکنیک‌های تنفس برای آرامش
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    یادگیری تکنیک‌های ساده تنفس که می‌تواند در کاهش استرس و اضطراب مؤثر باشد.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">۱۵ دقیقه</span>
                    <Button size="sm" data-testid="button-view-resource">
                      <Play className="w-4 h-4 ml-2" />
                      مشاهده
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="w-5 h-5 text-blue-500" />
                      <Badge variant="secondary">خودآگاهی</Badge>
                    </div>
                    <Badge variant="outline">مقاله</Badge>
                  </div>
                  <CardTitle className="text-lg font-semibold">
                    مقدمه‌ای بر ذهن‌آگاهی
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    آشنایی با مفاهیم پایه ذهن‌آگاهی و کاربرد آن در زندگی روزمره.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">۱۰ دقیقه مطالعه</span>
                    <Button size="sm" data-testid="button-read-article">
                      <BookOpen className="w-4 h-4 ml-2" />
                      مطالعه
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-green-500" />
                      <Badge variant="secondary">روابط</Badge>
                    </div>
                    <Badge variant="outline">راهنما</Badge>
                  </div>
                  <CardTitle className="text-lg font-semibold">
                    بهبود مهارت‌های ارتباطی
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    راهنمای عملی برای بهبود روابط بین‌فردی و مهارت‌های گوش دادن.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">راهنمای کامل</span>
                    <Button size="sm" data-testid="button-download-guide">
                      <Download className="w-4 h-4 ml-2" />
                      دانلود
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="articles">
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">مقالات در حال بارگذاری</h3>
              <p className="text-gray-500">مجموعه مقالات تخصصی بزودی در دسترس خواهد بود.</p>
            </div>
          </TabsContent>

          <TabsContent value="videos">
            <div className="text-center py-12">
              <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">ویدیوها در حال بارگذاری</h3>
              <p className="text-gray-500">محتوای ویدیویی آموزشی بزودی اضافه خواهد شد.</p>
            </div>
          </TabsContent>

          <TabsContent value="guides">
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">راهنماها در حال بارگذاری</h3>
              <p className="text-gray-500">راهنماهای عملی و کاربردی بزودی منتشر خواهند شد.</p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-gray-500 mt-4">در حال بارگذاری منابع...</p>
          </div>
        )}

        {/* No Results */}
        {!isLoading && resources.length === 0 && searchTerm && (
          <div className="text-center py-12">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">نتیجه‌ای یافت نشد</h3>
            <p className="text-gray-500">برای "{searchTerm}" منبعی پیدا نکردیم. کلید واژه‌های دیگری امتحان کنید.</p>
          </div>
        )}
      </div>
    </div>
  );
}