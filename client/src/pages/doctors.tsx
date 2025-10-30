import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navigation from "@/components/Navigation";
import ConsultationModal from "@/components/ConsultationModal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, ArrowRight, User } from "lucide-react";
import { Link } from "wouter";

export default function Doctors() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [rescheduleAppointmentId, setRescheduleAppointmentId] = useState<string | null>(null);

  // Extract specialty and reschedule parameters from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(location.split('?')[1] || '');
    const specialtyParam = urlParams.get('specialty');
    const rescheduleParam = urlParams.get('reschedule');
    
    if (specialtyParam) {
      setSelectedSpecialty(specialtyParam);
    }
    if (rescheduleParam) {
      setRescheduleAppointmentId(rescheduleParam);
    }
  }, [location]);

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ['/api/doctors'],
    enabled: true
  });

  const specialties = [
    { value: 'clinical_psychology', label: 'روانشناسی بالینی' },
    { value: 'counseling_psychology', label: 'روانشناسی مشاوره' },
    { value: 'cognitive_behavioral_therapy', label: 'درمان شناختی رفتاری' },
    { value: 'family_therapy', label: 'درمان خانوادگی' },
    { value: 'child_psychology', label: 'روانشناسی کودک' },
    { value: 'adolescent_psychology', label: 'روانشناسی نوجوان' },
    { value: 'adult_psychology', label: 'روانشناسی بزرگسال' },
    { value: 'couples_therapy', label: 'درمان زوجین' },
    { value: 'trauma_therapy', label: 'درمان ترومای روانی' },
    { value: 'anxiety_disorders', label: 'اختلالات اضطرابی' },
    { value: 'depression_therapy', label: 'درمان افسردگی' },
    { value: 'addiction_counseling', label: 'مشاوره اعتیاد' },
    { value: 'group_therapy', label: 'درمان گروهی' },
    { value: 'psychoanalysis', label: 'روان‌کاوی' }
  ];

  const selectedSpecialtyLabel = specialties.find(s => s.value === selectedSpecialty)?.label;

  const handleBookConsultation = (doctor: any, type: any) => {
    if (type === 'consultation') {
      // Navigate to consultant detail page
      setLocation(`/consultant/${doctor.id}`);
    } else {
      setSelectedDoctor({ ...doctor, consultationType: type });
      setIsConsultationModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Link href="/specialties">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <ArrowRight className="w-4 h-4 ml-2" />
                بازگشت به تخصص‌ها
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {rescheduleAppointmentId ? 'انتخاب مشاور جدید برای تغییر زمان' : 
             selectedSpecialtyLabel ? `مشاوران ${selectedSpecialtyLabel}` : 'جستجو و انتخاب مشاور'}
          </h1>
          <p className="text-muted-foreground">
            {rescheduleAppointmentId ? 'مشاور جدید مورد نظر خود را انتخاب کنید' :
             selectedSpecialtyLabel 
              ? `بهترین مشاوران ${selectedSpecialtyLabel} آماده ارائه خدمات به شما هستند`
              : 'بیش از ۲۰۰ مشاور متخصص آماده ارائه خدمات به شما هستند'
            }
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 rtl:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="جستجوی پزشک..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rtl:pr-10"
                  data-testid="input-search-doctor"
                />
              </div>
              
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger data-testid="select-specialty">
                  <SelectValue placeholder="تخصص" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه تخصص‌ها</SelectItem>
                  {specialties.map(specialty => (
                    <SelectItem key={specialty.value} value={specialty.value}>
                      {specialty.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                <SelectTrigger data-testid="select-availability">
                  <SelectValue placeholder="در دسترس" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="available">آنلاین</SelectItem>
                  <SelectItem value="busy">مشغول</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                className="w-full" 
                onClick={() => {
                  // Triggers re-fetch with current filters
                }}
                data-testid="button-search"
              >
                <Search className="w-4 h-4 ml-2" />
                جستجو
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Doctors Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 rtl:space-x-reverse mb-4">
                    <div className="w-16 h-16 bg-gray-300 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                  </div>
                  <div className="h-10 bg-gray-300 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : Array.isArray(doctors) && doctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor: any) => (
              <Card key={doctor.id} className="hover:shadow-lg transition-shadow" data-testid={`doctor-card-${doctor.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 rtl:space-x-reverse mb-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-primary" />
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
                  </div>
                  
                  <Link href={rescheduleAppointmentId ? `/consultant/${doctor.id}?reschedule=${rescheduleAppointmentId}` : `/consultant/${doctor.id}`}>
                    <Button className="w-full bg-primary text-white" data-testid={`button-request-consultation-${doctor.id}`}>
                      {rescheduleAppointmentId ? 'انتخاب این مشاور' : 'درخواست مشاوره'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">پزشکی یافت نشد</h3>
              <p className="text-gray-600 mb-6">
                با معیارهای جستجوی شما پزشکی پیدا نشد. لطفاً فیلترهای خود را تغییر دهید.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSpecialty("");
                  setAvailabilityFilter("");
                }}
                data-testid="button-clear-filters"
              >
                پاک کردن فیلترها
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Load More */}
        {Array.isArray(doctors) && doctors.length > 0 && doctors.length >= 20 && (
          <div className="text-center mt-12">
            <Button variant="outline" size="lg" data-testid="button-load-more">
              مشاهده پزشکان بیشتر
            </Button>
          </div>
        )}
      </main>

      {/* Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultationModalOpen}
        onClose={() => {
          setIsConsultationModalOpen(false);
          setSelectedDoctor(null);
        }}
        doctor={selectedDoctor}
      />
    </div>
  );
}
