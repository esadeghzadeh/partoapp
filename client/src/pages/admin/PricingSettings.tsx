import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Video, Phone, MessageSquare, Save } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import AdminNavigation from "@/components/admin/AdminNavigation";

export default function PricingSettings() {
  const { toast } = useToast();
  
  // Fetch current pricing settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/admin/pricing-settings'],
  });

  const [formData, setFormData] = useState({
    videoPrice: settings?.videoPrice || '',
    audioPrice: settings?.audioPrice || '',
    textPrice: settings?.textPrice || '',
  });

  // Update form data when settings load
  useState(() => {
    if (settings) {
      setFormData({
        videoPrice: settings.videoPrice || '',
        audioPrice: settings.audioPrice || '',
        textPrice: settings.textPrice || '',
      });
    }
  });

  const updatePricing = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('PUT', '/api/admin/pricing-settings', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pricing-settings'] });
      toast({
        title: "موفقیت",
        description: "تنظیمات تعرفه با موفقیت به‌روزرسانی شد",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی تنظیمات تعرفه",
        variant: "destructive",
      });
    }
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePricing.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <AdminNavigation />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <AdminNavigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">تنظیمات تعرفه پلتفرم</CardTitle>
            <p className="text-gray-600">
              تعرفه‌های مشاوره برای همه مشاوران پلتفرم را تنظیم کنید
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Video Consultation Price */}
              <div className="space-y-2">
                <Label htmlFor="videoPrice" className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-blue-600" />
                  تعرفه مشاوره تصویری (تومان)
                </Label>
                <Input
                  id="videoPrice"
                  type="number"
                  value={formData.videoPrice}
                  onChange={(e) => handleInputChange('videoPrice', e.target.value)}
                  placeholder="مثال: 250000"
                  className="text-right"
                />
                <p className="text-sm text-gray-500">هر جلسه ۴۵ دقیقه‌ای</p>
              </div>

              {/* Audio Consultation Price */}
              <div className="space-y-2">
                <Label htmlFor="audioPrice" className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-600" />
                  تعرفه مشاوره صوتی (تومان)
                </Label>
                <Input
                  id="audioPrice"
                  type="number"
                  value={formData.audioPrice}
                  onChange={(e) => handleInputChange('audioPrice', e.target.value)}
                  placeholder="مثال: 200000"
                  className="text-right"
                />
                <p className="text-sm text-gray-500">هر جلسه ۴۵ دقیقه‌ای</p>
              </div>

              {/* Text Consultation Price */}
              <div className="space-y-2">
                <Label htmlFor="textPrice" className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                  تعرفه مشاوره متنی (تومان)
                </Label>
                <Input
                  id="textPrice"
                  type="number"
                  value={formData.textPrice}
                  onChange={(e) => handleInputChange('textPrice', e.target.value)}
                  placeholder="مثال: 150000"
                  className="text-right"
                />
                <p className="text-sm text-gray-500">هر جلسه ۶۰ دقیقه‌ای</p>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={updatePricing.isPending}
                  className="flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {updatePricing.isPending ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                </Button>
              </div>
            </form>

            {/* Current Settings Display */}
            {settings && (
              <div className="mt-8 pt-6 border-t">
                <h3 className="text-lg font-semibold mb-4">تنظیمات فعلی</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Video className="w-4 h-4 text-blue-600" />
                      <span>مشاوره تصویری</span>
                    </div>
                    <span className="font-bold">
                      {settings.videoPrice ? `${settings.videoPrice.toLocaleString()} تومان` : 'تعریف نشده'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-green-600" />
                      <span>مشاوره صوتی</span>
                    </div>
                    <span className="font-bold">
                      {settings.audioPrice ? `${settings.audioPrice.toLocaleString()} تومان` : 'تعریف نشده'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-purple-600" />
                      <span>مشاوره متنی</span>
                    </div>
                    <span className="font-bold">
                      {settings.textPrice ? `${settings.textPrice.toLocaleString()} تومان` : 'تعریف نشده'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}