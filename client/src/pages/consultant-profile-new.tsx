import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Briefcase,
  Star,
  Save,
  Edit,
  Camera,
  FileText,
  Award,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Upload
} from "lucide-react";
import ConsultantNavigation from "@/components/ConsultantNavigation";
import { ObjectUploader } from "@/components/ObjectUploader";

export default function ConsultantProfile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<any>({});

  // Load consultant profile from API
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['/api/consultant/profile'],
    retry: false,
  });

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('/api/consultant/profile', {
        method: 'PATCH',
        body: data,
      });
    },
    onSuccess: () => {
      toast({
        title: "پروفایل به‌روزرسانی شد",
        description: "تغییرات شما در انتظار تایید مدیر است",
        variant: "default",
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['/api/consultant/profile'] });
    },
    onError: (error: any) => {
      toast({
        title: "خطا",
        description: "مشکل در به‌روزرسانی پروفایل",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateProfile.mutate(editedData);
  };

  const handleInputChange = (field: string, value: any) => {
    setEditedData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEdit = () => {
    setEditedData(profileData || {});
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedData({});
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ConsultantNavigation />
        <div className="container mx-auto p-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">در حال بارگذاری پروفایل...</p>
          </div>
        </div>
      </div>
    );
  }

  const currentData = isEditing ? { ...profileData, ...editedData } : profileData;

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ConsultantNavigation />
        <div className="max-w-4xl mx-auto py-8 px-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">پروفایل یافت نشد</h3>
              <p className="text-gray-500 mb-4">لطفاً ابتدا فرم ثبت‌نام مشاور را تکمیل کنید</p>
              <Button onClick={() => window.location.href = '/consultant-registration'}>
                تکمیل ثبت‌نام
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">پروفایل من</h1>
            <p className="text-gray-600">مدیریت اطلاعات شخصی و حرفه‌ای</p>
          </div>
          <div className="flex items-center gap-3">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  لغو
                </Button>
                <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700" data-testid="button-save-profile">
                  <Save className="w-4 h-4 mr-2" />
                  ذخیره تغییرات
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)} data-testid="button-edit-profile">
                <Edit className="w-4 h-4 mr-2" />
                ویرایش پروفایل
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="relative inline-block mb-4">
                  <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto">
                    <User className="w-16 h-16 text-white" />
                  </div>
                  {isEditing && (
                    <Button size="sm" className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0">
                      <Camera className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  {profileData.firstName} {profileData.lastName}
                </h2>
                <p className="text-gray-600 mb-2">{profileData.specialization}</p>
                <Badge variant="secondary" className="mb-4">
                  {profileData.workExperience} سال تجربه
                </Badge>
                
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{profileData.phoneNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{profileData.email || 'ایمیل وارد نشده'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <GraduationCap className="w-4 h-4" />
                    <span>{profileData.university}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Award className="w-4 h-4" />
                    <span>کد نظام: {profileData.licenseNumber}</span>
                  </div>
                </div>

                {/* Rating */}
                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">4.8</span>
                  </div>
                  <p className="text-xs text-gray-500">بر اساس 23 نظر</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">آمار فعالیت</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">کل جلسات</span>
                  <span className="font-semibold">145</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">مراجعان فعال</span>
                  <span className="font-semibold">32</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">نرخ موفقیت</span>
                  <span className="font-semibold">94%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">پاسخ‌گویی</span>
                  <span className="font-semibold">2.4 ساعت</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  اطلاعات شخصی
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="firstName">نام</Label>
                    <Input
                      id="firstName"
                      value={profileData.firstName || ''}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">نام خانوادگی</Label>
                    <Input
                      id="lastName"
                      value={profileData.lastName || ''}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-last-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phoneNumber">شماره تماس</Label>
                    <Input
                      id="phoneNumber"
                      value={profileData.phoneNumber || ''}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">ایمیل</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="birthDate">تاریخ تولد</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={profileData.birthDate || ''}
                      onChange={(e) => handleInputChange('birthDate', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-birth-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gender">جنسیت</Label>
                    <select
                      id="gender"
                      value={profileData.gender || ''}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      disabled={!isEditing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 disabled:bg-gray-50"
                      data-testid="select-gender"
                    >
                      <option value="">انتخاب کنید</option>
                      <option value="male">مرد</option>
                      <option value="female">زن</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6">
                  <Label htmlFor="address">آدرس</Label>
                  <Textarea
                    id="address"
                    value={profileData.address || ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    disabled={!isEditing}
                    rows={3}
                    data-testid="textarea-address"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Professional Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  اطلاعات حرفه‌ای
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="specialization">تخصص اصلی</Label>
                    <Input
                      id="specialization"
                      value={profileData.specialization || ''}
                      onChange={(e) => handleInputChange('specialization', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-specialization"
                    />
                  </div>
                  <div>
                    <Label htmlFor="degree">مدرک تحصیلی</Label>
                    <Input
                      id="degree"
                      value={profileData.degree || ''}
                      onChange={(e) => handleInputChange('degree', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-degree"
                    />
                  </div>
                  <div>
                    <Label htmlFor="university">دانشگاه</Label>
                    <Input
                      id="university"
                      value={profileData.university || ''}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-university"
                    />
                  </div>
                  <div>
                    <Label htmlFor="graduationYear">سال فارغ‌التحصیلی</Label>
                    <Input
                      id="graduationYear"
                      type="number"
                      value={profileData.graduationYear || ''}
                      onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-graduation-year"
                    />
                  </div>
                  <div>
                    <Label htmlFor="licenseNumber">شماره پروانه</Label>
                    <Input
                      id="licenseNumber"
                      value={profileData.licenseNumber || ''}
                      onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-license"
                    />
                  </div>
                  <div>
                    <Label htmlFor="workExperience">سال‌های تجربه</Label>
                    <Input
                      id="workExperience"
                      type="number"
                      value={profileData.workExperience || ''}
                      onChange={(e) => handleInputChange('workExperience', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-experience"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <Label htmlFor="bio">درباره من</Label>
                  <Textarea
                    id="bio"
                    value={profileData.bio || ''}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    disabled={!isEditing}
                    rows={4}
                    placeholder="در این قسمت می‌توانید درباره تجربیات، روش‌های درمانی و رویکرد حرفه‌ای خود بنویسید..."
                    data-testid="textarea-bio"
                  />
                </div>

                <div className="mt-6">
                  <Label htmlFor="specialties">زمینه‌های تخصصی</Label>
                  <Textarea
                    id="specialties"
                    value={Array.isArray(profileData.specialties) ? profileData.specialties.join(', ') : profileData.specialties || ''}
                    onChange={(e) => handleInputChange('specialties', e.target.value.split(', '))}
                    disabled={!isEditing}
                    rows={3}
                    placeholder="مثال: اضطراب اجتماعی، افسردگی، درمان زوج‌ها"
                    data-testid="textarea-specialties"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Working Hours */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  ساعات کاری
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">روزهای کاری</h4>
                    <p className="text-sm text-gray-600">شنبه تا پنج‌شنبه</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">ساعات کاری</h4>
                    <p className="text-sm text-gray-600">08:00 - 16:00</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => window.location.href = '/consultant-calendar'}
                  data-testid="button-edit-working-hours"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  ویرایش ساعات کاری
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}