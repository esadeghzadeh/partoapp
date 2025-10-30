import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Users, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function Specialties() {
  const [searchQuery, setSearchQuery] = useState("");

  const specialties = [
    {
      id: "sexual",
      title: "مشاوره جنسی",
      description: "کمک تحصلی، شغلی، آینده و مشاورة دانشجویی",
      doctorCount: 45,
      patients: [
        "https://images.unsplash.com/photo-1494790108755-2616b612b789?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "youth-adult", 
      title: "نوجوان و بالغ پادکو",
      description: "پیگیری مسائل نوجوانی، بالغ شدن",
      doctorCount: 32,
      patients: [
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "stress-depression",
      title: "اضطراب، استرس و افسردگی",
      description: "درمان اضطراب، استرس، خشم و نهیب، ترس",
      doctorCount: 58,
      patients: [
        "https://images.unsplash.com/photo-1594824475952-7e95b29d6c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "youth-adults",
      title: "نوجوان و بالغ",
      description: "استشاره تخصصی احتیاجنامه خضیدی کریبی فصلی",
      doctorCount: 28,
      patients: [
        "https://images.unsplash.com/photo-1494790108755-2616b612b789?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "job-education",
      title: "موفقیت شغل و تحصیل",
      description: "مشاونامه برخین خاضر طلیعه یا جایر، خانگی",
      doctorCount: 35,
      patients: [
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1594824475952-7e95b29d6c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "child-upbringing",
      title: "فرزند شاد و موفق",
      description: "بیش فعالی، لخنت، اختصارات، اختیاری، اننلینه",
      doctorCount: 42,
      patients: [
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1494790108755-2616b612b789?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "peace-crisis",
      title: "آرامش در بحران",
      description: "هیدو فرازی و جوب جصداری در کجه تا ها و نها مصبگه آدری",
      doctorCount: 22,
      patients: [
        "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1594824475952-7e95b29d6c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "therapy-diseases",
      title: "توانبخشی و بیماری‌های خاص",
      description: "نیطیی تیصله جگه محدود و شفتره بامت",
      doctorCount: 18,
      patients: [
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1594824475952-7e95b29d6c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "addiction",
      title: "ترک اعتیاد",
      description: "میکار‌ریظی، محدولوگیکا، مشقی، هویست",
      doctorCount: 29,
      patients: [
        "https://images.unsplash.com/photo-1494790108755-2616b612b789?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    },
    {
      id: "specialization",
      title: "به صورته تخصصی",
      description: "دیشون به گودشتقی، خودشی میدانند خلی، ترو های مختلف روانشناسی",
      doctorCount: 67,
      patients: [
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
        "https://images.unsplash.com/photo-1594824475952-7e95b29d6c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
      ]
    }
  ];

  const filteredSpecialties = specialties.filter(specialty =>
    specialty.title.includes(searchQuery) || specialty.description.includes(searchQuery)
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
              <h1 className="text-xl font-bold text-gray-900">پزشک، تخصص، بیمارای</h1>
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
            placeholder="جستجو در تخصص‌ها..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 text-right"
            data-testid="input-search-specialties"
          />
        </div>
      </div>

      {/* Specialties Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="text-center mb-8">
          <p className="text-gray-600">همه تخصص‌ها</p>
          <h2 className="text-2xl font-bold text-gray-900">مشاوره آنلاین روانشناسی با بهترین متخصصین</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpecialties.map((specialty) => (
            <Card key={specialty.id} className="hover:shadow-lg transition-shadow cursor-pointer" data-testid={`specialty-card-${specialty.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{specialty.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">{specialty.description}</p>
                  </div>
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mr-4">
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2 rtl:space-x-reverse">
                    {specialty.patients.slice(0, 3).map((patient, index) => (
                      <img
                        key={index}
                        src={patient}
                        alt={`Patient ${index + 1}`}
                        className="w-8 h-8 rounded-full border-2 border-white object-cover"
                      />
                    ))}
                    <div className="w-8 h-8 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-gray-600">+</span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{specialty.doctorCount} مشاور</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}