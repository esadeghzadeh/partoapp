import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Navigation from "@/components/Navigation";
import { Link } from "wouter";
import { useState } from "react";
import { 
  Brain, 
  Heart, 
  Users, 
  Baby, 
  UserCheck, 
  Activity,
  Shield,
  Zap,
  Target,
  ArrowLeft,
  Stethoscope,
  Clock,
  Smile,
  User,
  PersonStanding,
  Search,
  ArrowRight
} from "lucide-react";

export default function Specialties() {
  const [searchQuery, setSearchQuery] = useState("");

  const specialties = [
    {
      id: "clinical_psychology",
      title: "روانشناسی بالینی",
      description: "درمان اختلالات روانی، افسردگی، اضطراب و مشکلات روانی عمومی",
      icon: Brain,
      doctorCount: 85,
      color: "bg-blue-100 text-blue-700"
    },
    {
      id: "counseling_psychology", 
      title: "روانشناسی مشاوره",
      description: "مشاوره شخصی، خانوادگی و حل مسائل زندگی روزمره",
      icon: Heart,
      doctorCount: 72,
      color: "bg-pink-100 text-pink-700"
    },
    {
      id: "cognitive_behavioral_therapy",
      title: "درمان شناختی رفتاری",
      description: "تغییر الگوهای فکری منفی و رفتارهای ناسازگار",
      icon: Activity,
      doctorCount: 58,
      color: "bg-green-100 text-green-700"
    },
    {
      id: "family_therapy",
      title: "درمان خانوادگی",
      description: "حل تعارضات خانوادگی، بهبود روابط و ارتباطات",
      icon: Users,
      doctorCount: 45,
      color: "bg-orange-100 text-orange-700"
    },
    {
      id: "child_psychology",
      title: "روانشناسی کودک",
      description: "درمان مشکلات رفتاری و عاطفی کودکان",
      icon: Baby,
      doctorCount: 41,
      color: "bg-purple-100 text-purple-700"
    },
    {
      id: "adolescent_psychology",
      title: "روانشناسی نوجوان",
      description: "مشاوره نوجوانان و حل مسائل دوران بلوغ",
      icon: PersonStanding,
      doctorCount: 38,
      color: "bg-indigo-100 text-indigo-700"
    },
    {
      id: "adult_psychology",
      title: "روانشناسی بزرگسال",
      description: "درمان مسائل روانی بزرگسالان و مشکلات شغلی",
      icon: User,
      doctorCount: 67,
      color: "bg-cyan-100 text-cyan-700"
    },
    {
      id: "couples_therapy",
      title: "درمان زوجین",
      description: "بهبود روابط زناشویی و حل مشکلات عاطفی",
      icon: Heart,
      doctorCount: 33,
      color: "bg-red-100 text-red-700"
    },
    {
      id: "trauma_therapy",
      title: "درمان ترومای روانی",
      description: "درمان آسیب‌های روانی و بهبود از رویدادهای تروماتیک",
      icon: Shield,
      doctorCount: 29,
      color: "bg-gray-100 text-gray-700"
    },
    {
      id: "anxiety_disorders",
      title: "اختلالات اضطرابی",
      description: "درمان انواع اضطراب، حمله پانیک و فوبیا",
      icon: Zap,
      doctorCount: 55,
      color: "bg-yellow-100 text-yellow-700"
    },
    {
      id: "depression_therapy",
      title: "درمان افسردگی",
      description: "درمان تخصصی افسردگی و اختلالات خلقی",
      icon: Target,
      doctorCount: 49,
      color: "bg-teal-100 text-teal-700"
    },
    {
      id: "addiction_counseling",
      title: "مشاوره اعتیاد",
      description: "درمان و بازتوانی انواع اعتیاد و وابستگی",
      icon: Activity,
      doctorCount: 25,
      color: "bg-amber-100 text-amber-700"
    },
    {
      id: "group_therapy",
      title: "درمان گروهی",
      description: "جلسات درمانی گروهی و حمایت اجتماعی",
      icon: Users,
      doctorCount: 22,
      color: "bg-lime-100 text-lime-700"
    },
    {
      id: "psychoanalysis",
      title: "روان‌کاوی",
      description: "درمان عمیق روانی و تحلیل ناخودآگاه",
      icon: Brain,
      doctorCount: 18,
      color: "bg-violet-100 text-violet-700"
    }
  ];

  const filteredSpecialties = specialties.filter(specialty =>
    specialty.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    specialty.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-page-title">
            انتخاب تخصص مشاوره
          </h1>
          <p className="text-muted-foreground">
            تخصص مورد نظر خود را انتخاب کنید تا با بهترین مشاوران آن حوزه ارتباط برقرار کنید
          </p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              placeholder="جستجو در تخصص‌ها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 text-right"
              data-testid="input-search-specialties"
            />
          </div>
        </div>

        {/* Specialties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpecialties.map((specialty) => {
            const IconComponent = specialty.icon;
            return (
              <Card key={specialty.id} className="hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <Link href={`/doctors?specialty=${specialty.id}`}>
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${specialty.color}`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {specialty.doctorCount} مشاور
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                      {specialty.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                      {specialty.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <Stethoscope className="w-4 h-4 mr-1" />
                        دردسترس ۲۴/۷
                      </div>
                      <Button variant="ghost" size="sm" className="group-hover:bg-primary group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Link>
              </Card>
            );
          })}
        </div>

        {/* No Results */}
        {filteredSpecialties.length === 0 && (
          <div className="text-center py-12">
            <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">تخصصی یافت نشد</h3>
            <p className="text-gray-500">لطفاً کلمه کلیدی دیگری امتحان کنید</p>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-12 bg-gradient-to-r from-primary to-secondary rounded-2xl p-8 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-4">
              نمی‌دانید کدام تخصص مناسب شماست؟
            </h2>
            <p className="text-white/90 mb-6 leading-relaxed">
              تیم مشاوره ما آماده کمک به شما برای انتخاب بهترین تخصص و مشاور متناسب با نیازهای شماست
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="secondary" size="lg" className="bg-white text-primary hover:bg-gray-100">
                مشاوره رایگان انتخاب تخصص
              </Button>
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-primary">
                تماس با پشتیبانی
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}