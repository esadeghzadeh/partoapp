import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  Phone, 
  MessageCircle, 
  Calendar, 
  Clock,
  User,
  CreditCard
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: {
    id: string;
    specialty: string;
    consultationFee: string;
    consultationType: string;
    user: {
      firstName: string;
      lastName: string;
      profileImageUrl?: string;
    };
  } | null;
}

export default function ConsultationModal({ isOpen, onClose, doctor }: ConsultationModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [symptoms, setSymptoms] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  const createConsultationMutation = useMutation({
    mutationFn: async (consultationData) => {
      return await apiRequest('POST', '/api/consultations', consultationData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['/api/consultations']);
      onClose();
      setSymptoms("");
      setScheduledDate("");
      setScheduledTime("");
      toast({
        title: "موفق",
        description: "مشاوره شما با موفقیت رزرو شد",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "خطا",
        description: "رزرو مشاوره با مشکل مواجه شد",
        variant: "destructive",
      });
    },
  });

  const handleBookConsultation = () => {
    if (!doctor) return;

    let scheduledAt = new Date();
    
    if (doctor.consultationType === 'scheduled') {
      if (!scheduledDate || !scheduledTime) {
        toast({
          title: "خطا",
          description: "لطفاً تاریخ و ساعت مشاوره را انتخاب کنید",
          variant: "destructive",
        });
        return;
      }
      scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
    } else {
      // For immediate consultations, schedule for next available slot (e.g., 5 minutes from now)
      scheduledAt = new Date(Date.now() + 5 * 60 * 1000);
    }

    const consultationData = {
      doctorId: doctor.id,
      type: doctor.consultationType === 'scheduled' ? 'video' : doctor.consultationType,
      scheduledAt: scheduledAt.toISOString(),
      symptoms,
      fee: Number(doctor.consultationFee)
    };

    createConsultationMutation.mutate(consultationData);
  };

  const getConsultationTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5" />;
      case 'audio':
        return <Phone className="w-5 h-5" />;
      case 'text':
        return <MessageCircle className="w-5 h-5" />;
      case 'scheduled':
        return <Calendar className="w-5 h-5" />;
      default:
        return <Video className="w-5 h-5" />;
    }
  };

  const getConsultationTypeLabel = (type: string) => {
    switch (type) {
      case 'video':
        return 'مشاوره ویدیویی';
      case 'audio':
        return 'مشاوره تلفنی';
      case 'text':
        return 'مشاوره متنی';
      case 'scheduled':
        return 'رزرو نوبت';
      default:
        return 'مشاوره';
    }
  };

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
      'general_practice': 'پزشکی عمومی'
    };
    return specialties[specialty] || specialty;
  };

  if (!doctor) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getConsultationTypeIcon(doctor.consultationType)}
            {getConsultationTypeLabel(doctor.consultationType)}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Doctor Info */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                  {doctor.user.profileImageUrl ? (
                    <img
                      src={doctor.user.profileImageUrl}
                      alt="Doctor"
                      className="w-16 h-16 rounded-lg object-cover"
                      data-testid="img-modal-doctor"
                    />
                  ) : (
                    <User className="w-8 h-8 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900" data-testid="text-modal-doctor-name">
                    دکتر {doctor.user.firstName} {doctor.user.lastName}
                  </h3>
                  <p className="text-gray-600">{getSpecialtyLabel(doctor.specialty)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-primary">
                      {getConsultationTypeLabel(doctor.consultationType)}
                    </Badge>
                    <span className="text-lg font-bold text-primary" data-testid="text-modal-consultation-fee">
                      {Number(doctor.consultationFee).toLocaleString()} تومان
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Scheduling (for scheduled consultations) */}
          {doctor.consultationType === 'scheduled' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">تاریخ مشاوره</Label>
                  <Input
                    id="date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    data-testid="input-consultation-date"
                  />
                </div>
                <div>
                  <Label htmlFor="time">ساعت مشاوره</Label>
                  <Input
                    id="time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    data-testid="input-consultation-time"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Immediate Consultation Info */}
          {doctor.consultationType !== 'scheduled' && (
            <div className="bg-secondary/10 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-secondary">
                <Clock className="w-5 h-5" />
                <span className="font-medium">مشاوره فوری</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                مشاوره شما در کمترین زمان ممکن شروع می‌شود
              </p>
            </div>
          )}

          {/* Symptoms */}
          <div>
            <Label htmlFor="symptoms">علائم و شکایات (اختیاری)</Label>
            <Textarea
              id="symptoms"
              placeholder="علائم و مشکلات خود را به طور خلاصه شرح دهید..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              rows={4}
              data-testid="textarea-symptoms"
            />
          </div>

          {/* Payment Summary */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">هزینه مشاوره:</span>
                <span className="font-semibold">
                  {Number(doctor.consultationFee).toLocaleString()} تومان
                </span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">مالیات:</span>
                <span className="font-semibold">رایگان</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex items-center justify-between font-bold text-lg">
                  <span>مبلغ قابل پرداخت:</span>
                  <span className="text-primary" data-testid="text-total-amount">
                    {Number(doctor.consultationFee).toLocaleString()} تومان
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex space-x-4 rtl:space-x-reverse">
            <Button
              onClick={handleBookConsultation}
              disabled={createConsultationMutation.isPending}
              className="flex-1"
              data-testid="button-confirm-consultation"
            >
              <CreditCard className="w-4 h-4 ml-2" />
              تایید و پرداخت
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              disabled={createConsultationMutation.isPending}
              data-testid="button-cancel-consultation"
            >
              لغو
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
