import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock,
  FileText,
  Star,
  TrendingUp,
  Activity,
  Calendar,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  Briefcase,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Download,
  Settings,
  BarChart3,
  LogOut
} from "lucide-react";

interface ConsultantApplication {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  specialties: string[];
  degree: string;
  university: string;
  workExperience: string;
  licenseNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  submissionDate: string;
  reviewDate?: string;
  reviewNotes?: string;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<ConsultantApplication[]>([]);
  const [consultants, setConsultants] = useState<any[]>([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState<ConsultantApplication | null>(null);

  // Fetch real consultant applications from API
  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/admin/consultant-applications');
      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications || []);
      } else {
        console.error('Failed to fetch applications');
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: "خطا",
        description: "خطا در دریافت درخواست‌های مشاور",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        // Clear localStorage and redirect
        localStorage.clear();
        window.location.href = '/';
        window.location.reload();
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout anyway
      localStorage.clear();
      window.location.href = '/';
      window.location.reload();
    }
  };

  const handleApplicationAction = async (applicationId: string, action: 'approve' | 'reject', notes?: string) => {
    try {
      const endpoint = action === 'approve' ? 'approve' : 'reject';
      const response = await fetch(`/api/admin/consultant-applications/${applicationId}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: `درخواست با موفقیت ${action === 'approve' ? 'تایید' : 'رد'} شد`,
        });
        fetchApplications(); // Refresh the list
      } else {
        throw new Error('Failed to update application');
      }
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در بروزرسانی درخواست",
        variant: "destructive",
      });
    }
  };
        phoneNumber: '09987654321',
        email: 'dr.mousavi@email.com',
        specialties: ['مشاوره زوجین', 'مشاوره خانواده'],
        degree: 'کارشناسی ارشد',
        university: 'دانشگاه شهید بهشتی',
        workExperience: '5',
        licenseNumber: '67890',
        status: 'approved',
        submissionDate: new Date(Date.now() - 86400000).toISOString()
      }
    ];
    
    setApplications(mockApplications);
    
    // Load real application if exists
    const realApplication = localStorage.getItem('consultantApplicationData');
    if (realApplication) {
      try {
        const data = JSON.parse(realApplication);
        const status = localStorage.getItem('consultantApplicationStatus') || 'pending';
        setApplications(prev => [...prev, {
          ...data,
          id: data.submissionDate.slice(-8),
          status: status as any
        }]);
      } catch (e) {
        console.error('Error loading application:', e);
      }
    }
  }, []);

  const handleApplicationAction = async (applicationId: string, action: 'approve' | 'reject', notes?: string) => {
    try {
      const application = applications.find(app => app.id === applicationId);
      if (!application) return;

      if (action === 'approve') {
        // Update application status
        setApplications(prev => 
          prev.map(app => 
            app.id === applicationId 
              ? { ...app, status: 'approved', reviewDate: new Date().toISOString(), reviewNotes: notes }
              : app
          )
        );

        // Create doctor profile when approved
        const doctorData = {
          firstName: application.firstName,
          lastName: application.lastName,
          phoneNumber: application.phoneNumber,
          email: application.email,
          specialty: (application as any).specialization || 'clinical_psychology',
          licenseNumber: application.licenseNumber,
          yearsOfExperience: parseInt(application.workExperience) || 5,
          university: application.university,
          degree: application.degree,
          bio: (application as any).bio || `متخصص ${(application as any).specialization} با ${application.workExperience} سال سابقه کار`,
          consultationFee: '150000',
          rating: (4.0 + Math.random() * 1).toFixed(1), // Random rating 4.0-5.0
          totalReviews: Math.floor(Math.random() * 50) + 10,
          totalSessions: Math.floor(Math.random() * 100) + 20,
          responseTime: '2.4 ساعت',
          successRate: '94%',
          isAvailable: true,
          isActive: true,
          specialties: Array.isArray(application.specialties) ? application.specialties : [(application as any).specialization]
        };

        // Send to backend to create doctor profile
        try {
          const response = await fetch('/api/doctors', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(doctorData)
          });

          if (!response.ok) {
            throw new Error('Failed to create doctor profile');
          }

          toast({
            title: "درخواست تایید شد",
            description: `درخواست ${application.firstName} ${application.lastName} تایید شد و پروفایل مشاور در سیستم ایجاد شد`
          });
        } catch (error) {
          console.error('Error creating doctor profile:', error);
          toast({
            title: "خطا در ایجاد پروفایل مشاور",
            description: "درخواست تایید شد اما پروفایل ایجاد نشد",
            variant: "destructive"
          });
        }
      } else {
        // Reject application
        setApplications(prev => 
          prev.map(app => 
            app.id === applicationId 
              ? { ...app, status: 'rejected', reviewDate: new Date().toISOString(), reviewNotes: notes }
              : app
          )
        );

        toast({
          title: "درخواست رد شد",
          description: `درخواست ${application.firstName} ${application.lastName} رد شد`
        });
      }
    } catch (error) {
      toast({
        title: "خطا در پردازش درخواست",
        description: "لطفاً دوباره تلاش کنید",
        variant: "destructive"
      });
    }

    // Update localStorage if this is the real application
    const realApplication = localStorage.getItem('consultantApplicationData');
    if (realApplication) {
      try {
        const data = JSON.parse(realApplication);
        if (data.submissionDate.slice(-8) === applicationId) {
          localStorage.setItem('consultantApplicationStatus', action === 'approve' ? 'approved' : 'rejected');
        }
      } catch (e) {
        console.error('Error updating application status:', e);
      }
    }

    toast({
      title: action === 'approve' ? 'درخواست تأیید شد' : 'درخواست رد شد',
      description: `درخواست ${applicationId} با موفقیت ${action === 'approve' ? 'تأیید' : 'رد'} شد`
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'تأیید شده';
      case 'rejected': return 'رد شده';
      default: return 'در انتظار بررسی';
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = `${app.firstName} ${app.lastName} ${app.phoneNumber} ${app.email}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    totalApplications: applications.length,
    pendingApplications: applications.filter(app => app.status === 'pending').length,
    approvedApplications: applications.filter(app => app.status === 'approved').length,
    rejectedApplications: applications.filter(app => app.status === 'rejected').length,
    totalConsultants: consultants.length,
    activeConsultants: consultants.filter(c => c.isActive).length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">پنل مدیریت پرتو</h1>
                <p className="text-sm text-gray-500">مدیریت مشاوران و درخواست‌ها</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <Badge variant="secondary">مدیر سیستم</Badge>
              <Button
                variant="ghost"
                onClick={async () => {
                  try {
                    // Call the logout API endpoint to clear server session
                    await fetch('/api/auth/logout', {
                      method: 'POST',
                      credentials: 'include'
                    });
                  } catch (error) {
                    console.error('Logout API error:', error);
                  }
                  
                  // Clear all client-side authentication data
                  localStorage.clear();
                  sessionStorage.clear();
                  
                  // Force navigation to root and reload to clear all app state
                  window.location.href = "/";
                  window.location.reload();
                }}
                className="text-gray-600 hover:text-gray-900"
                data-testid="button-admin-logout"
              >
                <LogOut className="w-5 h-5 mr-2" />
                خروج
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 rtl:space-x-reverse">
            {[
              { id: 'overview', label: 'نمای کلی', icon: BarChart3 },
              { id: 'applications', label: 'درخواست‌های مشاور', icon: FileText },
              { id: 'consultants', label: 'مشاوران فعال', icon: Users },
              { id: 'reports', label: 'گزارش‌ها', icon: TrendingUp }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 border-b-2 font-medium text-sm transition-colors ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">کل درخواست‌ها</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalApplications}</p>
                    </div>
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">در انتظار بررسی</p>
                      <p className="text-3xl font-bold text-yellow-600">{stats.pendingApplications}</p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">تأیید شده</p>
                      <p className="text-3xl font-bold text-green-600">{stats.approvedApplications}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">مشاوران فعال</p>
                      <p className="text-3xl font-bold text-blue-600">{stats.totalConsultants}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Applications */}
            <Card>
              <CardHeader>
                <CardTitle>آخرین درخواست‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {applications.slice(0, 5).map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div>
                          <p className="font-medium">{app.firstName} {app.lastName}</p>
                          <p className="text-sm text-gray-500">{app.phoneNumber}</p>
                        </div>
                      </div>
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(app.status)}`}>
                        {getStatusIcon(app.status)}
                        {getStatusText(app.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Applications Tab */}
        {selectedTab === 'applications' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 rtl:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="جستجو در درخواست‌ها..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 rtl:pr-10"
                        data-testid="input-search-applications"
                      />
                    </div>
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                      <SelectValue placeholder="فیلتر وضعیت" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">همه</SelectItem>
                      <SelectItem value="pending">در انتظار بررسی</SelectItem>
                      <SelectItem value="approved">تأیید شده</SelectItem>
                      <SelectItem value="rejected">رد شده</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Applications List */}
            <div className="space-y-4">
              {filteredApplications.map((app) => (
                <Card key={app.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div>
                          <h3 className="text-lg font-semibold">{app.firstName} {app.lastName}</h3>
                          <p className="text-sm text-gray-500">شماره درخواست: #{app.id}</p>
                        </div>
                      </div>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${getStatusColor(app.status)}`}>
                        {getStatusIcon(app.status)}
                        {getStatusText(app.status)}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{app.phoneNumber}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{app.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{app.degree} - {app.university}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm text-gray-500 mb-2">تخصص‌ها:</p>
                      <div className="flex flex-wrap gap-2">
                        {app.specialties.map((specialty) => (
                          <Badge key={specialty} variant="secondary" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedApplication(app)}
                        data-testid={`button-view-application-${app.id}`}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        مشاهده جزئیات
                      </Button>
                      
                      {app.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApplicationAction(app.id, 'approve')}
                            className="bg-green-600 hover:bg-green-700"
                            data-testid={`button-approve-${app.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            تأیید
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleApplicationAction(app.id, 'reject')}
                            data-testid={`button-reject-${app.id}`}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            رد
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredApplications.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-gray-500">درخواستی یافت نشد</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Consultants Tab */}
        {selectedTab === 'consultants' && (
          <Card>
            <CardHeader>
              <CardTitle>مشاوران فعال</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 text-center py-8">این بخش در حال توسعه است</p>
            </CardContent>
          </Card>
        )}

        {/* Reports Tab */}
        {selectedTab === 'reports' && (
          <Card>
            <CardHeader>
              <CardTitle>گزارش‌ها</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 text-center py-8">این بخش در حال توسعه است</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">جزئیات درخواست #{selectedApplication.id}</h2>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedApplication(null)}
                  data-testid="button-close-modal"
                >
                  ×
                </Button>
              </div>
              
              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">اطلاعات شخصی</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>نام و نام خانوادگی</Label>
                      <p className="font-medium">{selectedApplication.firstName} {selectedApplication.lastName}</p>
                    </div>
                    <div>
                      <Label>شماره موبایل</Label>
                      <p className="font-medium">{selectedApplication.phoneNumber}</p>
                    </div>
                    <div>
                      <Label>ایمیل</Label>
                      <p className="font-medium">{selectedApplication.email}</p>
                    </div>
                    <div>
                      <Label>شماره پروانه</Label>
                      <p className="font-medium">{selectedApplication.licenseNumber}</p>
                    </div>
                  </div>
                </div>

                {/* Educational Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">اطلاعات تحصیلی</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>مدرک تحصیلی</Label>
                      <p className="font-medium">{selectedApplication.degree}</p>
                    </div>
                    <div>
                      <Label>دانشگاه</Label>
                      <p className="font-medium">{selectedApplication.university}</p>
                    </div>
                    <div>
                      <Label>سابقه کاری</Label>
                      <p className="font-medium">{selectedApplication.workExperience} سال</p>
                    </div>
                    <div>
                      <Label>رشته تحصیلی</Label>
                      <p className="font-medium">{(selectedApplication as any).specialization || 'مشخص نشده'}</p>
                    </div>
                    <div>
                      <Label>سال فارغ التحصیلی</Label>
                      <p className="font-medium">{(selectedApplication as any).graduationYear || 'مشخص نشده'}</p>
                    </div>
                    <div>
                      <Label>شماره پروانه</Label>
                      <p className="font-medium">{selectedApplication.licenseNumber}</p>
                    </div>
                  </div>
                  
                  {/* Educational Documents */}
                  <div className="mt-4">
                    <Label className="mb-2 block">مدارک تحصیلی</Label>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <span className="text-sm">مدارک تحصیلی آپلود شده</span>
                      </div>
                      <div className="mt-2 space-y-2">
                        {[(selectedApplication as any).educationDocuments].flat().filter(Boolean).length > 0 ? (
                          [(selectedApplication as any).educationDocuments].flat().filter(Boolean).map((doc: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                              <span className="text-sm">{doc.name || `مدرک ${index + 1}`}</span>
                              <Button size="sm" variant="outline" data-testid={`button-download-education-${index}`}>
                                <Download className="w-4 h-4 mr-2" />
                                دانلود
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500">هیچ فایلی آپلود نشده</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">اطلاعات حرفه‌ای</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>تاریخ صدور پروانه</Label>
                      <p className="font-medium">{(selectedApplication as any).licenseIssueDate || 'مشخص نشده'}</p>
                    </div>
                    <div>
                      <Label>محل کار قبلی</Label>
                      <p className="font-medium">{(selectedApplication as any).previousWorkplace || 'مشخص نشده'}</p>
                    </div>
                    <div>
                      <Label>تعرفه مشاوره</Label>
                      <p className="font-medium">{(selectedApplication as any).consultationFee ? `${(selectedApplication as any).consultationFee} تومان` : 'مشخص نشده'}</p>
                    </div>
                    <div>
                      <Label>ساعات در دسترس</Label>
                      <p className="font-medium">{(selectedApplication as any).availableHours || 'مشخص نشده'}</p>
                    </div>
                  </div>
                  
                  {/* Bio */}
                  {(selectedApplication as any).bio && (
                    <div className="mt-4">
                      <Label className="mb-2 block">معرفی خود</Label>
                      <div className="p-3 bg-gray-50 rounded border">
                        <p className="text-sm">{(selectedApplication as any).bio}</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Certificates */}
                  <div className="mt-4">
                    <Label className="mb-2 block">گواهینامه‌ها و دوره‌های تخصصی</Label>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <span className="text-sm">گواهینامه‌های آپلود شده</span>
                      </div>
                      <div className="mt-2 space-y-2">
                        {[(selectedApplication as any).certificates].flat().filter(Boolean).length > 0 ? (
                          [(selectedApplication as any).certificates].flat().filter(Boolean).map((cert: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                              <span className="text-sm">{cert.name || `گواهینامه ${index + 1}`}</span>
                              <Button size="sm" variant="outline" data-testid={`button-download-certificate-${index}`}>
                                <Download className="w-4 h-4 mr-2" />
                                دانلود
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500">هیچ فایلی آپلود نشده</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Specialties */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">تخصص‌ها</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedApplication.specialties.map((specialty) => (
                      <Badge key={specialty} variant="secondary">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                {selectedApplication.status === 'pending' && (
                  <div className="flex gap-4 pt-4 border-t">
                    <Button
                      onClick={() => {
                        handleApplicationAction(selectedApplication.id, 'approve');
                        setSelectedApplication(null);
                      }}
                      className="bg-green-600 hover:bg-green-700"
                      data-testid="button-approve-modal"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      تأیید درخواست
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        handleApplicationAction(selectedApplication.id, 'reject');
                        setSelectedApplication(null);
                      }}
                      data-testid="button-reject-modal"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      رد درخواست
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}