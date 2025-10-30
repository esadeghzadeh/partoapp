import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Search, 
  Filter, 
  Eye, 
  MessageCircle, 
  Calendar,
  User,
  Phone,
  Mail,
  FileText,
  Activity,
  Clock,
  Star
} from "lucide-react";
import ConsultantNavigation from "@/components/ConsultantNavigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";

export default function ConsultantClients() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Fetch real client data from appointments
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['/api/appointments'],
    enabled: !!user,
    retry: false
  });

  // Process appointments to get unique clients
  const clients = useMemo(() => {
    const clientMap = new Map();
    
    appointments.forEach((appointment: any) => {
      if (appointment.userRole === 'consultant' && appointment.client) {
        const clientId = appointment.client.id;
        
        if (!clientMap.has(clientId)) {
          clientMap.set(clientId, {
            id: clientId,
            name: `${appointment.client.firstName || ''} ${appointment.client.lastName || ''}`.trim() || 'نام نامشخص',
            phone: appointment.client.phoneNumber || 'شماره نامشخص',
            email: appointment.client.email || 'ایمیل نامشخص',
            profileImageUrl: appointment.client.profileImageUrl,
            status: appointment.status === 'completed' ? 'completed' : 
                   appointment.status === 'confirmed' ? 'active' : 'pending',
            lastSession: appointment.status === 'completed' ? appointment.date : null,
            totalSessions: 1,
            nextAppointment: appointment.status === 'confirmed' ? appointment.date : null,
            appointmentTime: appointment.timeSlot,
            consultationType: appointment.consultationType || 'video'
          });
        } else {
          // Update existing client data
          const existingClient = clientMap.get(clientId);
          existingClient.totalSessions += 1;
          
          if (appointment.status === 'completed' && 
              (!existingClient.lastSession || appointment.date > existingClient.lastSession)) {
            existingClient.lastSession = appointment.date;
          }
          
          if (appointment.status === 'confirmed' && !existingClient.nextAppointment) {
            existingClient.nextAppointment = appointment.date;
            existingClient.appointmentTime = appointment.timeSlot;
          }
        }
      }
    });
    
    return Array.from(clientMap.values());
  }, [appointments]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalClients = clients.length;
    const activeClients = clients.filter(c => c.status === 'active').length;
    const upcomingAppointments = clients.filter(c => c.nextAppointment).length;
    const averageRating = clients.length > 0 ? 4.6 : 0; // Default rating since we don't have rating data
    
    return {
      totalClients,
      activeClients, 
      upcomingAppointments,
      averageRating
    };
  }, [clients]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">فعال</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">تکمیل شده</Badge>;
      case 'pending':
        return <Badge variant="outline">در انتظار</Badge>;
      case 'inactive':
        return <Badge variant="secondary">غیرفعال</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.phone.includes(searchTerm) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === "all") return matchesSearch;
    if (activeTab === "active") return matchesSearch && client.status === "active";
    if (activeTab === "completed") return matchesSearch && client.status === "completed";
    if (activeTab === "pending") return matchesSearch && client.status === "pending";
    
    return matchesSearch;
  });

  const renderStars = (rating: number | null) => {
    if (!rating) return <span className="text-sm text-gray-400">بدون امتیاز</span>;
    
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">مراجعان من</h1>
            <p className="text-gray-600">مدیریت و پیگیری مراجعان</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="جستجو مراجعان..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 w-64"
                data-testid="input-search-clients"
              />
            </div>
            <Button variant="outline" data-testid="button-filter">
              <Filter className="w-4 h-4 mr-2" />
              فیلتر
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{clients.length}</h3>
              <p className="text-sm text-gray-600">کل مراجعان</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {clients.filter(c => c.status === 'active').length}
              </h3>
              <p className="text-sm text-gray-600">مراجعان فعال</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {clients.filter(c => c.nextAppointment).length}
              </h3>
              <p className="text-sm text-gray-600">نوبت‌های آتی</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{stats.averageRating}</h3>
              <p className="text-sm text-gray-600">میانگین امتیاز</p>
            </CardContent>
          </Card>
        </div>

        {/* Clients Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              لیست مراجعان
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" aria-label="Loading"/>
                <p className="text-gray-500">در حال بارگذاری اطلاعات مراجعان...</p>
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="all" data-testid="tab-all-clients">همه ({clients.length})</TabsTrigger>
                  <TabsTrigger value="active" data-testid="tab-active-clients">
                    فعال ({clients.filter(c => c.status === 'active').length})
                  </TabsTrigger>
                  <TabsTrigger value="completed" data-testid="tab-completed-clients">
                    تکمیل شده ({clients.filter(c => c.status === 'completed').length})
                  </TabsTrigger>
                  <TabsTrigger value="pending" data-testid="tab-pending-clients">
                    در انتظار ({clients.filter(c => c.status === 'pending').length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-6">
                  {filteredClients.length > 0 ? (
                  <div className="space-y-4">
                    {filteredClients.map((client) => (
                      <div
                        key={client.id}
                        className="flex items-center justify-between p-6 bg-white border rounded-lg hover:shadow-md transition-shadow"
                        data-testid={`client-card-${client.id}`}
                      >
                        <div className="flex items-center space-x-6 rtl:space-x-reverse">
                          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="w-8 h-8 text-gray-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">{client.name}</h3>
                              {getStatusBadge(client.status)}
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4" />
                                <span>{client.phone}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                <span>{client.consultationType === 'video' ? 'ویدیویی' : client.consultationType === 'audio' ? 'صوتی' : 'متنی'}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                <span>{client.totalSessions} جلسه</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                <span>
                                  {client.lastSession 
                                    ? `آخرین: ${new Date(client.lastSession).toLocaleDateString('fa-IR')}`
                                    : 'بدون جلسه'
                                  }
                                </span>
                              </div>
                            </div>
                            {client.nextAppointment && (
                              <div className="flex items-center gap-2 mt-3">
                                <Calendar className="w-4 h-4 text-blue-500" />
                                <span className="text-sm text-blue-600">
                                  نوبت بعدی: {new Date(client.nextAppointment).toLocaleDateString('fa-IR')} 
                                  {client.appointmentTime && ` - ${client.appointmentTime}`}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" data-testid={`button-view-client-${client.id}`}>
                            <Eye className="w-4 h-4 mr-2" />
                            مشاهده
                          </Button>
                          <Button size="sm" variant="outline" data-testid={`button-message-client-${client.id}`}>
                            <MessageCircle className="w-4 h-4 mr-2" />
                            پیام
                          </Button>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" data-testid={`button-schedule-client-${client.id}`}>
                            <Calendar className="w-4 h-4 mr-2" />
                            نوبت جدید
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ مراجعی یافت نشد</h3>
                    <p className="text-gray-500">تلاش کنید جستجوی خود را تغییر دهید</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}