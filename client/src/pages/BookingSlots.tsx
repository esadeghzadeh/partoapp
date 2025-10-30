import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, ArrowRight, User, Video, Phone, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/Navigation";

export default function BookingSlots() {
  const { consultantId } = useParams<{ consultantId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("video");
  const [selectedMonth, setSelectedMonth] = useState<string>("6"); 
  const [selectedYear, setSelectedYear] = useState<string>("1404");

  // Get consultation type from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const consultationType = urlParams.get('type') || 'video';
  const rescheduleId = urlParams.get('reschedule');
  const isRescheduling = !!rescheduleId;

  // Persian months for date selector
  const persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ];

  // Days of week in Persian and English
  const persianDays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
  const englishDays = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

  // Convert selected date to Persian format for display
  const formatPersianDateFromSelection = (dateStr: string) => {
    if (!dateStr || !selectedMonth || !selectedYear) return '';
    
    // Extract day from the gregorian date
    const gregorianDate = new Date(dateStr);
    const gregorianDay = gregorianDate.getDate();
    
    // Find the corresponding Persian day by counting from start of month
    const monthIndex = parseInt(selectedMonth) - 1;
    let daysInMonth = 30;
    if (monthIndex >= 6 && monthIndex < 11) {
      daysInMonth = 29;
    } else if (monthIndex === 11) {
      const year = parseInt(selectedYear);
      const isLeapYear = ((year - 979) * 682) % 1029 < 682;
      daysInMonth = isLeapYear ? 30 : 29;
    }
    
    // Calculate Persian day based on the position in the generated schedule
    const firstDate = new Date(parseInt(selectedYear) + 621, monthIndex, 1);
    const startDayOfWeek = firstDate.getDay();
    const dayIndexMap = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 0 };
    const startPersianDay = (dayIndexMap as any)[startDayOfWeek];
    
    // Find the Persian day number from our schedule
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(parseInt(selectedYear) + 621, monthIndex, day);
      if (currentDate.toISOString().split('T')[0] === dateStr) {
        // Format: YYYY/MM/DD
        const monthPadded = selectedMonth.padStart(2, '0');
        const dayPadded = day.toString().padStart(2, '0');
        return `${selectedYear}/${monthPadded}/${dayPadded}`;
      }
    }
    
    return '';
  };

  // Fetch consultant details
  const { data: consultant, isLoading: consultantLoading } = useQuery({
    queryKey: [`/api/consultants/${consultantId}`],
    enabled: !!consultantId,
  });

  // Fetch pricing settings
  const { data: pricing } = useQuery({
    queryKey: ['/api/settings'],
  });

  // Fetch consultant's actual schedule
  const { data: consultantSchedule } = useQuery({
    queryKey: [`/api/consultants/${consultantId}`],
    enabled: !!consultantId,
  });

  // Fetch available slots
  const { data: slots = [], isLoading: slotsLoading } = useQuery({
    queryKey: [`/api/consultants/${consultantId}/available-slots`],
    enabled: !!consultantId,
  });

  // Fetch booked slots to prevent double booking
  const { data: bookedSlots = [] } = useQuery({
    queryKey: [`/api/consultants/${consultantId}/booked-slots`],
    enabled: !!consultantId,
  });

  // Get price based on consultation type
  const getPrice = (type: string) => {
    if (!pricing) {
      // Default fallback prices from admin settings - match admin panel
      return type === 'video' ? 650000 : type === 'audio' ? 600000 : 550000;
    }
    
    switch (type) {
      case 'video':
        return (pricing as any).videoPricing || (pricing as any).videoPrice || 650000;
      case 'audio':
        return (pricing as any).audioPricing || (pricing as any).audioPrice || 600000;
      case 'text':
      case 'chat':
        return (pricing as any).textPricing || (pricing as any).textPrice || 550000;
      default:
        return (pricing as any).videoPricing || (pricing as any).videoPrice || 650000;
    }
  };

  // Get consultation type info
  const getConsultationInfo = (type: string) => {
    switch (type) {
      case 'video':
        return {
          icon: Video,
          title: 'مشاوره ویدیویی',
          description: 'مشاوره تصویری و صوتی آنلاین',
          color: 'text-blue-500'
        };
      case 'audio':
        return {
          icon: Phone,
          title: 'مشاوره صوتی',
          description: 'مشاوره صوتی آنلاین',
          color: 'text-green-500'
        };
      case 'text':
      case 'chat':
        return {
          icon: MessageSquare,
          title: 'مشاوره متنی',
          description: 'مشاوره از طریق پیام متنی',
          color: 'text-purple-500'
        };
      default:
        return {
          icon: Video,
          title: 'مشاوره ویدیویی',
          description: 'مشاوره تصویری و صوتی آنلاین',
          color: 'text-blue-500'
        };
    }
  };

  // Group slots by date
  const groupedSlots = (slots as any[]).reduce((acc: any, slot: any) => {
    if (!acc[slot.date]) {
      acc[slot.date] = [];
    }
    acc[slot.date].push(slot);
    return acc;
  }, {});

  // Create a set of booked slots for quick lookup
  const bookedSlotsSet = new Set(
    (bookedSlots as any[]).map((slot: any) => `${slot.date}_${slot.timeSlot}`)
  );

  // Check if a slot is booked
  const isSlotBooked = (date: string, timeSlot: string) => {
    return bookedSlotsSet.has(`${date}_${timeSlot}`);
  };

  // Get consultant's scheduled days and time slots for selected month/year  
  const getScheduledDays = () => {
    if (!selectedMonth || !selectedYear) {
      return [];
    }

    try {
      let scheduleData;

      // Try to get custom schedule from consultant
      if ((consultantSchedule as any)?.availableHours) {
        try {
          const rawSchedule = (consultantSchedule as any).availableHours;
          
          // Handle both string and object cases
          if (typeof rawSchedule === 'string') {
            scheduleData = JSON.parse(rawSchedule);
          } else {
            scheduleData = rawSchedule;
          }
          
          // Check if the schedule is for the selected month/year (only for custom schedules)
          if (scheduleData.month && scheduleData.year && 
              (scheduleData.month !== parseInt(selectedMonth) || scheduleData.year !== parseInt(selectedYear))) {
            scheduleData = null; // Fall back to default schedule
          }
        } catch (error) {
          console.error('Error parsing schedule data:', error);
          scheduleData = null;
        }
      }

      // If no custom schedule or month/year mismatch, return empty schedule
      if (!scheduleData || !scheduleData.schedule || !scheduleData.timeSlots) {
        // مشاور برای این ماه schedule تنظیم نکرده - هیچ وقتی در دسترس نیست
        return [];
      }

      const scheduledDays = [];
      const monthIndex = parseInt(selectedMonth) - 1;
      
      // Get days in the selected month
      let daysInMonth = 30;
      if (monthIndex >= 6 && monthIndex < 11) {
        daysInMonth = 29;
      } else if (monthIndex === 11) {
        const year = parseInt(selectedYear);
        const isLeapYear = ((year - 979) * 682) % 1029 < 682;
        daysInMonth = isLeapYear ? 30 : 29;
      }

      // Generate calendar layout with days of week headers
      const firstDate = new Date(parseInt(selectedYear) + 621, monthIndex, 1);
      const startDayOfWeek = firstDate.getDay();
      
      // Map Gregorian day of week to Persian day of week index
      const dayIndexMap = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 0 };
      
      for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(parseInt(selectedYear) + 621, monthIndex, day);
        const dateStr = currentDate.toISOString().split('T')[0];
        const dayOfWeek = currentDate.getDay();
        const persianDayIndex = (dayIndexMap as any)[dayOfWeek];
        const dayKey = englishDays[persianDayIndex];
        const persianDayName = persianDays[persianDayIndex];
        
        // Check if consultant has scheduled this day
        const isDayActive = scheduleData.schedule && (scheduleData.schedule as any)[dayKey];
        const timeSlots = scheduleData.timeSlots && (scheduleData.timeSlots as any)[dayKey] ? (scheduleData.timeSlots as any)[dayKey] : [];
        
        if (isDayActive && timeSlots.length > 0) {
          scheduledDays.push({
            date: dateStr,
            dayNumber: day.toString(),
            dayName: persianDayName,
            dayKey: dayKey,
            timeSlots: timeSlots,
            persianDayIndex
          });
        }
      }
      
      return scheduledDays;
    } catch (error) {
      console.error('Error parsing consultant schedule:', error);
      return [];
    }
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: "اطلاعات ناکافی",
        description: "لطفاً زمان مورد نظر خود را انتخاب کنید.",
        variant: "destructive",
      });
      return;
    }

    // Check if the selected slot is already booked
    if (isSlotBooked(selectedDate, selectedTime)) {
      toast({
        title: "زمان رزرو شده",
        description: "این زمان قبلاً رزرو شده است. لطفاً زمان دیگری انتخاب کنید.",
        variant: "destructive",
      });
      return;
    }

    const newPrice = getPrice(consultationType);
    
    // Check if user is authenticated before proceeding
    if (!isAuthenticated || !user) {
      toast({
        title: "نیاز به احراز هویت",
        description: "برای ادامه فرآیند، لطفاً شماره موبایل خود را وارد کنید.",
        variant: "default",
      });
      
      const bookingData = {
        consultantId,
        date: selectedDate,
        timeSlot: selectedTime,
        consultationType: consultationType,
        price: newPrice,
        persianDate: formatPersianDateFromSelection(selectedDate),
      };
      
      localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
      localStorage.setItem('redirectAfterLogin', '/checkout');
      localStorage.setItem('userType', 'client');
      setLocation('/checkout');
      return;
    }
    
    // Normal booking flow
    const bookingData = {
      consultantId,
      date: selectedDate,
      timeSlot: selectedTime,
      consultationType: consultationType,
      price: newPrice,
      persianDate: formatPersianDateFromSelection(selectedDate),
    };
    
    localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
    setLocation('/checkout');
  };

  if (consultantLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!consultant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">مشاور یافت نشد</h2>
          <Button onClick={() => setLocation('/all-doctors')}>
            بازگشت به لیست مشاوران
          </Button>
        </div>
      </div>
    );
  }

  const consultationInfo = getConsultationInfo(consultationType);
  const price = getPrice(consultationType);
  const Icon = consultationInfo.icon;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Date and Time Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Consultant Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 ml-2" />
                  {(consultant as any).firstName} {(consultant as any).lastName}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center mb-4">
                  <Icon className={`w-6 h-6 ml-3 ${consultationInfo.color}`} />
                  <div>
                    <h3 className="font-semibold">{consultationInfo.title}</h3>
                    <p className="text-sm text-muted-foreground">{consultationInfo.description}</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-primary">
                  {(price / 10).toLocaleString('fa-IR')} تومان
                  <span className="text-sm font-normal text-muted-foreground mr-2">به ازای هر جلسه</span>
                </div>
              </CardContent>
            </Card>

            {/* Date Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 ml-2" />
                  انتخاب تاریخ
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Month and Year Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">انتخاب ماه</label>
                    <Select value={selectedMonth} onValueChange={(value) => {
                      setSelectedMonth(value);
                      setSelectedDate("");
                      setSelectedTime("");
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="ماه را انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        {persianMonths.map((month, index) => (
                          <SelectItem key={index} value={`${index + 1}`}>
                            {month}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">انتخاب سال</label>
                    <Select value={selectedYear} onValueChange={(value) => {
                      setSelectedYear(value);
                      setSelectedDate("");
                      setSelectedTime("");
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="سال را انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1404">1404</SelectItem>
                        <SelectItem value="1405">1405</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {slotsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-gray-500 mt-2">در حال بارگذاری زمان‌های در دسترس...</p>
                  </div>
                ) : selectedMonth && selectedYear ? (
                  <div>
                    <label className="block text-sm font-medium mb-3">انتخاب روز</label>
                    
                    {/* Days of week header */}
                    <div className="grid grid-cols-7 gap-2 mb-3">
                      {persianDays.map((dayName, index) => (
                        <div
                          key={index}
                          className="text-center text-sm font-medium text-gray-600 py-2 bg-gray-50 rounded"
                        >
                          {dayName}
                        </div>
                      ))}
                    </div>
                    
                    {/* Calendar grid with scheduled days */}
                    <div className="max-h-80 overflow-y-auto">
                      {(() => {
                        const scheduledDays = getScheduledDays();
                        
                        if (scheduledDays.length === 0) {
                          return (
                            <div className="text-center py-8 text-gray-500">
                              مشاور برای این ماه برنامه‌ای تنظیم نکرده است
                            </div>
                          );
                        }

                        // Create calendar grid
                        const monthIndex = parseInt(selectedMonth) - 1;
                        let daysInMonth = 30;
                        if (monthIndex >= 6 && monthIndex < 11) {
                          daysInMonth = 29;
                        } else if (monthIndex === 11) {
                          const year = parseInt(selectedYear);
                          const isLeapYear = ((year - 979) * 682) % 1029 < 682;
                          daysInMonth = isLeapYear ? 30 : 29;
                        }

                        // Generate calendar layout
                        const firstDate = new Date(parseInt(selectedYear) + 621, monthIndex, 1);
                        const startDayOfWeek = firstDate.getDay();
                        const dayIndexMap = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 0 };
                        const startPersianDay = (dayIndexMap as any)[startDayOfWeek];

                        const calendarCells = [];
                        
                        // Add empty cells for days before the first day of the month
                        for (let i = 0; i < startPersianDay; i++) {
                          calendarCells.push(
                            <div key={`empty-${i}`} className="h-12"></div>
                          );
                        }
                        
                        // Add days of the month
                        for (let day = 1; day <= daysInMonth; day++) {
                          const currentDate = new Date(parseInt(selectedYear) + 621, monthIndex, day);
                          const dateStr = currentDate.toISOString().split('T')[0];
                          const dayOfWeek = currentDate.getDay();
                          const persianDayIndex = (dayIndexMap as any)[dayOfWeek];
                          const dayKey = englishDays[persianDayIndex];
                          
                          // Find if this day has schedule
                          const daySchedule = scheduledDays.find((scheduleDay: any) => scheduleDay.date === dateStr);
                          
                          calendarCells.push(
                            <div key={day} className="h-12">
                              {daySchedule ? (
                                <Button
                                  variant={selectedDate === dateStr ? "default" : "outline"}
                                  onClick={() => {
                                    setSelectedDate(dateStr);
                                    setSelectedTime("");
                                  }}
                                  className="w-full h-full text-sm"
                                >
                                  <div className="text-center">
                                    <div className="font-semibold">{day}</div>
                                    <div className="text-xs text-green-600">{daySchedule.timeSlots.length}</div>
                                  </div>
                                </Button>
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                                  {day}
                                </div>
                              )}
                            </div>
                          );
                        }

                        return (
                          <div className="grid grid-cols-7 gap-2">
                            {calendarCells}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    لطفاً ابتدا ماه و سال را انتخاب کنید
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Time Selection */}
            {selectedDate && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="w-5 h-5 ml-2" />
                    انتخاب ساعت
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const scheduledDays = getScheduledDays();
                    const selectedDay = scheduledDays.find((day: any) => day.date === selectedDate);
                    
                    if (!selectedDay || !selectedDay.timeSlots || selectedDay.timeSlots.length === 0) {
                      return (
                        <div className="text-center py-8 text-gray-500">
                          برای این روز زمان‌های در دسترسی وجود ندارد
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                        {selectedDay.timeSlots.map((timeSlot: string) => {
                          const slotIsBooked = isSlotBooked(selectedDate, timeSlot);
                          return (
                            <Button
                              key={timeSlot}
                              variant={selectedTime === timeSlot ? "default" : "outline"}
                              onClick={() => {
                                if (!slotIsBooked) {
                                  setSelectedTime(timeSlot);
                                } else {
                                  toast({
                                    title: "زمان رزرو شده",
                                    description: "این زمان قبلاً رزرو شده است.",
                                    variant: "destructive",
                                  });
                                }
                              }}
                              disabled={slotIsBooked}
                              className={`h-12 ${
                                slotIsBooked 
                                  ? 'bg-red-100 text-red-800 cursor-not-allowed border-red-300 hover:bg-red-100' 
                                  : ''
                              }`}
                            >
                              {timeSlot}
                              {slotIsBooked && (
                                <span className="mr-1 text-xs">(رزرو شده)</span>
                              )}
                            </Button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Booking Summary */}
          <div className="space-y-6">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>خلاصه رزرو</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">مشاور:</span>
                  <span className="font-semibold">{(consultant as any).firstName} {(consultant as any).lastName}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">نوع مشاوره:</span>
                  <span className="font-semibold">{consultationInfo.title}</span>
                </div>

                {selectedDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">تاریخ:</span>
                    <span className="font-semibold">
                      {formatPersianDateFromSelection(selectedDate)}
                    </span>
                  </div>
                )}

                {selectedTime && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">ساعت:</span>
                    <span className="font-semibold">{selectedTime}</span>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between text-lg font-bold">
                    <span>مجموع:</span>
                    <span>{(price / 10).toLocaleString('fa-IR')} تومان</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  disabled={!selectedDate || !selectedTime}
                  onClick={handleBooking}
                  data-testid="button-checkout"
                >
                  تایید و پرداخت
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  با تایید رزرو، قوانین و شرایط سایت را می‌پذیرید.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}