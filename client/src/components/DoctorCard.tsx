import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  Phone, 
  MessageCircle, 
  Star, 
  User,
  Calendar
} from "lucide-react";

interface DoctorCardProps {
  doctor: {
    id: string;
    specialty: string;
    subSpecialty?: string;
    yearsOfExperience: number;
    consultationFee: string;
    rating: string;
    totalReviews: number;
    isAvailable: boolean;
    bio?: string;
    user: {
      firstName: string;
      lastName: string;
      profileImageUrl?: string;
    };
  };
  onBookConsultation: (doctor: any, type: string) => void;
}

export default function DoctorCard({ doctor, onBookConsultation }: DoctorCardProps) {
  const getSpecialtyLabel = (specialty: string) => {
    const specialties = {
      'cardiology': 'قلب و عروق',
      'internal_medicine': 'داخلی',
      'pediatrics': 'کودکان',
      'gynecology': 'زنان و زایمان',
      'orthopedics': 'ارتوپدی',
      'psychology': 'روانشناسی',
      'psychiatry': 'روانپزشکی',
      'dermatology': 'پوست',
      'neurology': 'مغز و اعصاب',
      'oncology': 'سرطان‌شناسی',
      'urology': 'اورولوژی',
      'ophthalmology': 'چشم‌پزشکی',
      'ent': 'گوش و حلق و بینی',
      'general_practice': 'پزشکی عمومی'
    };
    return specialties[specialty as keyof typeof specialties] || specialty;
  };

  return (
    <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="aspect-[4/3] bg-gradient-to-br from-primary/10 to-secondary/10 relative overflow-hidden">
        {doctor.user.profileImageUrl ? (
          <img
            src={doctor.user.profileImageUrl}
            alt={`Dr. ${doctor.user.firstName} ${doctor.user.lastName}`}
            className="w-full h-full object-cover"
            data-testid={`img-doctor-${doctor.id}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User className="w-16 h-16 text-primary" />
          </div>
        )}
        
        {/* Availability Badge */}
        <div className="absolute top-4 right-4">
          <Badge variant={doctor.isAvailable ? "default" : "secondary"}>
            {doctor.isAvailable ? 'آنلاین' : 'مشغول'}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-semibold text-foreground" data-testid={`text-doctor-name-${doctor.id}`}>
            دکتر {doctor.user.firstName} {doctor.user.lastName}
          </h3>
          <div className="flex items-center space-x-1 rtl:space-x-reverse text-yellow-500">
            <span className="text-sm font-medium" data-testid={`text-doctor-rating-${doctor.id}`}>
              {Number(doctor.rating).toFixed(1)}
            </span>
            <Star className="w-4 h-4 fill-current" />
          </div>
        </div>
        
        <p className="text-muted-foreground mb-2" data-testid={`text-doctor-specialty-${doctor.id}`}>
          {getSpecialtyLabel(doctor.specialty)}
        </p>
        {doctor.subSpecialty && (
          <p className="text-sm text-muted-foreground mb-2">{doctor.subSpecialty}</p>
        )}
        <p className="text-sm text-muted-foreground mb-4" data-testid={`text-doctor-experience-${doctor.id}`}>
          {doctor.yearsOfExperience} سال سابقه
        </p>
        
        {doctor.bio && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {doctor.bio}
          </p>
        )}
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className={`w-2 h-2 rounded-full ${doctor.isAvailable ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <span className={`text-sm font-medium ${doctor.isAvailable ? 'text-green-600' : 'text-gray-500'}`}>
              {doctor.isAvailable ? 'آنلاین' : 'مشغول'}
            </span>
          </div>
          <div className="text-left rtl:text-right">
            <p className="text-xs text-gray-500">
              {doctor.totalReviews} نظر
            </p>
          </div>
        </div>
        
        <div className="w-full">
          <Button
            onClick={() => onBookConsultation(doctor, 'consultation')}
            className="w-full"
            data-testid={`button-request-consultation-${doctor.id}`}
          >
            درخواست مشاوره
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
