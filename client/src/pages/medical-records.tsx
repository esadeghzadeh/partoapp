import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  FileText, 
  Heart, 
  Pill,
  AlertTriangle,
  Plus,
  Edit,
  Calendar,
  User,
  Activity
} from "lucide-react";

export default function MedicalRecords() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const { data: userProfile } = useQuery({
    queryKey: ['/api/auth/user'],
    enabled: !!user
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: "موفقیت",
        description: "پرونده پزشکی شما به‌روزرسانی شد"
      });
      setIsEditing(false);
    },
    onError: () => {
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی پرونده پزشکی",
        variant: "destructive"
      });
    }
  });

  const handleSave = (formData: FormData) => {
    const data = {
      bloodType: formData.get('bloodType'),
      allergies: formData.get('allergies'),
      medications: formData.get('medications'),
      medicalHistory: formData.get('medicalHistory'),
      mentalHealthHistory: formData.get('mentalHealthHistory'),
      currentConcerns: formData.get('currentConcerns'),
      emergencyContact: formData.get('emergencyContact')
    };
    updateProfileMutation.mutate(data);
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">پرونده پزشکی</h1>
              <p className="text-gray-600">مدیریت و مشاهده اطلاعات پزشکی شما</p>
            </div>
            <Button 
              onClick={() => setIsEditing(!isEditing)}
              disabled={updateProfileMutation.isPending}
            >
              {isEditing ? 'لغو' : 'ویرایش'}
              <Edit className="w-4 h-4 mr-2" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile */}
          <div className="lg:col-span-2">
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              handleSave(formData);
            }}>
              <Tabs defaultValue="basic" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">اطلاعات پایه</TabsTrigger>
                  <TabsTrigger value="medical">سابقه پزشکی</TabsTrigger>
                  <TabsTrigger value="mental">سلامت روان</TabsTrigger>
                  <TabsTrigger value="emergency">تماس اضطراری</TabsTrigger>
                </TabsList>

                <TabsContent value="basic">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5" />
                        اطلاعات پایه
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">نام</Label>
                          <Input
                            id="firstName"
                            defaultValue={(userProfile as any)?.firstName || ''}
                            disabled={!isEditing}
                            placeholder="نام خود را وارد کنید"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">نام خانوادگی</Label>
                          <Input
                            id="lastName"
                            defaultValue={(userProfile as any)?.lastName || ''}
                            disabled={!isEditing}
                            placeholder="نام خانوادگی خود را وارد کنید"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="bloodType">گروه خونی</Label>
                        <select 
                          id="bloodType"
                          name="bloodType"
                          className="w-full p-2 border border-gray-300 rounded-md"
                          defaultValue={(userProfile as any)?.bloodType || ''}
                          disabled={!isEditing}
                        >
                          <option value="">انتخاب گروه خونی</option>
                          {bloodTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="allergies">آلرژی‌ها</Label>
                        <Textarea
                          id="allergies"
                          name="allergies"
                          defaultValue={(userProfile as any)?.allergies || ''}
                          disabled={!isEditing}
                          placeholder="آلرژی‌های خود را ذکر کنید..."
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label htmlFor="medications">داروهای مصرفی</Label>
                        <Textarea
                          id="medications"
                          name="medications"
                          defaultValue={(userProfile as any)?.medications || ''}
                          disabled={!isEditing}
                          placeholder="داروهای فعلی خود را ذکر کنید..."
                          rows={3}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="medical">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="w-5 h-5" />
                        سابقه پزشکی
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="medicalHistory">تاریخچه پزشکی</Label>
                        <Textarea
                          id="medicalHistory"
                          name="medicalHistory"
                          defaultValue={(userProfile as any)?.medicalHistory || ''}
                          disabled={!isEditing}
                          placeholder="سابقه بیماری‌ها، جراحی‌ها و درمان‌های قبلی..."
                          rows={4}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="mental">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        سلامت روان
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="mentalHealthHistory">سابقه سلامت روان</Label>
                        <Textarea
                          id="mentalHealthHistory"
                          name="mentalHealthHistory"
                          defaultValue={(userProfile as any)?.mentalHealthHistory || ''}
                          disabled={!isEditing}
                          placeholder="سابقه مشاوره، درمان روانشناسی یا روانپزشکی..."
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label htmlFor="currentConcerns">نگرانی‌های فعلی</Label>
                        <Textarea
                          id="currentConcerns"
                          name="currentConcerns"
                          defaultValue={(userProfile as any)?.currentConcerns || ''}
                          disabled={!isEditing}
                          placeholder="مسائل و نگرانی‌های فعلی که می‌خواهید درباره آنها صحبت کنید..."
                          rows={3}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="emergency">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        اطلاعات تماس اضطراری
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="emergencyContact">مخاطب اضطراری</Label>
                        <Input
                          id="emergencyContact"
                          name="emergencyContact"
                          defaultValue={(userProfile as any)?.emergencyContact || ''}
                          disabled={!isEditing}
                          placeholder="نام و شماره تلفن مخاطب اضطراری"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {isEditing && (
                <div className="flex justify-end space-x-2 rtl:space-x-reverse mt-6">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsEditing(false)}
                  >
                    لغو
                  </Button>
                  <Button 
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                  >
                    {updateProfileMutation.isPending ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                  </Button>
                </div>
              )}
            </form>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Completion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">تکمیل پرونده</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">اطلاعات شخصی</span>
                    <Badge variant={(userProfile as any)?.firstName && (userProfile as any)?.lastName ? "default" : "outline"}>
                      {(userProfile as any)?.firstName && (userProfile as any)?.lastName ? "تکمیل" : "ناتمام"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">اطلاعات پزشکی</span>
                    <Badge variant={(userProfile as any)?.bloodType ? "default" : "outline"}>
                      {(userProfile as any)?.bloodType ? "تکمیل" : "ناتمام"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">تماس اضطراری</span>
                    <Badge variant={(userProfile as any)?.emergencyContact ? "default" : "outline"}>
                      {(userProfile as any)?.emergencyContact ? "تکمیل" : "ناتمام"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">عملیات سریع</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 ml-2" />
                  دانلود پرونده PDF
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="w-4 h-4 ml-2" />
                  رزرو نوبت جدید
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}