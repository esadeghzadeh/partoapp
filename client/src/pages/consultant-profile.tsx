import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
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
  FileText
} from "lucide-react";

export default function ConsultantProfile() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    // Load consultant data from registration
    const applicationData = localStorage.getItem('consultantApplicationData');
    if (applicationData) {
      try {
        const data = JSON.parse(applicationData);
        setProfileData(data);
      } catch (e) {
        console.error('Error loading profile data:', e);
      }
    }
  }, []);

  const handleSave = () => {
    // Save updated profile data
    localStorage.setItem('consultantApplicationData', JSON.stringify(profileData));
    setIsEditing(false);
    
    toast({
      title: "پروفایل به‌روزرسانی شد",
      description: "اطلاعات پروفایل با موفقیت ذخیره شد"
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setProfileData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-500">اطلاعات پروفایل یافت نشد</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">پروفایل من</h1>
            <p className="text-gray-600">مدیریت اطلاعات شخصی و حرفه‌ای</p>
          </div>
          <Button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className={isEditing ? "bg-green-600 hover:bg-green-700" : ""}
            data-testid={isEditing ? "button-save-profile" : "button-edit-profile"}
          >
            {isEditing ? (
              <>
                <Save className="w-4 h-4 mr-2" />
                ذخیره تغییرات
              </>
            ) : (
              <>
                <Edit className="w-4 h-4 mr-2" />
                ویرایش پروفایل
              </>
            )}
          </Button>
        </div>

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              اطلاعات شخصی
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                <Camera className="w-8 h-8 text-gray-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{profileData.firstName} {profileData.lastName}</h3>
                <p className="text-gray-600">{profileData.specialization || 'متخصص روانشناسی'}</p>
                <Badge variant="secondary" className="mt-1">
                  {profileData.degree} - {profileData.university}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">نام</Label>
                {isEditing ? (
                  <Input
                    id="firstName"
                    value={profileData.firstName || ''}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    data-testid="input-edit-first-name"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.firstName}</p>
                )}
              </div>
              <div>
                <Label htmlFor="lastName">نام خانوادگی</Label>
                {isEditing ? (
                  <Input
                    id="lastName"
                    value={profileData.lastName || ''}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    data-testid="input-edit-last-name"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.lastName}</p>
                )}
              </div>
              <div>
                <Label htmlFor="nationalId">کد ملی</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.nationalId}</p>
              </div>
              <div>
                <Label htmlFor="birthDate">تاریخ تولد</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.birthDate}</p>
              </div>
              <div>
                <Label htmlFor="gender">جنسیت</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.gender === 'male' ? 'مرد' : 'زن'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              اطلاعات تماس
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phoneNumber">شماره موبایل</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.phoneNumber}</p>
              </div>
              <div>
                <Label htmlFor="email">ایمیل</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    data-testid="input-edit-email"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.email}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address">آدرس</Label>
                {isEditing ? (
                  <Textarea
                    id="address"
                    value={profileData.address || ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    data-testid="input-edit-address"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded min-h-[60px]">{profileData.address}</p>
                )}
              </div>
              <div>
                <Label htmlFor="city">شهر</Label>
                {isEditing ? (
                  <Input
                    id="city"
                    value={profileData.city || ''}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    data-testid="input-edit-city"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.city}</p>
                )}
              </div>
              <div>
                <Label htmlFor="province">استان</Label>
                {isEditing ? (
                  <Input
                    id="province"
                    value={profileData.province || ''}
                    onChange={(e) => handleInputChange('province', e.target.value)}
                    data-testid="input-edit-province"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.province}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Educational Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5" />
              اطلاعات تحصیلی
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="degree">مدرک تحصیلی</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.degree}</p>
              </div>
              <div>
                <Label htmlFor="university">دانشگاه</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.university}</p>
              </div>
              <div>
                <Label htmlFor="graduationYear">سال فارغ التحصیلی</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.graduationYear}</p>
              </div>
              <div>
                <Label htmlFor="specialization">رشته تحصیلی</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.specialization}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              اطلاعات حرفه‌ای
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="licenseNumber">شماره پروانه</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.licenseNumber}</p>
              </div>
              <div>
                <Label htmlFor="licenseIssueDate">تاریخ صدور پروانه</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.licenseIssueDate}</p>
              </div>
              <div>
                <Label htmlFor="workExperience">سابقه کاری</Label>
                <p className="p-2 bg-gray-50 rounded">{profileData.workExperience} سال</p>
              </div>
              <div>
                <Label htmlFor="consultationFee">تعرفه مشاوره</Label>
                {isEditing ? (
                  <Input
                    id="consultationFee"
                    type="number"
                    value={profileData.consultationFee || ''}
                    onChange={(e) => handleInputChange('consultationFee', e.target.value)}
                    data-testid="input-edit-consultation-fee"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.consultationFee} تومان</p>
                )}
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="availableHours">ساعات در دسترس</Label>
                {isEditing ? (
                  <Input
                    id="availableHours"
                    value={profileData.availableHours || ''}
                    onChange={(e) => handleInputChange('availableHours', e.target.value)}
                    data-testid="input-edit-available-hours"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded">{profileData.availableHours}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="previousWorkplace">محل کار قبلی</Label>
                {isEditing ? (
                  <Textarea
                    id="previousWorkplace"
                    value={profileData.previousWorkplace || ''}
                    onChange={(e) => handleInputChange('previousWorkplace', e.target.value)}
                    data-testid="input-edit-previous-workplace"
                  />
                ) : (
                  <p className="p-2 bg-gray-50 rounded min-h-[60px]">{profileData.previousWorkplace}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Specialties */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              تخصص‌ها
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profileData.specialties?.map((specialty: string) => (
                <Badge key={specialty} variant="secondary">
                  {specialty}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bio */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              معرفی خود
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <Textarea
                value={profileData.bio || ''}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                rows={4}
                placeholder="درباره خود، تجربیات و روش‌های کاری خود بنویسید..."
                data-testid="input-edit-bio"
              />
            ) : (
              <p className="p-4 bg-gray-50 rounded min-h-[100px]">{profileData.bio}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}