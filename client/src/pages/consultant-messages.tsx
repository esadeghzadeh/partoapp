import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Search, 
  Send,
  Phone,
  Video,
  MoreHorizontal,
  Paperclip,
  Smile,
  User,
  Clock,
  CheckCheck
} from "lucide-react";
import ConsultantNavigation from "@/components/ConsultantNavigation";

export default function ConsultantMessages() {
  const [selectedChat, setSelectedChat] = useState<number | null>(1);
  const [messageText, setMessageText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Mock chat data
  const chats = [
    {
      id: 1,
      clientName: "مریم احمدی",
      lastMessage: "ممنون از جلسه امروز",
      lastMessageTime: "10:30",
      unreadCount: 2,
      isOnline: true,
      avatar: null
    },
    {
      id: 2,
      clientName: "علی محمدی",
      lastMessage: "سلام دکتر، موقعیت جدید پیدا کردم",
      lastMessageTime: "09:15",
      unreadCount: 0,
      isOnline: false,
      avatar: null
    },
    {
      id: 3,
      clientName: "فاطمه کریمی",
      lastMessage: "نوبت هفته آینده آزاد دارید؟",
      lastMessageTime: "دیروز",
      unreadCount: 1,
      isOnline: true,
      avatar: null
    },
    {
      id: 4,
      clientName: "حسن رضایی",
      lastMessage: "تشکر از راهنمایی‌هاتون",
      lastMessageTime: "2 روز پیش",
      unreadCount: 0,
      isOnline: false,
      avatar: null
    }
  ];

  const messages = [
    {
      id: 1,
      senderId: "client",
      senderName: "مریم احمدی",
      content: "سلام دکتر، امیدوارم حالتون خوب باشه",
      timestamp: "09:30",
      isRead: true
    },
    {
      id: 2,
      senderId: "consultant",
      senderName: "شما",
      content: "سلام مریم عزیز، ممنون. شما چطورید؟",
      timestamp: "09:32",
      isRead: true
    },
    {
      id: 3,
      senderId: "client",
      senderName: "مریم احمدی",
      content: "خوبم ممنون. می‌خواستم در مورد تکنیک‌هایی که گفتید صحبت کنیم",
      timestamp: "09:35",
      isRead: true
    },
    {
      id: 4,
      senderId: "consultant",
      senderName: "شما",
      content: "البته، چه سوالی دارید؟ آیا تمرین‌های تنفسی رو امتحان کردید؟",
      timestamp: "09:36",
      isRead: true
    },
    {
      id: 5,
      senderId: "client",
      senderName: "مریم احمدی",
      content: "بله، خیلی کمک کرده. الان احساس آرامش بیشتری دارم",
      timestamp: "10:15",
      isRead: true
    },
    {
      id: 6,
      senderId: "client",
      senderName: "مریم احمدی",
      content: "ممنون از جلسه امروز",
      timestamp: "10:30",
      isRead: false
    }
  ];

  const filteredChats = chats.filter(chat =>
    chat.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedChatData = chats.find(chat => chat.id === selectedChat);

  const handleSendMessage = () => {
    if (messageText.trim()) {
      // Handle sending message
      setMessageText("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">پیام‌ها</h1>
            <p className="text-gray-600">ارتباط با مراجعان</p>
          </div>
          <Badge variant="secondary" className="px-3 py-1">
            {chats.reduce((total, chat) => total + chat.unreadCount, 0)} پیام جدید
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Chat List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  گفتگوها
                </CardTitle>
                <Badge variant="outline">
                  {filteredChats.length} گفتگو
                </Badge>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="جستجو در گفتگوها..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                  data-testid="input-search-chats"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1 max-h-[500px] overflow-y-auto">
                {filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-r-4 transition-colors ${
                      selectedChat === chat.id 
                        ? 'bg-blue-50 border-r-blue-500' 
                        : 'border-r-transparent'
                    }`}
                    onClick={() => setSelectedChat(chat.id)}
                    data-testid={`chat-item-${chat.id}`}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-gray-500" />
                      </div>
                      {chat.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 truncate">{chat.clientName}</h3>
                        <span className="text-xs text-gray-500">{chat.lastMessageTime}</span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                    </div>
                    {chat.unreadCount > 0 && (
                      <Badge variant="destructive" className="text-xs px-2 py-1">
                        {chat.unreadCount}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2 flex flex-col">
            {selectedChatData ? (
              <>
                {/* Chat Header */}
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-500" />
                        </div>
                        {selectedChatData.isOnline && (
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{selectedChatData.clientName}</h3>
                        <p className="text-sm text-gray-500">
                          {selectedChatData.isOnline ? 'آنلاین' : 'آفلاین'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" data-testid="button-voice-call">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" data-testid="button-video-call">
                        <Video className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" data-testid="button-more-options">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="flex-1 p-4 overflow-y-auto bg-gray-50/50">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderId === 'consultant' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.senderId === 'consultant'
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-900 border'
                          }`}
                          data-testid={`message-${message.id}`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className={`flex items-center justify-end gap-1 mt-1 ${
                            message.senderId === 'consultant' ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            <span className="text-xs">{message.timestamp}</span>
                            {message.senderId === 'consultant' && (
                              <CheckCheck className={`w-3 h-3 ${message.isRead ? 'text-blue-200' : 'text-blue-300'}`} />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>

                {/* Message Input */}
                <div className="border-t p-4">
                  <div className="flex items-center gap-3">
                    <Button size="sm" variant="outline" data-testid="button-attach-file">
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <Input
                      placeholder="پیام خود را بنویسید..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1"
                      data-testid="input-message"
                    />
                    <Button size="sm" variant="outline" data-testid="button-emoji">
                      <Smile className="w-4 h-4" />
                    </Button>
                    <Button 
                      onClick={handleSendMessage}
                      className="bg-blue-600 hover:bg-blue-700"
                      data-testid="button-send-message"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <CardContent className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">یک گفتگو انتخاب کنید</h3>
                  <p className="text-gray-500">برای شروع گفتگو، یکی از مراجعان را انتخاب کنید</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}