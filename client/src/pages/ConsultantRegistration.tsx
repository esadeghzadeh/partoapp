import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { ArrowRight, User, GraduationCap, Briefcase, FileText, CheckCircle, Camera, Upload } from "lucide-react";

import { ObjectUploader } from "@/components/ObjectUploader";

export default function ConsultantRegistration() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    nationalId: "",
    birthDate: "",
    phoneNumber: "",
    email: "",
    homeAddress: "",
    biography: "",
    profileImage: "",
    field: "",
    lastDegree: "",
    graduationYear: "",
    university: "",
    workExperienceYears: "",
    workDescription: "",
    specialties: [] as string[],
    identityDocuments: [] as string[],
    educationDocuments: [] as string[],
    certificates: [] as string[],
    psychologyOrgMember: false,
    psychologyOrgNumber: ""
  });

  // Update formData when user data is loaded
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNumber: user.phoneNumber || "",
        email: user.email || ""
      }));
    }
  }, [user]);

  // Debug: Log formData changes
  console.log('Current formData.identityDocuments:', formData.identityDocuments);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecialtyToggle = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const submitApplication = useMutation({
    mutationFn: async (data: any) => {
      // Ensure we have the required fields
      const cleanData = {
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        nationalId: data.nationalId || '',
        birthDate: data.birthDate || '',
        phoneNumber: data.phoneNumber || '',
        email: data.email || '',
        homeAddress: data.homeAddress || '',
        biography: data.biography || '',
        profileImage: data.profileImage || '',
        field: data.field || '',
        lastDegree: data.lastDegree || '',
        graduationYear: data.graduationYear || '',
        university: data.university || '',
        workExperienceYears: data.workExperienceYears || '',
        workDescription: data.workDescription || '',
        specialties: data.specialties || [],
        identityDocuments: data.identityDocuments || [],
        educationDocuments: data.educationDocuments || [],
        certificates: data.certificates || [],
        psychologyOrgMember: data.psychologyOrgMember || false,
        psychologyOrgNumber: data.psychologyOrgNumber || ''
      };
      
      const response = await apiRequest('POST', '/api/consultant-applications', cleanData);
      return response.json();
    },
    onSuccess: () => {
      setShowSuccess(true);
      toast({
        title: "موفق",
        description: "درخواست شما با موفقیت ثبت شد",
      });
    },
    onError: (error: any) => {
      console.error('Application submission error:', error);
      toast({
        title: "خطا",
        description: "خطا در ثبت درخواست",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = () => {
    // Validate required fields - remove profileImage requirement since it's not working
    if (!formData.firstName || !formData.lastName || !formData.nationalId || 
        !formData.birthDate || !formData.field || !formData.lastDegree || 
        !formData.graduationYear || !formData.university || !formData.workExperienceYears ||
        !formData.workDescription || formData.specialties.length === 0 ||
        (formData.psychologyOrgMember && !formData.psychologyOrgNumber)) {
      toast({
        title: "خطا",
        description: "لطفاً تمام فیلدهای اجباری را پر کنید",
        variant: "destructive",
      });
      return;
    }
    
    submitApplication.mutate(formData);
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.firstName || !formData.lastName || !formData.nationalId || !formData.birthDate || 
          !formData.phoneNumber || !formData.email || !formData.homeAddress || !formData.biography) {
        toast({
          title: "خطا",
          description: "لطفاً تمام فیلدهای ضروری را تکمیل کنید",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep === 2) {
      if (!formData.field || !formData.lastDegree || !formData.graduationYear || !formData.university) {
        toast({
          title: "خطا", 
          description: "لطفاً تمام فیلدهای تحصیلی را تکمیل کنید",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep === 3) {
      if (!formData.workExperienceYears || !formData.workDescription) {
        toast({
          title: "خطا",
          description: "لطفاً اطلاعات سوابق کاری را تکمیل کنید", 
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // Show success message after submission
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              ثبت نام تکمیل شد
            </h2>
            <p className="text-gray-600 mb-6">
              درخواست شما با موفقیت ثبت شد و در دست بررسی توسط مدیران پلتفرم پرتو قرار گرفت. 
              پس از تایید مدارک، از طریق پیامک اطلاع‌رسانی خواهید شد.
            </p>
            <Button 
              onClick={async () => {
                try {
                  // Call logout endpoint to clear server session
                  await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'include'
                  });
                } catch (error) {
                  console.error('Logout error:', error);
                }
                // Clear local storage and redirect to homepage
                localStorage.clear();
                window.location.href = '/';
              }} 
              className="w-full"
              size="lg"
            >
              بازگشت به خانه
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            className="mb-4" 
            onClick={async () => {
              console.log('Logging out and going to home page...');
              try {
                // Call logout endpoint to clear server session
                await fetch('/api/auth/logout', {
                  method: 'POST',
                  credentials: 'include'
                });
              } catch (error) {
                console.error('Logout error:', error);
              }
              // Clear local storage and redirect to homepage
              localStorage.clear();
              window.location.href = '/';
            }}
            data-testid="button-back-to-home"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            بازگشت به خانه
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ثبت نام مشاور</h1>
          <p className="text-gray-600">لطفاً اطلاعات خود را با دقت وارد کنید</p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${currentStep >= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}
                `}>
                  {step}
                </div>
                {step < 4 && (
                  <div className={`w-12 h-0.5 mx-2 ${currentStep > step ? 'bg-blue-600' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                {currentStep === 1 && <><User className="w-5 h-5" />اطلاعات فردی</>}
                {currentStep === 2 && <><GraduationCap className="w-5 h-5" />اطلاعات تحصیلی</>}
                {currentStep === 3 && <><Briefcase className="w-5 h-5" />سوابق کاری</>}
                {currentStep === 4 && <><FileText className="w-5 h-5" />تخصص‌ها و بررسی</>}
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={async () => {
                  console.log('Logging out and exiting to home page...');
                  try {
                    // Call logout endpoint to clear server session
                    await fetch('/api/auth/logout', {
                      method: 'POST',
                      credentials: 'include'
                    });
                  } catch (error) {
                    console.error('Logout error:', error);
                  }
                  // Clear local storage and redirect to homepage
                  localStorage.clear();
                  window.location.href = '/';
                }}
                className="text-gray-500 hover:text-gray-700"
                data-testid="button-exit-to-home"
              >
                خروج
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* Profile Image Upload Section */}
                <div className="flex flex-col items-center space-y-4 p-6 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                  <div className="relative">
                    {formData.profileImage ? (
                      <div className="relative">
                        <img 
                          src={formData.profileImage} 
                          alt="Profile" 
                          className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, profileImage: '' }))}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                        <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                          ✓
                        </div>
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <div className="text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        
                        console.log('📸 Processing profile image:', file.name);
                        
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          const base64String = reader.result as string;
                          console.log('✅ Image converted to base64');
                          
                          setFormData(prev => ({
                            ...prev,
                            profileImage: base64String
                          }));
                          
                          toast({
                            title: "موفق",
                            description: "عکس پروفایل انتخاب شد",
                          });
                        };
                        
                        reader.onerror = () => {
                          console.error('❌ Error reading file');
                          toast({
                            title: "خطا",
                            description: "خطا در خواندن فایل",
                            variant: "destructive",
                          });
                        };
                        
                        reader.readAsDataURL(file);
                      }}
                      className="w-full p-2 border border-gray-300 rounded-md"
                      data-testid="input-profile-image"
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      عکس پروفایل شما در پنل مشاوره نمایش داده خواهد شد
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">نام *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">نام خانوادگی *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nationalId">کد ملی *</Label>
                    <Input
                      id="nationalId"
                      value={formData.nationalId}
                      onChange={(e) => handleInputChange('nationalId', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="birthDate">تاریخ تولد *</Label>
                    <Input
                      id="birthDate"
                      value={formData.birthDate}
                      onChange={(e) => handleInputChange('birthDate', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phoneNumber">موبایل *</Label>
                    <Input
                      id="phoneNumber"
                      value={formData.phoneNumber}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed"
                      title="شماره موبایل قابل تغییر نیست"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      شماره موبایلی که با آن وارد شده‌اید
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="email">ایمیل *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="homeAddress">آدرس *</Label>
                  <Textarea
                    id="homeAddress"
                    value={formData.homeAddress}
                    onChange={(e) => handleInputChange('homeAddress', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="biography">بیوگرافی *</Label>
                  <Textarea
                    id="biography"
                    value={formData.biography}
                    onChange={(e) => handleInputChange('biography', e.target.value)}
                    placeholder="توضیحی از تجربیات و رویکرد شما"
                    required
                  />
                </div>

                <div>
                  <Label>مدارک شناسایی *</Label>
                  <input
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      console.log('📁 Files selected:', files);
                      
                      if (files.length === 0) return;
                      
                      let processedCount = 0;
                      const base64Files: string[] = [];
                      
                      files.forEach((file) => {
                        const reader = new FileReader();
                        
                        reader.onloadend = () => {
                          const base64String = reader.result as string;
                          base64Files.push(base64String);
                          processedCount++;
                          
                          if (processedCount === files.length) {
                            console.log('✅ All files processed:', processedCount);
                            const newDocuments = [...formData.identityDocuments, ...base64Files];
                            setFormData(prev => ({
                              ...prev,
                              identityDocuments: newDocuments
                            }));
                            
                            toast({
                              title: "موفق",
                              description: `${base64Files.length} فایل انتخاب شد`,
                            });
                          }
                        };
                        
                        reader.onerror = () => {
                          console.error('❌ Error reading file:', file.name);
                          processedCount++;
                        };
                        
                        reader.readAsDataURL(file);
                      });
                    }}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    data-testid="input-identity-documents"
                  />
                  <div className="mt-3">
                    {formData.identityDocuments.length > 0 && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-sm font-medium text-green-800 mb-2">
                          فایل‌های آپلود شده ({formData.identityDocuments.length})
                        </p>
                        <div className="space-y-2">
                          {formData.identityDocuments.map((doc, index) => (
                            <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                              <div className="flex items-center gap-2 text-sm text-green-700">
                                <span>✓</span>
                                <span>مدرک شناسایی {index + 1}</span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newDocs = formData.identityDocuments.filter((_, i) => i !== index);
                                  setFormData(prev => ({
                                    ...prev,
                                    identityDocuments: newDocs
                                  }));
                                }}
                                className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              >
                                حذف
                              </Button>
                            </div>
                          ))}
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              identityDocuments: []
                            }));
                          }}
                          className="mt-2 text-red-600 hover:text-red-800"
                        >
                          حذف همه فایل‌ها
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="field">رشته تحصیلی *</Label>
                    <Select value={formData.field} onValueChange={(value) => handleInputChange('field', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="رشته را انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="روانشناسی">روانشناسی</SelectItem>
                        <SelectItem value="مشاوره">مشاوره</SelectItem>
                        <SelectItem value="روانپزشکی">روانپزشکی</SelectItem>
                        <SelectItem value="جامعه‌شناسی">جامعه‌شناسی</SelectItem>
                        <SelectItem value="علوم تربیتی">علوم تربیتی</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="lastDegree">آخرین مدرک *</Label>
                    <Select value={formData.lastDegree} onValueChange={(value) => handleInputChange('lastDegree', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="مدرک را انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="کارشناسی">کارشناسی</SelectItem>
                        <SelectItem value="کارشناسی ارشد">کارشناسی ارشد</SelectItem>
                        <SelectItem value="دکتری">دکتری</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="university">دانشگاه *</Label>
                    <Input
                      id="university"
                      value={formData.university}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="graduationYear">سال فارغ‌التحصیلی *</Label>
                    <Input
                      id="graduationYear"
                      value={formData.graduationYear}
                      onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>مدارک تحصیلی *</Label>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 mb-4">
                      آپلود مدرک تحصیلی، ریز نمرات و گواهی دانشگاه
                    </p>
                    
                    {/* Education Documents Upload */}
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="space-y-4">
                        {/* Show uploaded education documents */}
                        {formData.educationDocuments.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-medium text-gray-700">مدارک آپلود شده:</h4>
                            <div className="space-y-2">
                              {formData.educationDocuments.map((url, index) => (
                                <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                                  <span className="text-sm text-green-600">✓ مدرک تحصیلی {index + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newDocs = formData.educationDocuments.filter((_, i) => i !== index);
                                      setFormData(prev => ({ ...prev, educationDocuments: newDocs }));
                                    }}
                                    className="text-red-500 hover:text-red-700 text-sm"
                                  >
                                    حذف
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* File upload input */}
                        <div>
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              if (files.length === 0) return;
                              
                              console.log('📚 Education files selected:', files);
                              
                              let processedCount = 0;
                              const base64Files: string[] = [];
                              
                              files.forEach((file) => {
                                const reader = new FileReader();
                                
                                reader.onloadend = () => {
                                  const base64String = reader.result as string;
                                  base64Files.push(base64String);
                                  processedCount++;
                                  
                                  if (processedCount === files.length) {
                                    console.log('✅ All education files processed:', processedCount);
                                    setFormData(prev => ({
                                      ...prev,
                                      educationDocuments: [...prev.educationDocuments, ...base64Files]
                                    }));
                                    
                                    toast({
                                      title: "موفق",
                                      description: `${base64Files.length} مدرک تحصیلی انتخاب شد`,
                                    });
                                  }
                                };
                                
                                reader.onerror = () => {
                                  console.error('❌ Error reading file:', file.name);
                                  processedCount++;
                                  
                                  toast({
                                    title: "خطا",
                                    description: `خطا در خواندن ${file.name}`,
                                    variant: "destructive",
                                  });
                                };
                                
                                reader.readAsDataURL(file);
                              });
                              
                              // Clear the input
                              e.target.value = '';
                            }}
                            className="w-full p-3 border border-gray-300 rounded-md"
                            data-testid="input-education-documents"
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            فرمت‌های مجاز: PDF, JPG, PNG • حداکثر اندازه: 5MB برای هر فایل
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="workExperienceYears">سابقه کار (سال) *</Label>
                  <Input
                    id="workExperienceYears"
                    type="number"
                    value={formData.workExperienceYears}
                    onChange={(e) => handleInputChange('workExperienceYears', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="workDescription">شرح سوابق کاری *</Label>
                  <Textarea
                    id="workDescription"
                    value={formData.workDescription}
                    onChange={(e) => handleInputChange('workDescription', e.target.value)}
                    placeholder="سوابق کاری و تجربیات خود را شرح دهید"
                    rows={6}
                    required
                  />
                </div>

                {/* Psychology Organization Membership */}
                <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                  <h3 className="font-medium text-blue-800">عضویت در سازمان نظام</h3>
                  
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <input
                      type="checkbox"
                      id="psychologyOrgMember"
                      checked={formData.psychologyOrgMember}
                      onChange={(e) => setFormData(prev => ({ ...prev, psychologyOrgMember: e.target.checked }))}
                      className="w-4 h-4 text-blue-600"
                    />
                    <Label htmlFor="psychologyOrgMember" className="text-sm">
                      عضو سازمان نظام روانشناسی و مشاوره جمهوری اسلامی ایران هستم
                    </Label>
                  </div>
                  
                  {formData.psychologyOrgMember && (
                    <div>
                      <Label htmlFor="psychologyOrgNumber">شماره عضویت *</Label>
                      <Input
                        id="psychologyOrgNumber"
                        value={formData.psychologyOrgNumber}
                        onChange={(e) => setFormData(prev => ({ ...prev, psychologyOrgNumber: e.target.value }))}
                        placeholder="شماره عضویت خود را وارد کنید"
                        required={formData.psychologyOrgMember}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <Label>گواهینامه‌ها و مدارک اضافی</Label>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 mb-4">
                      آپلود گواهینامه‌های دوره‌های تخصصی، پروانه اشتغال و سایر مدارک
                    </p>
                    
                    {/* Certificates Upload */}
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="space-y-4">
                        {/* Show uploaded certificates */}
                        {formData.certificates.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-medium text-gray-700">گواهینامه‌های آپلود شده:</h4>
                            <div className="space-y-2">
                              {formData.certificates.map((url, index) => (
                                <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                                  <span className="text-sm text-green-600">✓ گواهینامه {index + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newCerts = formData.certificates.filter((_, i) => i !== index);
                                      setFormData(prev => ({ ...prev, certificates: newCerts }));
                                    }}
                                    className="text-red-500 hover:text-red-700 text-sm"
                                  >
                                    حذف
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* File upload input */}
                        <div>
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              if (files.length === 0) return;
                              
                              console.log('🏆 Certificate files selected:', files);
                              
                              let processedCount = 0;
                              const base64Files: string[] = [];
                              
                              files.forEach((file) => {
                                const reader = new FileReader();
                                
                                reader.onloadend = () => {
                                  const base64String = reader.result as string;
                                  base64Files.push(base64String);
                                  processedCount++;
                                  
                                  if (processedCount === files.length) {
                                    console.log('✅ All certificate files processed:', processedCount);
                                    setFormData(prev => ({
                                      ...prev,
                                      certificates: [...prev.certificates, ...base64Files]
                                    }));
                                    
                                    toast({
                                      title: "موفق",
                                      description: `${base64Files.length} گواهینامه انتخاب شد`,
                                    });
                                  }
                                };
                                
                                reader.onerror = () => {
                                  console.error('❌ Error reading file:', file.name);
                                  processedCount++;
                                  
                                  toast({
                                    title: "خطا",
                                    description: `خطا در خواندن ${file.name}`,
                                    variant: "destructive",
                                  });
                                };
                                
                                reader.readAsDataURL(file);
                              });
                              
                              // Clear the input
                              e.target.value = '';
                            }}
                            className="w-full p-3 border border-gray-300 rounded-md"
                            data-testid="input-certificates"
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            فرمت‌های مجاز: PDF, JPG, PNG • حداکثر اندازه: 5MB برای هر فایل
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <Label>تخصص‌ها *</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                    {[
                      'روان‌شناسی بالینی',
                      'مشاوره خانواده و ازدواج',
                      'روان‌شناسی کودک و نوجوان',
                      'اضطراب و افسردگی',
                      'مشاوره تحصیلی و شغلی',
                      'درمان اعتیاد',
                      'روان‌درمانی گروهی',
                      'مشاوره تغذیه و رژیم درمانی',
                      'مشاوره والدین',
                      'مشاوره جنسی',
                      'مدیریت خشم و استرس',
                      'مشاوره طلاق',
                      'مشاوره افراد بالغ',
                      'درمان ترومای روانی'
                    ].map((specialty) => (
                      <div key={specialty} className="flex items-center space-x-2 rtl:space-x-reverse">
                        <input
                          type="checkbox"
                          id={specialty}
                          checked={formData.specialties.includes(specialty)}
                          onChange={() => handleSpecialtyToggle(specialty)}
                          className="rounded"
                        />
                        <Label htmlFor={specialty} className="text-sm">
                          {specialty}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>



                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">بررسی اطلاعات</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>نام:</strong> {formData.firstName} {formData.lastName}</p>
                    <p><strong>کد ملی:</strong> {formData.nationalId}</p>
                    <p><strong>رشته:</strong> {formData.field}</p>
                    <p><strong>مدرک:</strong> {formData.lastDegree}</p>
                    <p><strong>سابقه:</strong> {formData.workExperienceYears} سال</p>
                    <p><strong>تخصص‌ها:</strong> {formData.specialties.join('، ')}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                مرحله قبل
              </Button>
              
              {currentStep < 4 ? (
                <Button type="button" onClick={nextStep}>
                  مرحله بعد
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitApplication.isPending}
                >
                  {submitApplication.isPending ? 'در حال ثبت...' : 'ثبت درخواست'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}