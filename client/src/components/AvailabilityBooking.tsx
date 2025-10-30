import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface TimeSlot {
  time: string;
  available: boolean;
  consultantId?: string;
}

interface DayAvailability {
  date: string;
  dayName: string;
  timeSlots: TimeSlot[];
}

interface AvailabilityBookingProps {
  consultantId: string;
  onBooking?: (date: string, time: string) => void;
}

export default function AvailabilityBooking({ consultantId, onBooking }: AvailabilityBookingProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<DayAvailability[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Fetch consultant's available slots from API
  const { data: consultantSlots = [] } = useQuery({
    queryKey: [`/api/consultants/${consultantId}/available-slots`],
    enabled: !!consultantId,
  });

  // Generate availability based on consultant's actual schedule
  useEffect(() => {
    const generateAvailability = () => {
      const availability: DayAvailability[] = [];
      
      // Days of week in Persian
      const persianDays = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
      const englishDays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

      // Get first and last day of current month
      const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      const today = new Date();
      
      for (let date = new Date(firstDay); date <= lastDay; date.setDate(date.getDate() + 1)) {
        // Only show dates from today onwards
        if (date < today && date.toDateString() !== today.toDateString()) {
          continue;
        }
        
        const currentDate = new Date(date);
        const dateString = currentDate.toISOString().split('T')[0];
        const dayOfWeek = currentDate.getDay();
        const dayName = persianDays[dayOfWeek];
        const englishDayName = englishDays[dayOfWeek];
        
        // Find consultant's schedule for this day from API data
        const daySchedule = consultantSlots.find((slot: any) => {
          const slotDate = new Date(slot.date).toISOString().split('T')[0];
          return slotDate === dateString;
        });
        
        let timeSlots: TimeSlot[] = [];
        
        if (daySchedule && daySchedule.timeSlots) {
          // Use actual time slots from consultant's schedule
          timeSlots = daySchedule.timeSlots.map((slot: any) => ({
            time: slot.time,
            available: slot.available !== false, // Default to available unless explicitly false
            consultantId
          }));
        } else if (consultantSlots.length === 0) {
          // Fallback: Generate default working hours if no API data yet
          const isWorkingDay = dayOfWeek !== 5; // Skip Fridays
          if (isWorkingDay) {
            const defaultHours = [
              '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
              '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
              '14:00', '14:30', '15:00', '15:30'
            ];
            timeSlots = defaultHours.map(time => ({
              time,
              available: Math.random() > 0.3, // Simulate availability
              consultantId
            }));
          }
        }

        availability.push({
          date: dateString,
          dayName,
          timeSlots
        });
      }
      
      setAvailableSlots(availability);
    };

    generateAvailability();
  }, [consultantId, currentMonth, consultantSlots]);

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(''); // Reset time selection when date changes
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
  };

  const handleBooking = () => {
    if (selectedDate && selectedTime && onBooking) {
      onBooking(selectedDate, selectedTime);
    }
  };

  const selectedDaySlots = availableSlots.find(day => day.date === selectedDate);

  return (
    <div className="space-y-6">
      {/* Month Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              انتخاب تاریخ
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                disabled={currentMonth.getMonth() === new Date().getMonth() && currentMonth.getFullYear() === new Date().getFullYear()}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-lg font-medium min-w-[100px] text-center">
                {new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' }).format(currentMonth)}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2">
            {availableSlots.map((day) => {
              const dayDate = new Date(day.date);
              const isToday = dayDate.toDateString() === new Date().toDateString();
              
              return (
                <Button
                  key={day.date}
                  variant={selectedDate === day.date ? "default" : "outline"}
                  className={`h-auto p-3 flex flex-col items-center text-xs ${
                    day.timeSlots.length === 0 ? 'opacity-50' : ''
                  } ${isToday ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => handleDateSelect(day.date)}
                  disabled={day.timeSlots.length === 0}
                  data-testid={`date-${day.date}`}
                >
                  <span className="font-medium">{day.dayName}</span>
                  <span className="text-lg font-bold">{dayDate.getDate()}</span>
                  <Badge 
                    variant={day.timeSlots.filter(slot => slot.available).length > 0 ? "default" : "secondary"} 
                    className="text-xs px-1 py-0 mt-1"
                  >
                    {day.timeSlots.filter(slot => slot.available).length}
                  </Badge>
                </Button>
              );
            })}
          </div>
          
          {availableSlots.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>در این ماه نوبت آزادی وجود ندارد</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Time Selection */}
      {selectedDate && selectedDaySlots && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              انتخاب ساعت
              <Badge variant="outline">
                {new Date(selectedDate).toLocaleDateString('fa-IR')}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDaySlots.timeSlots.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {selectedDaySlots.timeSlots.map((slot) => (
                  <Button
                    key={slot.time}
                    variant={selectedTime === slot.time ? "default" : "outline"}
                    className={`h-12 ${!slot.available ? 'opacity-50' : ''}`}
                    onClick={() => handleTimeSelect(slot.time)}
                    disabled={!slot.available}
                    data-testid={`time-${slot.time}`}
                  >
                    {slot.time}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>در این روز ساعت کاری تعریف نشده است</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Booking Confirmation */}
      {selectedDate && selectedTime && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900">نوبت انتخاب شده</h3>
                  <p className="text-green-700">
                    {new Date(selectedDate).toLocaleDateString('fa-IR')} - ساعت {selectedTime}
                  </p>
                </div>
              </div>
              <Button 
                onClick={handleBooking}
                className="bg-green-600 hover:bg-green-700"
                data-testid="button-confirm-booking"
              >
                تایید رزرو
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Booking Guidelines */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-medium text-blue-900 mb-2">راهنمای نوبت‌گیری:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• هر جلسه 60 دقیقه زمان در نظر گرفته شده است</li>
            <li>• امکان لغو و تغییر نوبت تا 24 ساعت قبل از جلسه</li>
            <li>• نوبت‌های آزاد بر اساس ساعات کاری مشاور نمایش داده می‌شود</li>
            <li>• پس از تایید، لینک جلسه از طریق پیامک ارسال خواهد شد</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}