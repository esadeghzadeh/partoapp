import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  User, 
  Heart, 
  Phone, 
  Mail, 
  Calendar, 
  MapPin,
  AlertTriangle,
  Pill,
  FileText,
  Edit,
  Save,
  X
} from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user, refreshAuth } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    emergencyContact: '',
    bloodType: '',
    allergies: '',
    medications: '',
    medicalHistory: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phoneNumber || user.phone || '',
        email: user.email || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
        gender: user.gender || '',
        address: user.address || '',
        emergencyContact: user.emergencyContact || '',
        bloodType: user.bloodType || '',
        allergies: user.allergies || '',
        medications: user.medications || '',
        medicalHistory: user.medicalHistory || ''
      });
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      return await apiRequest('PATCH', '/api/profile', profileData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setIsEditing(false);
      toast({
        title: "موفق",
        description: "پروفایل شما با موفقیت به‌روزرسانی شد",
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
        description: "به‌روزرسانی پروفایل با مشکل مواجه شد",
        variant: "destructive",
      });
    },
  });

  const removeProfileImageMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/profile/image');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      await queryClient.refetchQueries({ queryKey: ['/api/auth/user'] });
      // Also refresh auth hook data
      refreshAuth();
      toast({
        title: "موفق",
        description: "عکس پروفایل حذف شد",
      });
    },
    onError: () => {
      toast({
        title: "خطا",
        description: "حذف عکس پروفایل با مشکل مواجه شد",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload-profile-image");
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: any) => {
    try {
      setIsUploadingImage(true);
      const uploadedFile = result.successful[0];
      if (uploadedFile && uploadedFile.uploadURL) {
        // Extract image ID from the Google Storage URL for our local endpoint
        const imageUrl = uploadedFile.uploadURL.split('?')[0]; // Remove query params
        const urlParts = imageUrl.split('/');
        const imageId = urlParts[urlParts.length - 1];
        const localImageUrl = `/api/profile-images/${imageId}`;
        
        // Update profile with new image URL
        const response = await apiRequest('PUT', '/api/profile/image', {
          profileImageURL: localImageUrl
        });
        
        if (response.ok) {
          // Force refresh user data
          await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
          await queryClient.refetchQueries({ queryKey: ['/api/auth/user'] });
          // Also refresh auth hook data
          refreshAuth();
          toast({
            title: "موفق",
            description: "عکس پروفایل با موفقیت آپلود شد",
          });
        }
      }
    } catch (error) {
      toast({
        title: "خطا", 
        description: "آپلود عکس پروفایل با مشکل مواجه شد",
        variant: "destructive",
      });
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    removeProfileImageMutation.mutate();
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const updateData = {
      ...formData,
      dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null
    };
    updateProfileMutation.mutate(updateData);
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        email: user.email || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
        gender: user.gender || '',
        address: user.address || '',
        emergencyContact: user.emergencyContact || '',
        bloodType: user.bloodType || '',
        allergies: user.allergies || '',
        medications: user.medications || '',
        medicalHistory: user.medicalHistory || ''
      });
    }
    setIsEditing(false);
  };

  const getProfileCompleteness = () => {
    const fields = [
      'firstName', 'lastName', 'phone', 'email', 'dateOfBirth', 
      'gender', 'address', 'bloodType'
    ];
    const completedFields = fields.filter(field => user?.[field]);
    return Math.round((completedFields.length / fields.length) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">پروفایل کاربری</h1>
          <p className="text-gray-600">مشاهده و ویرایش اطلاعات شخصی و پزشکی خود</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                  {user?.profileImageUrl ? (
                    <img
                      src={user.profileImageUrl.startsWith('http') ? user.profileImageUrl : `${user.profileImageUrl}?t=${Date.now()}`}
                      alt="Profile"
                      className="w-24 h-24 rounded-full object-cover"
                      data-testid="img-profile-avatar"
                      onError={(e) => {
                        console.error('Profile image failed to load:', user.profileImageUrl);
                        // Just hide the failed image - fallback will show automatically
                        const target = e.currentTarget as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <User className="w-12 h-12 text-primary" />
                  )}
                </div>
                
                <div className="flex flex-col gap-2 mb-4">
                  {user?.profileImageUrl ? (
                    <>
                      <ObjectUploader
                        maxNumberOfFiles={1}
                        maxFileSize={5242880} // 5MB
                        onGetUploadParameters={handleGetUploadParameters}
                        onComplete={handleUploadComplete}
                        buttonClassName="w-full text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400 bg-white"
                      >
                        <Edit className="w-4 h-4 ml-1" />
                        تغییر عکس پروفایل
                      </ObjectUploader>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-red-600 border-red-200 hover:bg-red-50"
                        onClick={handleRemoveImage}
                        disabled={removeProfileImageMutation.isPending}
                        data-testid="button-remove-profile-image"
                      >
                        <X className="w-4 h-4 ml-1" />
                        حذف عکس پروفایل
                      </Button>
                    </>
                  ) : (
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={5242880} // 5MB
                      onGetUploadParameters={handleGetUploadParameters}
                      onComplete={handleUploadComplete}
                      buttonClassName="w-full text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400 bg-white"
                    >
                      <User className="w-4 h-4 ml-1" />
                      افزودن عکس پروفایل
                    </ObjectUploader>
                  )}
                  {isUploadingImage && (
                    <div className="text-sm text-gray-600 text-center">
                      در حال آپلود...
                    </div>
                  )}
                </div>
                
                <h2 className="text-xl font-semibold text-gray-900 mb-2" data-testid="text-user-name">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-gray-600 mb-4">{user?.email}</p>
                
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">تکمیل پروفایل</span>
                    <span className="text-sm font-medium" data-testid="text-profile-completeness">
                      {getProfileCompleteness()}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getProfileCompleteness()}%` }}
                    ></div>
                  </div>
                </div>
                
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  className="w-full"
                  data-testid="button-edit-profile"
                >
                  {isEditing ? (
                    <>
                      <X className="w-4 h-4 ml-2" />
                      لغو ویرایش
                    </>
                  ) : (
                    <>
                      <Edit className="w-4 h-4 ml-2" />
                      ویرایش پروفایل
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5" />
                  خلاصه سلامت
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">گروه خونی</span>
                    <Badge variant="outline" data-testid="badge-blood-type">
                      {formData.bloodType || user?.bloodType || 'نامشخص'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">آلرژی</span>
                    <span className="text-sm text-gray-900" data-testid="text-allergies-summary">
                      {formData.allergies || user?.allergies || 'ندارد'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">دارو</span>
                    <span className="text-sm text-gray-900" data-testid="text-medications-summary">
                      {formData.medications || user?.medications || 'ندارد'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {/* Personal Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      اطلاعات شخصی
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">نام</label>
                        <Input
                          value={formData.firstName}
                          onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                          disabled={!isEditing}
                          data-testid="input-first-name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">نام خانوادگی</label>
                        <Input
                          value={formData.lastName}
                          onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                          disabled={!isEditing}
                          data-testid="input-last-name"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Phone className="w-4 h-4 inline ml-1" />
                          شماره تلفن
                        </label>
                        <Input
                          value={formData.phone}
                          disabled={true}
                          className="bg-gray-100 text-gray-600"
                          data-testid="input-phone"
                          readOnly
                        />
                        <p className="text-sm text-gray-500 mt-1">شماره تلفن قابل ویرایش نیست</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Mail className="w-4 h-4 inline ml-1" />
                          ایمیل
                        </label>
                        <Input
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          disabled={!isEditing}
                          type="email"
                          data-testid="input-email"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Calendar className="w-4 h-4 inline ml-1" />
                          تاریخ تولد
                        </label>
                        <Input
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                          disabled={!isEditing}
                          data-testid="input-date-of-birth"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">جنسیت</label>
                        <Select 
                          value={formData.gender} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                          disabled={!isEditing}
                        >
                          <SelectTrigger data-testid="select-gender">
                            <SelectValue placeholder="انتخاب کنید" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">مرد</SelectItem>
                            <SelectItem value="female">زن</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline ml-1" />
                        آدرس
                      </label>
                      <Textarea
                        value={formData.address}
                        onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                        disabled={!isEditing}
                        rows={3}
                        data-testid="textarea-address"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">شماره تماس اضطراری</label>
                      <Input
                        value={formData.emergencyContact}
                        onChange={(e) => setFormData(prev => ({ ...prev, emergencyContact: e.target.value }))}
                        disabled={!isEditing}
                        data-testid="input-emergency-contact"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Medical Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="w-5 h-5" />
                      اطلاعات پزشکی
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">گروه خونی</label>
                      <Select 
                        value={formData.bloodType} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, bloodType: value }))}
                        disabled={!isEditing}
                      >
                        <SelectTrigger data-testid="select-blood-type">
                          <SelectValue placeholder="انتخاب کنید" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A+">A+</SelectItem>
                          <SelectItem value="A-">A-</SelectItem>
                          <SelectItem value="B+">B+</SelectItem>
                          <SelectItem value="B-">B-</SelectItem>
                          <SelectItem value="AB+">AB+</SelectItem>
                          <SelectItem value="AB-">AB-</SelectItem>
                          <SelectItem value="O+">O+</SelectItem>
                          <SelectItem value="O-">O-</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <AlertTriangle className="w-4 h-4 inline ml-1" />
                        آلرژی‌ها
                      </label>
                      <Textarea
                        value={formData.allergies}
                        onChange={(e) => setFormData(prev => ({ ...prev, allergies: e.target.value }))}
                        disabled={!isEditing}
                        placeholder="آلرژی‌های خود را ذکر کنید..."
                        rows={3}
                        data-testid="textarea-allergies"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Pill className="w-4 h-4 inline ml-1" />
                        داروهای مصرفی
                      </label>
                      <Textarea
                        value={formData.medications}
                        onChange={(e) => setFormData(prev => ({ ...prev, medications: e.target.value }))}
                        disabled={!isEditing}
                        placeholder="داروهای در حال مصرف خود را ذکر کنید..."
                        rows={3}
                        data-testid="textarea-medications"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FileText className="w-4 h-4 inline ml-1" />
                        سابقه پزشکی
                      </label>
                      <Textarea
                        value={formData.medicalHistory}
                        onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                        disabled={!isEditing}
                        placeholder="سابقه بیماری، عمل جراحی و سایر اطلاعات پزشکی مهم..."
                        rows={4}
                        data-testid="textarea-medical-history"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                {isEditing && (
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex space-x-4 rtl:space-x-reverse">
                        <Button
                          type="submit"
                          disabled={updateProfileMutation.isPending}
                          data-testid="button-save-profile"
                        >
                          <Save className="w-4 h-4 ml-2" />
                          ذخیره تغییرات
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCancel}
                          disabled={updateProfileMutation.isPending}
                          data-testid="button-cancel-edit"
                        >
                          <X className="w-4 h-4 ml-2" />
                          لغو
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
