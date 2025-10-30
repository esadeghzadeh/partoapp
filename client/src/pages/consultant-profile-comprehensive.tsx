import { useState } from "react";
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
  Upload,
  X
} from "lucide-react";
import ConsultantNavigation from "@/components/ConsultantNavigation";
import { ObjectUploader } from "@/components/ObjectUploader";

interface ConsultantApplication {
  id: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  birthDate: string;
  phoneNumber: string;
  email: string;
  homeAddress: string;
  biography: string;
  profileImage?: string;
  field: string;
  lastDegree: string;
  graduationYear: string;
  university: string;
  workExperienceYears: string;
  workDescription: string;
  specialties: string[];
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export default function ConsultantProfileComprehensive() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<Partial<ConsultantApplication>>({});

  // Load consultant profile from API
  const { data: profileData, isLoading } = useQuery<ConsultantApplication>({
    queryKey: ['/api/consultant/profile'],
    retry: false,
  });

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async (data: Partial<ConsultantApplication>) => {
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/consultant/profile', {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          ...(authToken && { 'Authorization': `Bearer ${authToken}` })
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "پروفایل به‌روزرسانی شد",
        description: "تغییرات شما در انتظار تایید مدیر است",
      });
      setIsEditing(false);
      setEditedData({});
      queryClient.invalidateQueries({ queryKey: ['/api/consultant/profile'] });
    },
    onError: () => {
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

  const handleInputChange = (field: keyof ConsultantApplication, value: any) => {
    setEditedData((prev) => ({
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

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ConsultantNavigation />
        <div className="container mx-auto p-6">
          <Card>
            <CardContent className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">پروفایل یافت نشد</h3>
              <p className="text-gray-600">اطلاعات پروفایل شما در دسترس نیست</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentData = isEditing ? { ...profileData, ...editedData } : profileData;
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 ml-1" />تایید شده</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 ml-1" />در انتظار تایید</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800"><X className="w-3 h-3 ml-1" />رد شده</Badge>;
      default:
        return <Badge variant="secondary">نامشخص</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="container mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">پروفایل من</h1>
            <p className="text-gray-600 mt-1">مدیریت اطلاعات شخصی و حرفه‌ای</p>
          </div>
          <div className="flex items-center gap-3">
            {getStatusBadge(currentData.status)}
            {!isEditing ? (
              <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700">
                <Edit className="w-4 h-4 ml-2" />
                ویرایش پروفایل
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={updateProfile.isPending}>
                  <Save className="w-4 h-4 ml-2" />
                  {updateProfile.isPending ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  انصراف
                </Button>
              </div>
            )}
          </div>
        </div>

        {currentData.status === 'pending' && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-yellow-600 ml-2" />
              <div>
                <h4 className="font-medium text-yellow-800">در انتظار تایید</h4>
                <p className="text-yellow-700 text-sm">تغییرات اخیر شما در انتظار تایید مدیر است.</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Picture Section */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  عکس پروفایل
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="relative mb-4">
                  {currentData.profileImage ? (
                    <img 
                      src={currentData.profileImage} 
                      alt="Profile" 
                      className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center mx-auto">
                      <User className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
                
                {isEditing && (
                  <ObjectUploader
                    maxNumberOfFiles={1}
                    maxFileSize={5242880} // 5MB
                    onGetUploadParameters={async () => {
                      const authToken = localStorage.getItem('authToken');
                      const response = await fetch('/api/objects/upload', {
                        method: 'POST',
                        headers: { 
                          'Content-Type': 'application/json',
                          ...(authToken && { 'Authorization': `Bearer ${authToken}` })
                        },
                      });
                      const data = await response.json();
                      return {
                        method: 'PUT' as const,
                        url: data.uploadURL,
                      };
                    }}
                    onComplete={async (result) => {
                      if (result.successful && result.successful[0]) {
                        try {
                          const imageUrl = result.successful[0].uploadURL;
                          
                          // Set ACL policy for the uploaded image
                          const authToken = localStorage.getItem('authToken');
                          const aclResponse = await fetch('/api/objects/set-acl', {
                            method: 'PUT',
                            headers: { 
                              'Content-Type': 'application/json',
                              ...(authToken && { 'Authorization': `Bearer ${authToken}` })
                            },
                            body: JSON.stringify({ objectURL: imageUrl }),
                          });
                          
                          if (!aclResponse.ok) {
                            throw new Error('Failed to set ACL');
                          }
                          
                          const aclData = await aclResponse.json();
                          
                          // Use the normalized object path from the server
                          const normalizedPath = aclData.objectPath;
                          handleInputChange('profileImage', normalizedPath);
                          
                          toast({
                            title: "عکس آپلود شد",
                            description: "عکس پروفایل با موفقیت آپلود شد",
                          });
                        } catch (error) {
                          console.error('Error setting ACL:', error);
                          toast({
                            title: "خطا",
                            description: "مشکل در آپلود عکس",
                            variant: "destructive",
                          });
                        }
                      }
                    }}
                    buttonClassName="w-full"
                  >
                    <Upload className="w-4 h-4 ml-2" />
                    {currentData.profileImage ? 'تغییر عکس' : 'آپلود عکس'}
                  </ObjectUploader>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Personal Information */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  اطلاعات شخصی
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">نام</Label>
                    {isEditing ? (
                      <Input
                        id="firstName"
                        value={currentData.firstName || ''}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.firstName}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName">نام خانوادگی</Label>
                    {isEditing ? (
                      <Input
                        id="lastName"
                        value={currentData.lastName || ''}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.lastName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nationalId">کد ملی</Label>
                    {isEditing ? (
                      <Input
                        id="nationalId"
                        value={currentData.nationalId || ''}
                        onChange={(e) => handleInputChange('nationalId', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.nationalId}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="birthDate">تاریخ تولد</Label>
                    {isEditing ? (
                      <Input
                        id="birthDate"
                        value={currentData.birthDate || ''}
                        onChange={(e) => handleInputChange('birthDate', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.birthDate}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phoneNumber">شماره تلفن</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {isEditing ? (
                        <Input
                          id="phoneNumber"
                          value={currentData.phoneNumber || ''}
                          onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                        />
                      ) : (
                        <p className="text-gray-900">{currentData.phoneNumber}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">ایمیل</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {isEditing ? (
                        <Input
                          id="email"
                          value={currentData.email || ''}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                        />
                      ) : (
                        <p className="text-gray-900">{currentData.email}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="homeAddress">آدرس</Label>
                  <div className="flex items-start gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                    {isEditing ? (
                      <Textarea
                        id="homeAddress"
                        value={currentData.homeAddress || ''}
                        onChange={(e) => handleInputChange('homeAddress', e.target.value)}
                        className="flex-1"
                      />
                    ) : (
                      <p className="text-gray-900 flex-1">{currentData.homeAddress}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Information */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  اطلاعات تحصیلی و حرفه‌ای
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="field">رشته تحصیلی</Label>
                    {isEditing ? (
                      <Input
                        id="field"
                        value={currentData.field || ''}
                        onChange={(e) => handleInputChange('field', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.field}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastDegree">آخرین مدرک</Label>
                    {isEditing ? (
                      <Input
                        id="lastDegree"
                        value={currentData.lastDegree || ''}
                        onChange={(e) => handleInputChange('lastDegree', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.lastDegree}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="university">دانشگاه</Label>
                    {isEditing ? (
                      <Input
                        id="university"
                        value={currentData.university || ''}
                        onChange={(e) => handleInputChange('university', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.university}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="graduationYear">سال فارغ‌التحصیلی</Label>
                    {isEditing ? (
                      <Input
                        id="graduationYear"
                        value={currentData.graduationYear || ''}
                        onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{currentData.graduationYear}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="workExperienceYears">سابقه کار (سال)</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <Input
                        id="workExperienceYears"
                        value={currentData.workExperienceYears || ''}
                        onChange={(e) => handleInputChange('workExperienceYears', e.target.value)}
                      />
                    ) : (
                      <p className="text-gray-900">{currentData.workExperienceYears} سال</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="workDescription">توضیحات سوابق کاری</Label>
                  {isEditing ? (
                    <Textarea
                      id="workDescription"
                      value={currentData.workDescription || ''}
                      onChange={(e) => handleInputChange('workDescription', e.target.value)}
                    />
                  ) : (
                    <p className="mt-1 text-gray-900 whitespace-pre-wrap">{currentData.workDescription}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="biography">بیوگرافی</Label>
                  {isEditing ? (
                    <Textarea
                      id="biography"
                      value={currentData.biography || ''}
                      onChange={(e) => handleInputChange('biography', e.target.value)}
                    />
                  ) : (
                    <p className="mt-1 text-gray-900 whitespace-pre-wrap">{currentData.biography}</p>
                  )}
                </div>

                <div>
                  <Label>تخصص‌ها</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {currentData.specialties?.map((specialty, index) => (
                      <Badge key={index} variant="secondary">
                        <Award className="w-3 h-3 ml-1" />
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}