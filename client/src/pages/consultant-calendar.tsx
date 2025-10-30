import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Save, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ConsultantNavigation from "@/components/ConsultantNavigation";

export default function ConsultantCalendar() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State for scheduling
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('1404'); // Default to Persian year 1404
  const [consultationDuration, setConsultationDuration] = useState('30'); // Default to 30 minutes
  const [activeDays, setActiveDays] = useState<{[key: string]: boolean}>({});
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<{[key: string]: string[]}>({});
  
  // Get consultant profile data
  const { data: consultantData, isLoading: isLoadingConsultant } = useQuery({
    queryKey: ['/api/consultant/profile'],
    enabled: !!user,
    retry: false
  });

  // Get consultant schedule data
  const { data: scheduleResponse, isLoading: isLoadingSchedule } = useQuery({
    queryKey: ['/api/consultant/schedule'],
    enabled: !!user,
    retry: false
  });
  
  // Load existing schedule data
  React.useEffect(() => {
    if (scheduleResponse?.scheduleData) {
      const data = scheduleResponse.scheduleData;
      
      if (data.month) setSelectedMonth(data.month.toString());
      if (data.year) setSelectedYear(data.year.toString());
      if (data.consultationDuration) setConsultationDuration(data.consultationDuration.toString());
      if (data.schedule) setActiveDays(data.schedule);
      if (data.timeSlots) setSelectedTimeSlots(data.timeSlots);
    }
  }, [scheduleResponse]);

  // Generate time slots based on consultation duration
  const generateTimeSlots = () => {
    const duration = parseInt(consultationDuration);
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += duration) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  // Re-generate time slots when consultation duration changes
  const timeSlots = generateTimeSlots();
  
  const persianDays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
  const englishDays = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

  const persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ];

  // Handle day toggle
  const handleDayToggle = (dayIndex: number, enabled: boolean) => {
    const dayKey = englishDays[dayIndex];
    setActiveDays(prev => ({
      ...prev,
      [dayKey]: enabled
    }));
    
    // Clear time slots if day is disabled
    if (!enabled) {
      setSelectedTimeSlots(prev => ({
        ...prev,
        [dayKey]: []
      }));
    }
  };

  // Clear time slots when consultation duration changes
  const handleDurationChange = (newDuration: string) => {
    setConsultationDuration(newDuration);
    // Clear all selected time slots when duration changes
    setSelectedTimeSlots({});
  };

  // Handle time slot selection
  const handleTimeSlotClick = (dayKey: string, timeSlot: string) => {
    setSelectedTimeSlots(prev => {
      const daySlots = prev[dayKey] || [];
      const isSelected = daySlots.includes(timeSlot);
      
      return {
        ...prev,
        [dayKey]: isSelected 
          ? daySlots.filter(slot => slot !== timeSlot)
          : [...daySlots, timeSlot].sort()
      };
    });
  };

  // Save schedule mutation
  const saveScheduleMutation = useMutation({
    mutationFn: async (scheduleData: any) => {
      return apiRequest('POST', '/api/consultant/schedule', scheduleData);
    },
    onSuccess: () => {
      toast({
        title: "موفقیت",
        description: "برنامه کاری با موفقیت ذخیره شد"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/consultant/profile'] });
    },
    onError: (error: any) => {
      toast({
        title: "خطا",
        description: "خطا در ذخیره برنامه کاری",
        variant: "destructive"
      });
    }
  });

  // Handle save
  const handleSave = () => {
    if (!selectedMonth || !selectedYear) {
      toast({
        title: "خطا",
        description: "لطفاً ماه و سال را انتخاب کنید",
        variant: "destructive"
      });
      return;
    }

    const scheduleData = {
      month: parseInt(selectedMonth),
      year: parseInt(selectedYear),
      consultationDuration: parseInt(consultationDuration),
      schedule: activeDays,
      timeSlots: selectedTimeSlots
    };

    saveScheduleMutation.mutate(scheduleData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ساعات کاری</h1>
          <p className="text-gray-600">تنظیم ساعات کاری و زمان‌های در دسترس برای نوبت‌گیری</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              برنامه کاری هفتگی
            </CardTitle>
            <CardDescription>
              ماه، روز و ساعات مورد نظر خود را انتخاب کنید
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Month, Year, and Duration Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">انتخاب ماه</label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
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
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="سال را انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1404">1404</SelectItem>
                    <SelectItem value="1405">1405</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">انتخاب بازه مشاوره</label>
                <Select value={consultationDuration} onValueChange={handleDurationChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="بازه زمانی" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 دقیقه</SelectItem>
                    <SelectItem value="30">30 دقیقه</SelectItem>
                    <SelectItem value="45">45 دقیقه</SelectItem>
                    <SelectItem value="60">60 دقیقه</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Days and Time Slots */}
            <div className="space-y-4">
              {persianDays.map((dayName, index) => {
                const dayKey = englishDays[index];
                const isDayActive = activeDays[dayKey] || false;
                const dayTimeSlots = selectedTimeSlots[dayKey] || [];
                
                return (
                  <div key={dayKey} className="border rounded-lg p-4">
                    <div className="flex items-center gap-4 mb-4">
                      <Switch
                        checked={isDayActive}
                        onCheckedChange={(checked) => handleDayToggle(index, checked)}
                        data-testid={`switch-${dayKey}`}
                      />
                      <span className="font-medium">{dayName}</span>
                      {isDayActive && (
                        <Badge variant="secondary">
                          بازه زمانی: {dayTimeSlots.length}
                        </Badge>
                      )}
                    </div>
                    
                    {isDayActive && (
                      <div className="grid grid-cols-8 gap-2 mt-4">
                        {timeSlots.map(timeSlot => {
                          const isSelected = dayTimeSlots.includes(timeSlot);
                          return (
                            <Button
                              key={timeSlot}
                              variant={isSelected ? "default" : "outline"}
                              size="sm"
                              className={`text-xs ${isSelected ? 'bg-green-500 hover:bg-green-600 border-green-500' : ''}`}
                              onClick={() => handleTimeSlotClick(dayKey, timeSlot)}
                              data-testid={`timeslot-${dayKey}-${timeSlot}`}
                            >
                              {timeSlot}
                            </Button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4">
              <Button 
                onClick={handleSave}
                disabled={saveScheduleMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="button-save-schedule"
              >
                <Save className="w-4 h-4 mr-2" />
                {saveScheduleMutation.isPending ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}