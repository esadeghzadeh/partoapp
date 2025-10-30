import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Star, User } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navigation from "@/components/Navigation";

export default function AllDoctors() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");

  // Check URL parameters for specialty filter
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const specialty = urlParams.get('specialty');
    if (specialty) {
      setSpecialtyFilter(specialty);
    }
  }, []);

  // Fetch all approved consultants from the database
  const { data: doctors = [], isLoading, error } = useQuery({
    queryKey: ['/api/doctors'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Filter doctors based on search query and specialty (client-side for simplicity)
  const filteredDoctors = Array.isArray(doctors) ? doctors.filter((doctor: any) => {
    // Apply search filter
    if (searchQuery) {
      const searchTerm = searchQuery.toLowerCase();
      const fullName = `${doctor.firstName} ${doctor.lastName}`.toLowerCase();
      const specialty = (doctor.field || doctor.specialty || '').toLowerCase();
      
      if (!(fullName.includes(searchTerm) || specialty.includes(searchTerm))) {
        return false;
      }
    }
    
    // Apply specialty filter from URL
    if (specialtyFilter) {
      const doctorSpecialties = doctor.specialties || [];
      const doctorField = doctor.field || doctor.specialty || '';
      
      // Check if specialty matches any of the doctor's specialties or field
      const specialtyMatch = doctorSpecialties.some((spec: string) => 
        spec.toLowerCase().includes(specialtyFilter.toLowerCase())
      ) || doctorField.toLowerCase().includes(specialtyFilter.toLowerCase());
      
      if (!specialtyMatch) {
        return false;
      }
    }
    
    return true;
  }) : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">در حال بارگذاری مشاوران...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-red-600">خطا در بارگذاری اطلاعات مشاوران</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navigation />

      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">مشاوران تایید شده پرتو</h1>
          <p className="text-gray-600">مشاوران روانشناسی متخصص و با تجربه</p>
        </div>

        {/* Search */}
        <div className="relative max-w-md mx-auto mb-8">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="جستجو مشاور..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 text-right"
            data-testid="input-search-doctors"
          />
        </div>

        {/* Results Count */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-600">
            {filteredDoctors.length} مشاور یافت شد
            {specialtyFilter && (
              <span className="text-primary font-medium mr-2">
                (فیلتر شده بر اساس تخصص)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Consultants Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ مشاوری یافت نشد</h3>
            <p className="text-gray-500">
              {searchQuery ? 'مشاوری با این مشخصات یافت نشد' : 'در حال حاضر هیچ مشاور تایید شده‌ای وجود ندارد'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor: any) => (
              <Card key={doctor.id} className="hover:shadow-lg transition-shadow overflow-hidden" data-testid={`doctor-card-${doctor.id}`}>
                <div className="relative">
                  {/* Profile Image */}
                  <div className="h-48 bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center">
                    {doctor.profileImageUrl ? (
                      <img
                        src={doctor.profileImageUrl}
                        alt={`${doctor.firstName} ${doctor.lastName}`}
                        className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/api/placeholder/96/96";
                        }}
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-white shadow-lg">
                        <User className="w-12 h-12 text-primary" />
                      </div>
                    )}
                  </div>
                  
                  {/* Online Badge */}
                  <Badge className="absolute top-4 right-4 bg-green-500 text-white text-xs">
                    آنلاین
                  </Badge>
                </div>
                
                <CardContent className="p-6 text-center">
                  {/* Name */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {doctor.firstName} {doctor.lastName}
                  </h3>
                  
                  {/* Specialty */}
                  <p className="text-sm text-gray-600 mb-3">
                    {doctor.field || doctor.specialty || 'روانشناس و مشاور'}
                  </p>
                  
                  {/* Rating */}
                  <div className="flex items-center justify-center mb-3">
                    <Star className="w-4 h-4 text-yellow-500 fill-current ml-1" />
                    <span className="text-sm text-gray-600">{doctor.rating || '4.8'}</span>
                  </div>
                  
                  {/* Experience */}
                  {doctor.yearsOfExperience && (
                    <p className="text-xs text-gray-500 mb-4">
                      {doctor.yearsOfExperience} سال سابقه کار
                    </p>
                  )}
                  
                  {/* Specialties Tags */}
                  {Array.isArray(doctor.specialties) && doctor.specialties.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-1 mb-4">
                      {doctor.specialties.slice(0, 3).map((specialty: string, index: number) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  {/* Consultation Button */}
                  <Button 
                    className="w-full bg-primary text-white hover:bg-primary/90"
                    data-testid={`button-consultation-${doctor.id}`}
                    onClick={() => setLocation(`/consultant/${doctor.id}`)}
                  >
                    درخواست مشاوره
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}