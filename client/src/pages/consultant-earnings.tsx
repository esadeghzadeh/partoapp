import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  Calendar,
  Download,
  Eye,
  CreditCard,
  Wallet,
  Receipt,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import ConsultantNavigation from "@/components/ConsultantNavigation";

export default function ConsultantEarnings() {
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  // Mock earnings data
  const earningsData = {
    thisMonth: 4250000,
    lastMonth: 3800000,
    thisYear: 47000000,
    pending: 850000,
    withdrawn: 3400000,
    available: 0
  };

  const transactions = [
    {
      id: 1,
      clientName: "مریم احمدی",
      sessionDate: "2025-01-20",
      amount: 150000,
      status: "completed",
      paymentMethod: "card",
      sessionType: "video",
      duration: 60
    },
    {
      id: 2,
      clientName: "علی محمدی",
      sessionDate: "2025-01-19",
      amount: 120000,
      status: "pending",
      paymentMethod: "transfer",
      sessionType: "audio",
      duration: 45
    },
    {
      id: 3,
      clientName: "فاطمه کریمی",
      sessionDate: "2025-01-18",
      amount: 180000,
      status: "completed",
      paymentMethod: "card",
      sessionType: "video",
      duration: 60
    },
    {
      id: 4,
      clientName: "حسن رضایی",
      sessionDate: "2025-01-17",
      amount: 100000,
      status: "failed",
      paymentMethod: "card",
      sessionType: "chat",
      duration: 30
    }
  ];

  const monthlyBreakdown = [
    { month: "دی ماه", revenue: 4250000, sessions: 28, avgSession: 151786 },
    { month: "آذر ماه", revenue: 3800000, sessions: 25, avgSession: 152000 },
    { month: "آبان ماه", revenue: 4100000, sessions: 27, avgSession: 151852 },
    { month: "مهر ماه", revenue: 3950000, sessions: 26, avgSession: 151923 },
    { month: "شهریور ماه", revenue: 4300000, sessions: 30, avgSession: 143333 },
    { month: "مرداد ماه", revenue: 4000000, sessions: 28, avgSession: 142857 }
  ];

  const withdrawalHistory = [
    {
      id: 1,
      amount: 3000000,
      date: "2025-01-15",
      status: "completed",
      method: "bank_transfer",
      referenceId: "WT-2025-001"
    },
    {
      id: 2,
      amount: 2500000,
      date: "2024-12-15",
      status: "completed",
      method: "bank_transfer",
      referenceId: "WT-2024-012"
    },
    {
      id: 3,
      amount: 2200000,
      date: "2024-11-15",
      status: "completed",
      method: "bank_transfer",
      referenceId: "WT-2024-011"
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">تکمیل شده</Badge>;
      case 'pending':
        return <Badge variant="outline">در انتظار</Badge>;
      case 'failed':
        return <Badge variant="destructive">ناموفق</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      case 'transfer':
        return <Wallet className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount) + ' تومان';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">درآمدها و پرداخت‌ها</h1>
            <p className="text-gray-600">مدیریت درآمد و تراکنش‌های مالی</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex bg-white rounded-lg border">
              <Button
                variant={selectedPeriod === 'week' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setSelectedPeriod('week')}
                data-testid="button-period-week"
              >
                هفته
              </Button>
              <Button
                variant={selectedPeriod === 'month' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setSelectedPeriod('month')}
                data-testid="button-period-month"
              >
                ماه
              </Button>
              <Button
                variant={selectedPeriod === 'year' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setSelectedPeriod('year')}
                data-testid="button-period-year"
              >
                سال
              </Button>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-request-withdrawal">
              <Download className="w-4 h-4 mr-2" />
              درخواست برداشت
            </Button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">درآمد این ماه</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(earningsData.thisMonth)}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600">
                      +{(((earningsData.thisMonth - earningsData.lastMonth) / earningsData.lastMonth) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">ماه گذشته</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(earningsData.lastMonth)}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">28 جلسه</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">در انتظار پرداخت</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(earningsData.pending)}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">6 تراکنش</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">قابل برداشت</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(earningsData.available)}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">موجودی حساب</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="transactions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="transactions" data-testid="tab-transactions">تراکنش‌ها</TabsTrigger>
            <TabsTrigger value="monthly" data-testid="tab-monthly">آمار ماهانه</TabsTrigger>
            <TabsTrigger value="withdrawals" data-testid="tab-withdrawals">برداشت‌ها</TabsTrigger>
          </TabsList>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5" />
                  تراکنش‌های اخیر
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      data-testid={`transaction-${transaction.id}`}
                    >
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          {getPaymentMethodIcon(transaction.paymentMethod)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{transaction.clientName}</h4>
                          <p className="text-sm text-gray-600">
                            {new Date(transaction.sessionDate).toLocaleDateString('fa-IR')} - 
                            {transaction.sessionType === 'video' ? ' ویدیو' : 
                             transaction.sessionType === 'audio' ? ' صوتی' : ' چت'} - 
                            {transaction.duration} دقیقه
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-left">
                          <p className="font-bold text-lg">{formatCurrency(transaction.amount)}</p>
                          <p className="text-sm text-gray-500">{transaction.paymentMethod === 'card' ? 'کارت' : 'انتقال'}</p>
                        </div>
                        {getStatusBadge(transaction.status)}
                        <Button size="sm" variant="outline" data-testid={`button-view-transaction-${transaction.id}`}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Monthly Tab */}
          <TabsContent value="monthly" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  درآمد ماهانه
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {monthlyBreakdown.map((month) => (
                    <div key={month.month} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{month.month}</h3>
                        <p className="text-sm text-gray-600">{month.sessions} جلسه</p>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-lg">{formatCurrency(month.revenue)}</p>
                        <p className="text-sm text-gray-500">میانگین: {formatCurrency(month.avgSession)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Withdrawals Tab */}
          <TabsContent value="withdrawals" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  تاریخچه برداشت‌ها
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {withdrawalHistory.map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`withdrawal-${withdrawal.id}`}
                    >
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Download className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            برداشت به حساب بانکی
                          </h4>
                          <p className="text-sm text-gray-600">
                            {new Date(withdrawal.date).toLocaleDateString('fa-IR')} - کد: {withdrawal.referenceId}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-left">
                          <p className="font-bold text-lg">{formatCurrency(withdrawal.amount)}</p>
                          <p className="text-sm text-gray-500">انتقال بانکی</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          تکمیل شده
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}