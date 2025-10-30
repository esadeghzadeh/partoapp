import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calendar,
  Clock,
  Video,
  Phone,
  MessageCircle,
  User,
  X,
  RotateCcw,
  AlertCircle,
  CheckCircle,
  Play,
  DollarSign,
  Edit3
} from "lucide-react";
import Navigation from "@/components/Navigation";

interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  consultationType: 'video' | 'audio' | 'chat';
  price: number;
  status: 'confirmed' | 'cancelled' | 'completed' | 'rescheduled';
  consultant?: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
    specialty?: string;
    education?: string;
    experience?: string;
  };
  client?: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  userRole: 'consultant' | 'client';
  canModify: boolean;
  canStartCall: boolean;
  paymentStatus: string;
  cancelledReason?: string;
  callStartedAt?: string;
  callEndedAt?: string;
  createdAt: string;
  bookedAt?: string; // زمان اخذ نوبت
  paidAmount?: number; // مبلغ پرداختی
}

const getConsultationIcon = (type: string) => {
  switch (type) {
    case 'video':
      return Video;
    case 'audio':
      return Phone;
    case 'chat':
      return MessageCircle;
    default:
      return Video;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed':
      return 'bg-green-100 text-green-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'completed':
      return 'bg-blue-100 text-blue-800';
    case 'rescheduled':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'confirmed':
      return 'تایید شده';
    case 'cancelled':
      return 'لغو شده';
    case 'completed':
      return 'انجام شده';
    case 'rescheduled':
      return 'تغییر زمان';
    default:
      return status;
  }
};

const getConsultationPrice = (type: string, fallbackPrice?: number, pricingSettings?: any) => {
  if (fallbackPrice) {
    return fallbackPrice;
  }
  
  if (pricingSettings) {
    switch (type) {
      case 'video':
        return pricingSettings.videoPricing || pricingSettings.videoPrice || 500000;
      case 'audio':
        return pricingSettings.audioPricing || pricingSettings.audioPrice || 400000;
      case 'chat':
      case 'text':
        return pricingSettings.textPricing || pricingSettings.textPrice || 300000;
      default:
        return pricingSettings.videoPricing || pricingSettings.videoPrice || 500000;
    }
  }
  
  // Fallback default prices - match admin panel
  switch (type) {
    case 'video':
      return 650000;
    case 'audio':
      return 600000;
    case 'chat':
    case 'text':
      return 550000;
    default:
      return 650000;
  }
};

export default function Appointments() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch pricing settings from admin
  const { data: pricingSettings } = useQuery({
    queryKey: ['/api/settings'],
  });
  const [cancelReason, setCancelReason] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(null);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [selectedAppointmentForReschedule, setSelectedAppointmentForReschedule] = useState<Appointment | null>(null);

  const { data: appointments = [], isLoading, error } = useQuery({
    queryKey: ['/api/appointments'],
    enabled: isAuthenticated,
    retry: 3,
    retryDelay: 1000,
  });

  const cancelMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const response = await apiRequest('POST', `/api/appointments/${id}/cancel`, { reason });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to cancel appointment');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/transactions'] });
      toast({
        title: "نوبت لغو شد",
        description: "نوبت با موفقیت لغو شد و مبلغ پرداختی به کیف پول شما برگشت داده شد",
      });
      setCancelReason('');
      setSelectedAppointment(null);
    },
    onError: (error: any) => {
      toast({
        title: "خطا",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const startCallMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('POST', `/api/appointments/${id}/start-call`, {});
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to start call');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
      toast({
        title: "جلسه شروع شد",
        description: "جلسه با موفقیت شروع شد",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطا",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fa-IR');
  };

  const formatTime = (timeSlot: string) => {
    if (!timeSlot) return '';
    const [start, end] = timeSlot.split('-');
    return `${start || ''} - ${end || ''}`;
  };

  const handleCancelAppointment = (appointmentId: string) => {
    if (!cancelReason.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً دلیل لغو را وارد کنید",
        variant: "destructive",
      });
      return;
    }

    cancelMutation.mutate({ id: appointmentId, reason: cancelReason });
  };

  const handleStartCall = (appointmentId: string) => {
    startCallMutation.mutate(appointmentId);
  };

  const handleReschedule = (appointmentId: string, newDate: string, newTimeSlot: string) => {
    // Navigate to booking slots with reschedule parameters
    const appointment = selectedAppointmentForReschedule;
    if (appointment && appointment.consultant) {
      const consultantId = appointment.consultant.id;
      window.location.href = `/booking-slots/${consultantId}?reschedule=${appointmentId}&type=${appointment.consultationType}&date=${newDate}&time=${newTimeSlot}`;
    }
    setRescheduleDialogOpen(false);
    setSelectedAppointmentForReschedule(null);
  };

  const isCallTime = (appointment: Appointment) => {
    return appointment.canStartCall && appointment.status === 'confirmed';
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  if (error) {
    console.error('Appointments error:', error);
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center text-red-600">خطا در بارگذاری</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p>خطا در دریافت نوبت‌ها. لطفاً صفحه را تازه کنید.</p>
              <Button 
                onClick={() => window.location.reload()} 
                className="mt-4"
              >
                تازه‌سازی صفحه
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center">دسترسی محدود</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p>برای مشاهده نوبت‌های خود وارد شوید</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const upcomingAppointments = appointments.filter(
    (apt: Appointment) => apt.status === 'confirmed'
  );
  const pastAppointments = appointments.filter(
    (apt: Appointment) => apt.status !== 'confirmed' && apt.status !== 'rescheduled'
  );
  
  const rescheduledAppointments = appointments.filter(
    (apt: Appointment) => apt.status === 'rescheduled'
  );

  // کامپوننت RescheduleDialog
  const RescheduleDialog = () => {
    if (!selectedAppointmentForReschedule) return null;

    return (
      <Dialog open={rescheduleDialogOpen} onOpenChange={setRescheduleDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تغییر زمان نوبت</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium mb-2">نوبت فعلی:</h4>
              <div className="text-sm space-y-1">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 ml-2" />
                  {formatDate(selectedAppointmentForReschedule.date)}
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 ml-2" />
                  {formatTime(selectedAppointmentForReschedule.timeSlot)}
                </div>
                <div className="flex items-center">
                  <DollarSign className="w-4 h-4 ml-2" />
                  {getConsultationPrice(selectedAppointmentForReschedule.consultationType, selectedAppointmentForReschedule.paidAmount || selectedAppointmentForReschedule.price, pricingSettings).toLocaleString('fa-IR')} تومان
                </div>
              </div>
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>برای تغییر زمان نوبت، شما به صفحه انتخاب زمان هدایت خواهید شد.</p>
              <p className="mt-2 text-amber-600">
                <AlertCircle className="w-4 h-4 inline ml-1" />
                در صورت تفاوت مبلغ، مابه‌التفاوت محاسبه و پردازش خواهد شد.
              </p>
            </div>
            
            <div className="flex gap-2 justify-end">
              <Button 
                variant="outline"
                onClick={() => {
                  setRescheduleDialogOpen(false);
                  setSelectedAppointmentForReschedule(null);
                }}
              >
                انصراف
              </Button>
              <Button 
                onClick={() => {
                  if (selectedAppointmentForReschedule) {
                    // Go to consultant selection page for reschedule
                    window.location.href = `/doctors?reschedule=${selectedAppointmentForReschedule.id}`;
                  }
                }}
              >
                انتخاب مشاور و زمان جدید
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Navigation />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">نوبت‌های من</h1>
          <p className="text-muted-foreground">مدیریت نوبت‌های مشاوره</p>
        </div>

        {appointments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">هیچ نوبتی یافت نشد</h3>
              <p className="text-muted-foreground">شما هنوز هیچ نوبتی رزرو نکرده‌اید</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Upcoming Appointments */}
            {upcomingAppointments.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <CheckCircle className="w-5 h-5 ml-2 text-green-600" />
                  نوبت‌های آینده ({upcomingAppointments.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {upcomingAppointments.map((appointment: Appointment) => {
                    const ConsultationIcon = getConsultationIcon(appointment.consultationType);
                    const otherParty = appointment.userRole === 'consultant' 
                      ? appointment.client 
                      : appointment.consultant;

                    return (
                      <Card key={appointment.id} className="relative">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <Badge className={getStatusColor(appointment.status)}>
                              {getStatusText(appointment.status)}
                            </Badge>
                            {isCallTime(appointment) && (
                              <Badge className="bg-orange-100 text-orange-800 animate-pulse">
                                آماده برقراری ارتباط
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-4">
                          {/* Other party info */}
                          <div className="flex items-center space-x-3 rtl:space-x-reverse">
                            {otherParty?.profileImageUrl ? (
                              <img
                                src={otherParty.profileImageUrl}
                                alt={`${otherParty.firstName} ${otherParty.lastName}`}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-primary" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium">
                                {(otherParty?.firstName && otherParty?.lastName) 
                                  ? `${otherParty.firstName} ${otherParty.lastName}` 
                                  : otherParty?.firstName 
                                  ? otherParty.firstName 
                                  : appointment.userRole === 'consultant' ? 'مراجعه‌کننده' : 'دکتر مشاور'
                                }
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {appointment.userRole === 'consultant' ? 'مراجعه‌کننده' : 'مشاور'}
                              </p>
                              {appointment.userRole === 'client' && appointment.consultant?.specialty && appointment.consultant.specialty !== 'psychology' && (
                                <p className="text-xs text-blue-600 font-medium">
                                  {appointment.consultant.specialty}
                                </p>
                              )}
                              {appointment.userRole === 'client' && appointment.consultant?.education && (
                                <p className="text-xs text-gray-600">
                                  {appointment.consultant.education}
                                </p>
                              )}
                            </div>
                          </div>

                          <Separator />

                          {/* Appointment details */}
                          <div className="space-y-2">
                            <div className="flex items-center text-sm">
                              <Calendar className="w-4 h-4 ml-2" />
                              {formatDate(appointment.date)}
                            </div>
                            <div className="flex items-center text-sm">
                              <Clock className="w-4 h-4 ml-2" />
                              {formatTime(appointment.timeSlot)}
                            </div>
                            <div className="flex items-center text-sm">
                              <ConsultationIcon className="w-4 h-4 ml-2" />
                              {appointment.consultationType === 'video' ? 'ویدیو' : 
                               appointment.consultationType === 'audio' ? 'صوتی' : 'متنی'}
                            </div>
                            
                            {/* زمان اخذ نوبت */}
                            {appointment.bookedAt && (
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4 ml-2" />
                                زمان رزرو: {formatDate(appointment.bookedAt)}
                              </div>
                            )}
                            
                            {/* مبلغ پرداختی */}
                            <div className="flex items-center text-sm">
                              <DollarSign className="w-4 h-4 ml-2" />
                              مبلغ: {(() => {
                                // Use price as primary amount since paidAmount is often "0" (string)
                                const amount = appointment.price || getConsultationPrice(appointment.consultationType, undefined, pricingSettings);
                                return amount ? Number(amount).toLocaleString('fa-IR') : '0';
                              })()} تومان
                            </div>
                          </div>

                          <Separator />

                          {/* Actions */}
                          <div className="flex gap-2">
                            {isCallTime(appointment) ? (
                              <Button 
                                onClick={() => handleStartCall(appointment.id)}
                                disabled={startCallMutation.isPending}
                                className="flex-1 bg-green-600 hover:bg-green-700"
                              >
                                <Play className="w-4 h-4 ml-1" />
                                شروع جلسه
                              </Button>
                            ) : (
                              <>
                                {appointment.canModify && (
                                  <>
                                    <Dialog>
                                      <DialogTrigger asChild>
                                        <Button 
                                          variant="outline" 
                                          size="sm"
                                          onClick={() => setSelectedAppointment(appointment.id)}
                                        >
                                          <X className="w-4 h-4 ml-1" />
                                          لغو
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent>
                                        <DialogHeader>
                                          <DialogTitle>لغو نوبت</DialogTitle>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                          <p className="text-sm text-muted-foreground">
                                            آیا از لغو این نوبت اطمینان دارید؟
                                          </p>
                                          <Textarea
                                            placeholder="دلیل لغو را وارد کنید..."
                                            value={cancelReason}
                                            onChange={(e) => setCancelReason(e.target.value)}
                                          />
                                          <div className="flex gap-2 justify-end">
                                            <Button 
                                              variant="outline"
                                              onClick={() => {
                                                setCancelReason('');
                                                setSelectedAppointment(null);
                                              }}
                                            >
                                              بازگشت
                                            </Button>
                                            <Button 
                                              variant="destructive"
                                              onClick={() => handleCancelAppointment(appointment.id)}
                                              disabled={cancelMutation.isPending}
                                            >
                                              تایید لغو
                                            </Button>
                                          </div>
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                    
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => {
                                        setSelectedAppointmentForReschedule(appointment);
                                        setRescheduleDialogOpen(true);
                                      }}
                                    >
                                      <Edit3 className="w-4 h-4 ml-1" />
                                      تغییر زمان
                                    </Button>
                                  </>
                                )}
                                {!appointment.canModify && (
                                  <>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      disabled={true}
                                      className="opacity-50"
                                    >
                                      <X className="w-4 h-4 ml-1" />
                                      لغو
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      disabled={true}
                                      className="opacity-50"
                                    >
                                      <Calendar className="w-4 h-4 ml-1" />
                                      تغییر زمان
                                    </Button>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rescheduled Appointments */}
            {rescheduledAppointments.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <RotateCcw className="w-5 h-5 ml-2 text-yellow-600" />
                  نوبت‌های جایگزین شده ({rescheduledAppointments.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {rescheduledAppointments.map((appointment: Appointment) => {
                    const ConsultationIcon = getConsultationIcon(appointment.consultationType);
                    const otherParty = appointment.userRole === 'consultant' 
                      ? appointment.client 
                      : appointment.consultant;

                    return (
                      <Card key={appointment.id} className="border-yellow-200 bg-yellow-50/30">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <Badge className="bg-yellow-100 text-yellow-800">
                              جایگزین شده
                            </Badge>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(appointment.date)}
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-3">
                          <div className="flex items-center space-x-3 rtl:space-x-reverse">
                            <img
                              src={otherParty?.profileImageUrl || "/api/placeholder/40/40"}
                              alt={`${otherParty?.firstName} ${otherParty?.lastName}`}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <div>
                              <p className="text-sm font-medium">
                                {otherParty?.firstName} {otherParty?.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {appointment.userRole === 'consultant' ? 'مراجعه‌کننده' : 'مشاور'}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="bg-white p-3 rounded-lg border">
                              <div className="text-xs text-muted-foreground mb-1">نوبت اصلی (لغو شده):</div>
                              <div className="space-y-1 text-xs">
                                <div className="flex items-center">
                                  <Calendar className="w-3 h-3 ml-1" />
                                  {formatDate(appointment.date)}
                                </div>
                                <div className="flex items-center">
                                  <Clock className="w-3 h-3 ml-1" />
                                  {formatTime(appointment.timeSlot)}
                                </div>
                                <div className="flex items-center">
                                  <ConsultationIcon className="w-3 h-3 ml-1" />
                                  {appointment.consultationType === 'video' ? 'ویدیو' : 
                                   appointment.consultationType === 'audio' ? 'صوتی' : 'متنی'}
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-xs text-center text-blue-600 bg-blue-50 p-2 rounded-lg">
                              <RotateCcw className="w-3 h-3 inline ml-1" />
                              این نوبت با نوبت جدیدی جایگزین شده است
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Past Appointments */}
            {pastAppointments.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <Clock className="w-5 h-5 ml-2 text-gray-600" />
                  تاریخچه نوبت‌ها ({pastAppointments.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {pastAppointments.map((appointment: Appointment) => {
                    const ConsultationIcon = getConsultationIcon(appointment.consultationType);
                    const otherParty = appointment.userRole === 'consultant' 
                      ? appointment.client 
                      : appointment.consultant;

                    return (
                      <Card key={appointment.id} className="opacity-75">
                        <CardHeader className="pb-3">
                          <Badge className={getStatusColor(appointment.status)}>
                            {getStatusText(appointment.status)}
                          </Badge>
                        </CardHeader>
                        
                        <CardContent className="space-y-3">
                          <div className="flex items-center space-x-3 rtl:space-x-reverse">
                            <img
                              src={otherParty?.profileImageUrl || "/api/placeholder/40/40"}
                              alt={`${otherParty?.firstName} ${otherParty?.lastName}`}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <div>
                              <p className="text-sm font-medium">
                                {otherParty?.firstName} {otherParty?.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {appointment.userRole === 'consultant' ? 'مراجعه‌کننده' : 'مشاور'}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1 text-xs">
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 ml-1" />
                              {formatDate(appointment.date)}
                            </div>
                            <div className="flex items-center">
                              <ConsultationIcon className="w-3 h-3 ml-1" />
                              {appointment.consultationType === 'video' ? 'ویدیو' : 
                               appointment.consultationType === 'audio' ? 'صوتی' : 'متنی'}
                            </div>
                          </div>

                          {appointment.cancelledReason && (
                            <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                              <strong>دلیل لغو:</strong> {appointment.cancelledReason}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Reschedule Dialog */}
      <RescheduleDialog />
    </div>
  );
}