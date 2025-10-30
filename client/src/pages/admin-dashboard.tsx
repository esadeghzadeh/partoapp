import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ConsultantDetailsModal } from "@/components/ConsultantDetailsModal";
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock,
  FileText,
  LogOut,
  Eye,
  CheckCircle,
  XCircle,
  Calendar,
  DollarSign,
  Activity,
  Settings,
  TrendingUp,
  Ban,
  Play,
  Pause,
  Trash2,
  Download,
  Filter,
  Search,
  MessageCircle,
  Edit,
  Plus
} from "lucide-react";

interface ConsultantApplication {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  nationalId: string;
  birthDate: string;
  homeAddress?: string;
  biography?: string;
  field: string;
  lastDegree: string;
  university: string;
  graduationYear: string;
  workExperienceYears: string;
  workDescription?: string;
  specialties: string[];
  status: 'pending' | 'approved' | 'rejected';
  submissionDate: string;
  reviewDate?: string;
  reviewNotes?: string;
  nationalIdCardUrl?: string;
  birthCertificateUrl?: string;
  educationDocumentsUrls?: string[];
  profileImageUrl?: string;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<ConsultantApplication[]>([]);
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [consultants, setConsultants] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [articles, setArticles] = useState([]);
  const [comments, setComments] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedApplication, setSelectedApplication] = useState<ConsultantApplication | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [selectedComment, setSelectedComment] = useState<any>(null);
  const [currentSettings, setCurrentSettings] = useState({
    videoPricing: 500000,
    audioPricing: 400000,
    textPricing: 300000,
    systemCommission: 15
  });

  useEffect(() => {
    fetchApplications();
    fetchAppointments();
    fetchClients();
    fetchConsultants();
    fetchTransactions();
    fetchCommissions();
    fetchArticles();
    fetchComments();
    fetchCurrentSettings();
  }, []);

  const fetchCurrentSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const settings = await response.json();
        setCurrentSettings(settings);
        // Update form fields with current values
        if (document.getElementById('video-price')) {
          (document.getElementById('video-price') as HTMLInputElement).value = settings.videoPricing.toString();
        }
        if (document.getElementById('audio-price')) {
          (document.getElementById('audio-price') as HTMLInputElement).value = settings.audioPricing.toString();
        }
        if (document.getElementById('text-price')) {
          (document.getElementById('text-price') as HTMLInputElement).value = settings.textPricing.toString();
        }
        if (document.getElementById('commission')) {
          (document.getElementById('commission') as HTMLInputElement).value = settings.systemCommission.toString();
        }
      }
    } catch (error) {
      console.error('Error fetching current settings:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/appointments', { headers });
      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || []);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/clients', { headers });
      if (response.ok) {
        const data = await response.json();
        setClients(data.clients || []);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchConsultants = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/consultants', { headers });
      if (response.ok) {
        const data = await response.json();
        setConsultants(data.consultants || []);
      }
    } catch (error) {
      console.error('Error fetching consultants:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/transactions', { headers });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions || []);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchCommissions = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/commissions', { headers });
      if (response.ok) {
        const data = await response.json();
        setCommissions(data.commissions || []);
      }
    } catch (error) {
      console.error('Error fetching commissions:', error);
    }
  };

  const fetchArticles = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/articles', { headers });
      if (response.ok) {
        const data = await response.json();
        setArticles(data.articles || []);
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
    }
  };

  const fetchComments = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/comments', { headers });
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  // Admin action handlers
  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch(`/api/admin/appointments/${appointmentId}/cancel`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ reason: 'Cancelled by admin' })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "نوبت لغو شد",
        });
        fetchAppointments();
      } else {
        throw new Error('Failed to cancel appointment');
      }
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      toast({
        title: "خطا",
        description: "خطا در لغو نوبت",
        variant: "destructive",
      });
    }
  };

  const handleToggleClientStatus = async (clientId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/clients/${clientId}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: `کاربر ${!isActive ? 'فعال' : 'غیرفعال'} شد`,
        });
        fetchClients();
      } else {
        throw new Error('Failed to toggle client status');
      }
    } catch (error) {
      console.error('Error toggling client status:', error);
      toast({
        title: "خطا",
        description: "خطا در تغییر وضعیت کاربر",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!confirm('آیا از حذف این کاربر اطمینان دارید؟')) return;
    
    try {
      const response = await fetch(`/api/admin/clients/${clientId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "کاربر حذف شد",
        });
        fetchClients();
      } else {
        throw new Error('Failed to delete client');
      }
    } catch (error) {
      console.error('Error deleting client:', error);
      toast({
        title: "خطا",
        description: "خطا در حذف کاربر",
        variant: "destructive",
      });
    }
  };

  const handleToggleConsultantStatus = async (consultantId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/consultants/${consultantId}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify({ isActive: !isActive })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: `مشاور ${!isActive ? 'فعال' : 'غیرفعال'} شد`,
        });
        fetchConsultants();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to toggle consultant status');
      }
    } catch (error) {
      console.error('Error toggling consultant status:', error);
      toast({
        title: "خطا",
        description: "خطا در تغییر وضعیت مشاور",
        variant: "destructive",
      });
    }
  };

  const handleDeleteConsultant = async (consultantId: string) => {
    if (!confirm('آیا از حذف این مشاور اطمینان دارید؟')) return;
    
    try {
      const response = await fetch(`/api/admin/consultants/${consultantId}`, {
        method: 'DELETE',
        credentials: 'include' // Include cookies for session
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "مشاور حذف شد",
        });
        fetchConsultants();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete consultant');
      }
    } catch (error) {
      console.error('Error deleting consultant:', error);
      toast({
        title: "خطا",
        description: "خطا در حذف مشاور",
        variant: "destructive",
      });
    }
  };

  const handleSaveSettings = async () => {
    try {
      const videoPrice = (document.getElementById('video-price') as HTMLInputElement)?.value;
      const audioPrice = (document.getElementById('audio-price') as HTMLInputElement)?.value;
      const textPrice = (document.getElementById('text-price') as HTMLInputElement)?.value;
      const commission = (document.getElementById('commission') as HTMLInputElement)?.value;

      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify({
          videoPricing: parseInt(videoPrice || '500000'),
          audioPricing: parseInt(audioPrice || '400000'),
          textPricing: parseInt(textPrice || '300000'),
          systemCommission: parseInt(commission || '15')
        })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "تنظیمات ذخیره شد",
        });
        // Refresh settings after save
        fetchCurrentSettings();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره تنظیمات",
        variant: "destructive",
      });
    }
  };

  // Article management handlers
  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm('آیا از حذف این مطلب اطمینان دارید؟')) return;
    
    try {
      const response = await fetch(`/api/admin/articles/${articleId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "مطلب حذف شد",
        });
        fetchArticles();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete article');
      }
    } catch (error) {
      console.error('Error deleting article:', error);
      toast({
        title: "خطا",
        description: "خطا در حذف مطلب",
        variant: "destructive",
      });
    }
  };

  // Comment management handlers
  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('آیا از حذف این نظر اطمینان دارید؟')) return;
    
    try {
      const response = await fetch(`/api/admin/comments/${commentId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "نظر حذف شد",
        });
        fetchComments();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete comment');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast({
        title: "خطا",
        description: "خطا در حذف نظر",
        variant: "destructive",
      });
    }
  };

  const handleToggleCommentStatus = async (commentId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'approved' ? 'pending' : 'approved';
    
    try {
      const response = await fetch(`/api/admin/comments/${commentId}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: `نظر ${newStatus === 'approved' ? 'تایید' : 'لغو تایید'} شد`,
        });
        fetchComments();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to toggle comment status');
      }
    } catch (error) {
      console.error('Error toggling comment status:', error);
      toast({
        title: "خطا",
        description: "خطا در تغییر وضعیت نظر",
        variant: "destructive",
      });
    }
  };

  const handleToggleArticleStatus = async (articleId: string, isPublished: boolean) => {
    try {
      const response = await fetch(`/api/admin/articles/${articleId}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isPublished: !isPublished })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: `مقاله ${!isPublished ? 'منتشر' : 'از انتشار خارج'} شد`,
        });
        fetchArticles();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to toggle article status');
      }
    } catch (error) {
      console.error('Error toggling article status:', error);
      toast({
        title: "خطا",
        description: "خطا در تغییر وضعیت مقاله",
        variant: "destructive",
      });
    }
  };

  const handleToggleHomepageVisibility = async (commentId: string, isHomepageVisible: boolean) => {
    try {
      const response = await fetch(`/api/admin/comments/${commentId}/toggle-homepage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isHomepageVisible: !isHomepageVisible })
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: `نظر ${!isHomepageVisible ? 'به صفحه اصلی اضافه' : 'از صفحه اصلی حذف'} شد`,
        });
        fetchComments();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to toggle homepage visibility');
      }
    } catch (error) {
      console.error('Error toggling homepage visibility:', error);
      toast({
        title: "خطا",
        description: "خطا در تغییر نمایش در صفحه اصلی",
        variant: "destructive",
      });
    }
  };

  const fetchApplications = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch('/api/admin/consultant-applications', { headers });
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
        localStorage.clear();
        window.location.href = '/';
        window.location.reload();
      }
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      window.location.href = '/';
      window.location.reload();
    }
  };

  const approveApplication = async (applicationId: string, notes: string) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch(`/api/admin/consultant-applications/${applicationId}/approve`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ notes }),
      });

      if (response.ok) {
        toast({
          title: "موفق",
          description: "درخواست تایید شد",
        });
        fetchApplications();
        setShowDetailsModal(false);
        setSelectedApplication(null);
      } else {
        throw new Error('Failed to approve application');
      }
    } catch (error) {
      console.error('Error approving application:', error);
      toast({
        title: "خطا",
        description: "خطا در تایید درخواست",
        variant: "destructive",
      });
    }
  };

  const rejectApplication = async (applicationId: string, notes: string) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }
      
      const response = await fetch(`/api/admin/consultant-applications/${applicationId}/reject`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ notes }),
      });

      if (response.ok) {
        toast({
          title: "موفق", 
          description: "درخواست رد شد",
        });
        fetchApplications();
        setShowDetailsModal(false);
        setSelectedApplication(null);
      } else {
        throw new Error('Failed to reject application');
      }
    } catch (error) {
      console.error('Error rejecting application:', error);
      toast({
        title: "خطا",
        description: "خطا در رد درخواست",
        variant: "destructive",
      });
    }
  };

  const viewApplicationDetails = (application: ConsultantApplication) => {
    setSelectedApplication(application);
    setShowDetailsModal(true);
  };

  const pendingApplications = applications.filter(app => app.status === 'pending');
  const approvedApplications = applications.filter(app => app.status === 'approved');
  const rejectedApplications = applications.filter(app => app.status === 'rejected');

  return (
    <div className="min-h-screen bg-gray-50 p-4" data-testid="admin-dashboard">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">پنل مدیریت پرتو</h1>
            <p className="text-gray-600">مدیریت درخواست‌های مشاوران و نظارت بر سیستم</p>
          </div>
          <Button 
            onClick={handleLogout} 
            variant="outline" 
            className="flex items-center gap-2"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
            خروج از سیستم
          </Button>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 rtl:space-x-reverse">
              {[
                { key: 'overview', label: 'کلی', icon: Activity },
                { key: 'appointments', label: 'نوبت‌ها', icon: Calendar },
                { key: 'clients', label: 'مراجعه‌کنندگان', icon: Users },
                { key: 'consultants', label: 'مشاوران', icon: UserCheck },
                { key: 'transactions', label: 'تراکنش‌ها', icon: DollarSign },
                { key: 'commissions', label: 'کمیسیون‌ها', icon: TrendingUp },
                { key: 'articles', label: 'مجله سلامت', icon: FileText },
                { key: 'comments', label: 'نظرات کاربران', icon: MessageCircle },
                { key: 'applications', label: 'درخواست‌ها', icon: FileText },
                { key: 'settings', label: 'تنظیمات', icon: Settings }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setSelectedTab(tab.key)}
                    className={`${
                      selectedTab === tab.key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Overview Tab - Statistics Cards */}
        {selectedTab === 'overview' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">کل درخواست‌ها</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{applications.length}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">در انتظار بررسی</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{pendingApplications.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">تایید شده</CardTitle>
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{approvedApplications.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">رد شده</CardTitle>
                  <UserX className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{rejectedApplications.length}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">کل نوبت‌ها</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{appointments.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">رزرو شده</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {appointments.filter((apt: any) => apt.status === 'confirmed').length}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">انجام شده</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {appointments.filter((apt: any) => apt.status === 'completed').length}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">لغو شده</CardTitle>
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {appointments.filter((apt: any) => apt.status === 'cancelled').length}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Appointments Tab */}
        {selectedTab === 'appointments' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                مدیریت نوبت‌ها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {appointments.map((appointment: any) => (
                  <div key={appointment.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div>
                          <h3 className="font-medium text-lg">
                            مراجعه کننده: {appointment.client?.firstName || 'نامشخص'} {appointment.client?.lastName || ''}
                          </h3>
                          <p className="text-sm text-gray-600">
                            شماره موبایل: {appointment.client?.phoneNumber || 'نامشخص'}
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium">
                            مشاور: {appointment.consultant?.firstName || 'نامشخص'} {appointment.consultant?.lastName || ''}
                          </h4>
                          <p className="text-sm text-gray-600">
                            شماره مشاور: {appointment.consultant?.phoneNumber || 'نامشخص'}
                          </p>
                        </div>
                        <div className="flex gap-4 text-sm text-gray-600">
                          <span>📅 {appointment.date}</span>
                          <span>🕐 {appointment.timeSlot}</span>
                          <span>💰 {appointment.amount?.toLocaleString('fa-IR') || 'نامشخص'} تومان</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          نوع مشاوره: {appointment.consultationType === 'video' ? 'ویدیویی 📹' : 
                                      appointment.consultationType === 'audio' ? 'صوتی 🎤' : 
                                      appointment.consultationType === 'text' ? 'پیامی 💬' : 'نامشخص'}
                        </p>
                      </div>
                      <div className="flex gap-2 items-center">
                        <Badge className={`${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {appointment.status === 'confirmed' ? 'تایید شده' :
                           appointment.status === 'completed' ? 'انجام شده' :
                           appointment.status === 'cancelled' ? 'لغو شده' : appointment.status}
                        </Badge>
                        {appointment.status === 'confirmed' && (
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleCancelAppointment(appointment.id)}
                          >
                            <XCircle className="w-4 h-4" />
                            لغو
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Clients Tab */}
        {selectedTab === 'clients' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                مدیریت مراجعه‌کنندگان
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {clients.map((client: any) => (
                  <div key={client.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">{client.firstName} {client.lastName}</h3>
                        <p className="text-sm text-gray-600">{client.phoneNumber}</p>
                        <p className="text-sm text-gray-600">تاریخ عضویت: {new Date(client.createdAt).toLocaleDateString('fa-IR')}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                          مشاهده
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleToggleClientStatus(client.id, client.isActive)}
                        >
                          {client.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          {client.isActive ? 'غیرفعال' : 'فعال'}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleDeleteClient(client.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Consultants Tab */}
        {selectedTab === 'consultants' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                مدیریت مشاوران
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {consultants.map((consultant: any) => (
                  <div key={consultant.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">{consultant.firstName} {consultant.lastName}</h3>
                        <p className="text-sm text-gray-600">{consultant.phoneNumber}</p>
                        <p className="text-sm text-gray-600">تخصص: {consultant.specialty}</p>
                        <p className="text-sm text-gray-600">هزینه مشاوره: {consultant.consultationFee} تومان</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                          مشاهده
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleToggleConsultantStatus(consultant.id, consultant.isActive)}
                        >
                          {consultant.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          {consultant.isActive ? 'غیرفعال' : 'فعال'}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleDeleteConsultant(consultant.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Commissions Tab */}
        {selectedTab === 'commissions' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                مدیریت کمیسیون‌ها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">کل کمیسیون</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {(commissions.reduce((sum: number, c: any) => sum + (c.commissionAmount / 10), 0)).toLocaleString()} تومان
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">تعداد تراکنش‌ها</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">
                      {commissions.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">میانگین کمیسیون</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">
                      {commissions.length > 0 ? Math.round(commissions.reduce((sum: number, c: any) => sum + c.commissionPercentage, 0) / commissions.length) : 0}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">این ماه</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">
                      {(commissions.filter((c: any) => new Date(c.createdAt).getMonth() === new Date().getMonth()).reduce((sum: number, c: any) => sum + (c.commissionAmount / 10), 0)).toLocaleString()} تومان
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">تاریخچه کمیسیون‌ها</h3>
                {commissions.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    هیچ کمیسیونی ثبت نشده است
                  </div>
                ) : (
                  commissions.map((commission: any) => (
                    <div key={commission.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">جلسه #{commission.bookingId}</h4>
                            <Badge variant="outline" className="text-xs">
                              کمیسیون {commission.commissionPercentage}%
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">مشاور:</span>
                              <div className="font-medium">{commission.consultantName || 'نام مشاور'}</div>
                            </div>
                            <div>
                              <span className="text-gray-500">مراجع:</span>
                              <div className="font-medium">{commission.clientName || 'نام مراجع'}</div>
                            </div>
                            <div>
                              <span className="text-gray-500">مبلغ کل:</span>
                              <div className="font-medium">{(commission.totalAmount / 10).toLocaleString()} تومان</div>
                            </div>
                            <div>
                              <span className="text-gray-500">کمیسیون:</span>
                              <div className="font-medium text-green-600">+{(commission.commissionAmount / 10).toLocaleString()} تومان</div>
                            </div>
                          </div>
                          
                          <div className="text-xs text-gray-500">
                            {new Date(commission.createdAt).toLocaleDateString('fa-IR')} - {new Date(commission.createdAt).toLocaleTimeString('fa-IR')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Transactions Tab */}
        {selectedTab === 'transactions' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                مدیریت تراکنش‌ها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">کل پرداختی‌ها</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {transactions.filter((t: any) => t.type === 'payment' && t.status === 'completed').length}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">برگشتی‌ها</CardTitle>
                    <Ban className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">
                      {transactions.filter((t: any) => t.type === 'refund').length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">درخواست تسویه</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-yellow-600">
                      {transactions.filter((t: any) => t.type === 'settlement' && t.status === 'pending').length}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {transactions.map((transaction: any) => (
                  <div key={transaction.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">تراکنش #{transaction.id.slice(-8)}</h3>
                        <p className="text-sm text-gray-600">مبلغ: {transaction.amount} تومان</p>
                        <p className="text-sm text-gray-600">نوع: {
                          transaction.type === 'payment' ? 'پرداخت' :
                          transaction.type === 'refund' ? 'برگشت' :
                          transaction.type === 'settlement' ? 'تسویه' : transaction.type
                        }</p>
                      </div>
                      <Badge className={`${
                        transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        transaction.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {transaction.status === 'completed' ? 'تکمیل شده' :
                         transaction.status === 'pending' ? 'در انتظار' :
                         transaction.status === 'failed' ? 'ناموفق' : transaction.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Articles Tab - Health Magazine Management */}
        {selectedTab === 'articles' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  مدیریت مجله سلامت
                  <Badge variant="secondary" className="mr-2">
                    {articles.filter(a => a.isPublished).length} منتشر شده از {articles.length}
                  </Badge>
                </CardTitle>
                <Button 
                  onClick={() => {
                    setSelectedArticle(null);
                    setShowArticleModal(true);
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  مقاله جدید
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {articles.map((article: any) => (
                  <div key={article.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      {/* Article Image Placeholder */}
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500 text-xs flex-shrink-0">
                        تصویر مقاله
                      </div>
                      
                      {/* Article Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-800">{article.title}</h3>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{article.summary}</p>
                            <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <span>✍️</span>
                                {article.author}
                              </span>
                              <span className="flex items-center gap-1">
                                <span>📂</span>
                                {article.category}
                              </span>
                              <span className="flex items-center gap-1">
                                <span>👁️</span>
                                {article.views || 0} بازدید
                              </span>
                              <span className="flex items-center gap-1">
                                <span>⏱️</span>
                                {article.readTime || '5 دقیقه'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge className={article.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                {article.isPublished ? '✓ منتشر شده' : '📝 پیش‌نویس'}
                              </Badge>
                              {article.tags && (
                                <div className="flex gap-1">
                                  {article.tags.slice(0, 2).map((tag: string, index: number) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex gap-2 ml-4">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedArticle(article);
                                setShowArticleModal(true);
                              }}
                              className="flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3" />
                              ویرایش
                            </Button>
                            <Button 
                              size="sm" 
                              variant={article.isPublished ? "secondary" : "default"}
                              onClick={() => handleToggleArticleStatus(article.id, article.isPublished)}
                              className="flex items-center gap-1"
                            >
                              {article.isPublished ? (
                                <>
                                  <Pause className="w-3 h-3" />
                                  عدم انتشار
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3" />
                                  انتشار
                                </>
                              )}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleDeleteArticle(article.id)}
                              className="flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              حذف
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Comments Tab - User Reviews Management */}
        {selectedTab === 'comments' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  مدیریت نظرات کاربران
                  <Badge variant="secondary" className="mr-2">
                    {comments.filter(c => c.status === 'approved').length} تایید شده از {comments.length}
                  </Badge>
                </CardTitle>
                <Button 
                  onClick={() => {
                    setSelectedComment(null);
                    setShowCommentModal(true);
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  نظر جدید
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {comments.map((comment: any) => (
                  <div key={comment.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      {/* User Profile */}
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-sm">
                          {comment.authorProfile ? (
                            <img 
                              src={comment.authorProfile} 
                              alt={comment.authorName}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            comment.authorName.charAt(0)
                          )}
                        </div>
                      </div>
                      
                      {/* Comment Content */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            {/* User Info and Rating */}
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-gray-800">{comment.authorName}</h4>
                              <span className="text-sm text-gray-500">{comment.position}</span>
                              {comment.rating && (
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <span key={i} className={`text-sm ${i < comment.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                                      ⭐
                                    </span>
                                  ))}
                                  <span className="text-sm text-gray-500 mr-1">({comment.rating}/5)</span>
                                </div>
                              )}
                            </div>
                            
                            {/* Comment Text */}
                            <p className="text-gray-700 mb-3 leading-relaxed">{comment.content}</p>
                            
                            {/* Comment Metadata */}
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <span>🔧</span>
                                {comment.serviceType || 'عمومی'}
                              </span>
                              <span className="flex items-center gap-1">
                                <span>📅</span>
                                {new Date(comment.createdAt).toLocaleDateString('fa-IR')}
                              </span>
                              <span className="flex items-center gap-1">
                                <span>📧</span>
                                {comment.authorEmail}
                              </span>
                            </div>
                            
                            {/* Status Badges */}
                            <div className="flex items-center gap-2 mt-3">
                              <Badge className={`${
                                comment.status === 'approved' ? 'bg-green-100 text-green-800' :
                                comment.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {comment.status === 'approved' ? '✓ تایید شده' :
                                 comment.status === 'rejected' ? '❌ رد شده' : '⏳ در انتظار بررسی'}
                              </Badge>
                              
                              {comment.isHomepageVisible && (
                                <Badge className="bg-blue-100 text-blue-800">
                                  🏠 نمایش در صفحه اصلی
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex gap-2 ml-4">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedComment(comment);
                                setShowCommentModal(true);
                              }}
                              className="flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3" />
                              ویرایش
                            </Button>
                            
                            <Button 
                              size="sm" 
                              variant={comment.status === 'approved' ? 'secondary' : 'default'}
                              onClick={() => handleToggleCommentStatus(comment.id, comment.status)}
                              className="flex items-center gap-1"
                            >
                              {comment.status === 'approved' ? (
                                <>
                                  <Ban className="w-3 h-3" />
                                  لغو تایید
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3" />
                                  تایید
                                </>
                              )}
                            </Button>
                            
                            <Button 
                              size="sm" 
                              variant={comment.isHomepageVisible ? 'secondary' : 'outline'}
                              onClick={() => handleToggleHomepageVisibility(comment.id, comment.isHomepageVisible)}
                              className="flex items-center gap-1"
                            >
                              {comment.isHomepageVisible ? 'حذف از صفحه اصلی' : 'نمایش در صفحه اصلی'}
                            </Button>
                            
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleDeleteComment(comment.id)}
                              className="flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              حذف
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Settings Tab */}
        {selectedTab === 'settings' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                تنظیمات سیستم
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Current Settings Display */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-3">تنظیمات فعلی سیستم</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">ویدیو کال:</span>
                      <span className="font-medium">{currentSettings.videoPricing?.toLocaleString()} ریال</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">تماس صوتی:</span>
                      <span className="font-medium">{currentSettings.audioPricing?.toLocaleString()} ریال</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">چت آنلاین:</span>
                      <span className="font-medium">{currentSettings.textPricing?.toLocaleString()} ریال</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">کمیسیون سیستم:</span>
                      <span className="font-medium">%{currentSettings.systemCommission}</span>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-4">تنظیمات تعرفه‌ها</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">مشاوره ویدیویی (ریال)</label>
                      <input 
                        key={`video-${currentSettings.videoPricing}`}
                        id="video-price"
                        type="number" 
                        className="w-full border rounded px-3 py-2" 
                        defaultValue={currentSettings.videoPricing}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">مشاوره صوتی (ریال)</label>
                      <input 
                        key={`audio-${currentSettings.audioPricing}`}
                        id="audio-price"
                        type="number" 
                        className="w-full border rounded px-3 py-2" 
                        defaultValue={currentSettings.audioPricing}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">مشاوره پیامی (ریال)</label>
                      <input 
                        key={`text-${currentSettings.textPricing}`}
                        id="text-price"
                        type="number" 
                        className="w-full border rounded px-3 py-2" 
                        defaultValue={currentSettings.textPricing}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">درصد کمیسیون سیستم</label>
                      <input 
                        key={`commission-${currentSettings.systemCommission}`}
                        id="commission"
                        type="number" 
                        className="w-full border rounded px-3 py-2" 
                        defaultValue={currentSettings.systemCommission}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                  <Button className="mt-4" onClick={handleSaveSettings}>ذخیره تنظیمات</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Applications Table */}
        {selectedTab === 'applications' && (
          <Card>
            <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              درخواست‌های مشاوران
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                هیچ درخواستی یافت نشد
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right p-3">نام</th>
                      <th className="text-right p-3">شماره تماس</th>
                      <th className="text-right p-3">تخصص‌ها</th>
                      <th className="text-right p-3">مدرک</th>
                      <th className="text-right p-3">وضعیت</th>
                      <th className="text-right p-3">تاریخ ثبت</th>
                      <th className="text-right p-3">عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((application) => (
                      <tr key={application.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <div>
                            <div className="font-medium">{application.firstName} {application.lastName}</div>
                            <div className="text-sm text-gray-500">{application.email}</div>
                          </div>
                        </td>
                        <td className="p-3">{application.phoneNumber}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {application.specialties?.slice(0, 2).map((specialty, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                            {application.specialties?.length > 2 && (
                              <span className="text-xs text-gray-500">+{application.specialties.length - 2}</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-sm">
                            <div>{application.lastDegree}</div>
                            <div className="text-gray-500">{application.university}</div>
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge 
                            variant={
                              application.status === 'approved' ? 'default' :
                              application.status === 'rejected' ? 'destructive' : 'secondary'
                            }
                          >
                            {application.status === 'pending' && 'در انتظار'}
                            {application.status === 'approved' && 'تایید شده'}
                            {application.status === 'rejected' && 'رد شده'}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm">
                          {new Date(application.submissionDate).toLocaleDateString('fa-IR')}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => viewApplicationDetails(application)}
                              data-testid={`button-view-${application.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
        )}

        {/* Consultant Details Modal */}
        {selectedApplication && (
          <ConsultantDetailsModal
            application={selectedApplication}
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedApplication(null);
            }}
            onApprove={approveApplication}
            onReject={rejectApplication}
          />
        )}
      </div>
    </div>
  );
}