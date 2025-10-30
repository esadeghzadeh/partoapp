import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import VideoCall from "@/components/VideoCall";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Video, 
  Phone, 
  MessageCircle, 
  Send, 
  FileText,
  Clock,
  User,
  Calendar
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Consultation() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState([]);

  const { data: consultations = [], isLoading } = useQuery({
    queryKey: ['/api/consultations'],
    enabled: !!user && !id
  });

  const { data: currentConsultation } = useQuery({
    queryKey: ['/api/consultations', id],
    enabled: !!id
  });

  const { data: consultationMessages = [] } = useQuery({
    queryKey: ['/api/consultations', id, 'messages'],
    enabled: !!id
  });

  // WebSocket setup for real-time messaging
  useEffect(() => {
    if (id && user) {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log('WebSocket connected');
        socket.send(JSON.stringify({
          type: 'join',
          userId: user.id,
          consultationId: id
        }));
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          setMessages(prev => [...prev, data.data]);
          queryClient.invalidateQueries(['/api/consultations', id, 'messages']);
        }
      };

      setWs(socket);

      return () => {
        socket.close();
      };
    }
  }, [id, user, queryClient]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      return await apiRequest('POST', '/api/messages', messageData);
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries(['/api/consultations', id, 'messages']);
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
        description: "ارسال پیام با مشکل مواجه شد",
        variant: "destructive",
      });
    },
  });

  const updateConsultationStatus = useMutation({
    mutationFn: async ({ status, notes }) => {
      return await apiRequest('PATCH', `/api/consultations/${id}/status`, { status, notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['/api/consultations', id]);
      toast({
        title: "موفق",
        description: "وضعیت مشاوره به‌روزرسانی شد",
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
        description: "به‌روزرسانی وضعیت با مشکل مواجه شد",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (newMessage.trim() && id) {
      sendMessageMutation.mutate({
        consultationId: id,
        content: newMessage,
        messageType: 'text'
      });

      // Send via WebSocket for real-time delivery
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'message',
          consultationId: id,
          senderId: user.id,
          data: {
            content: newMessage,
            messageType: 'text',
            senderId: user.id,
            createdAt: new Date().toISOString()
          }
        }));
      }
    }
  };

  if (!id) {
    // Show consultations list
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">مشاوره‌های من</h1>
            <p className="text-gray-600">مشاهده و مدیریت مشاوره‌های خود</p>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-gray-300 rounded mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : consultations.length > 0 ? (
            <div className="space-y-4">
              {consultations.map((consultation) => (
                <Card key={consultation.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          {consultation.type === 'video' ? <Video className="w-6 h-6 text-primary" /> :
                           consultation.type === 'audio' ? <Phone className="w-6 h-6 text-primary" /> :
                           <MessageCircle className="w-6 h-6 text-primary" />}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            دکتر {consultation.doctor?.user?.firstName} {consultation.doctor?.user?.lastName}
                          </h3>
                          <p className="text-sm text-gray-600">{consultation.doctor?.specialty}</p>
                        </div>
                      </div>
                      <div className="text-left rtl:text-right">
                        <Badge variant={
                          consultation.status === 'completed' ? 'default' :
                          consultation.status === 'in_progress' ? 'secondary' :
                          consultation.status === 'scheduled' ? 'outline' :
                          'destructive'
                        }>
                          {consultation.status === 'completed' ? 'تکمیل شده' :
                           consultation.status === 'in_progress' ? 'در حال انجام' :
                           consultation.status === 'scheduled' ? 'رزرو شده' :
                           'لغو شده'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 ml-1" />
                          {new Date(consultation.scheduledAt).toLocaleDateString('fa-IR')}
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 ml-1" />
                          {new Date(consultation.scheduledAt).toLocaleTimeString('fa-IR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => window.location.href = `/consultation/${consultation.id}`}
                        data-testid={`button-view-consultation-${consultation.id}`}
                      >
                        مشاهده جزئیات
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">مشاوره‌ای یافت نشد</h3>
                <p className="text-gray-600 mb-6">
                  هنوز مشاوره‌ای رزرو نکرده‌اید. همین الان شروع کنید!
                </p>
                <Button onClick={() => window.location.href = '/doctors'} data-testid="button-book-new-consultation">
                  رزرو مشاوره جدید
                </Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    );
  }

  // Show specific consultation
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentConsultation ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Consultation Info */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    اطلاعات مشاوره
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">پزشک</label>
                      <p className="font-semibold">
                        دکتر {currentConsultation.doctor?.user?.firstName} {currentConsultation.doctor?.user?.lastName}
                      </p>
                      <p className="text-sm text-gray-600">{currentConsultation.doctor?.specialty}</p>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">نوع مشاوره</label>
                      <div className="flex items-center mt-1">
                        {currentConsultation.type === 'video' ? <Video className="w-4 h-4 ml-2" /> :
                         currentConsultation.type === 'audio' ? <Phone className="w-4 h-4 ml-2" /> :
                         <MessageCircle className="w-4 h-4 ml-2" />}
                        <span>
                          {currentConsultation.type === 'video' ? 'ویدیویی' :
                           currentConsultation.type === 'audio' ? 'تلفنی' :
                           'متنی'}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">وضعیت</label>
                      <div className="mt-1">
                        <Badge variant={
                          currentConsultation.status === 'completed' ? 'default' :
                          currentConsultation.status === 'in_progress' ? 'secondary' :
                          'outline'
                        }>
                          {currentConsultation.status === 'completed' ? 'تکمیل شده' :
                           currentConsultation.status === 'in_progress' ? 'در حال انجام' :
                           'رزرو شده'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">زمان</label>
                      <p>{new Date(currentConsultation.scheduledAt).toLocaleString('fa-IR')}</p>
                    </div>

                    {currentConsultation.status === 'scheduled' && (
                      <Button
                        className="w-full"
                        onClick={() => updateConsultationStatus.mutate({ status: 'in_progress' })}
                        data-testid="button-start-consultation"
                      >
                        شروع مشاوره
                      </Button>
                    )}

                    {currentConsultation.status === 'in_progress' && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => updateConsultationStatus.mutate({ status: 'completed' })}
                        data-testid="button-end-consultation"
                      >
                        پایان مشاوره
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2">
              {currentConsultation.type === 'video' && currentConsultation.status === 'in_progress' ? (
                <VideoCall consultationId={id} />
              ) : (
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5" />
                      پیام‌ها
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col h-96">
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                      {[...consultationMessages, ...messages].map((message, index) => (
                        <div
                          key={message.id || index}
                          className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              message.senderId === user?.id
                                ? 'bg-primary text-white'
                                : 'bg-gray-200 text-gray-900'
                            }`}
                            data-testid={`message-${message.id || index}`}
                          >
                            <p>{message.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {new Date(message.createdAt).toLocaleTimeString('fa-IR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Message Input */}
                    {currentConsultation.status !== 'completed' && (
                      <div className="flex space-x-2 rtl:space-x-reverse">
                        <Input
                          placeholder="پیام خود را بنویسید..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="flex-1"
                          data-testid="input-new-message"
                        />
                        <Button
                          onClick={handleSendMessage}
                          disabled={!newMessage.trim() || sendMessageMutation.isPending}
                          data-testid="button-send-message"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-gray-300 rounded w-1/3 mx-auto"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto"></div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
