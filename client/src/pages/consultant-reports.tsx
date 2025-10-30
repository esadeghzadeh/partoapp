import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Download,
  Eye,
  Activity,
  Star,
  Target
} from "lucide-react";
import ConsultantNavigation from "@/components/ConsultantNavigation";

export default function ConsultantReports() {
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  // Mock data for reports
  const statsData = {
    totalSessions: 145,
    totalClients: 32,
    averageRating: 4.6,
    revenue: 15750000,
    completionRate: 94,
    responseTime: 2.4
  };

  const sessionTrends = [
    { month: "فروردین", sessions: 12, revenue: 1200000 },
    { month: "اردیبهشت", sessions: 18, revenue: 1800000 },
    { month: "خرداد", sessions: 22, revenue: 2200000 },
    { month: "تیر", sessions: 25, revenue: 2500000 },
    { month: "مرداد", sessions: 28, revenue: 2800000 },
    { month: "شهریور", sessions: 30, revenue: 3000000 }
  ];

  const clientSatisfaction = [
    { rating: 5, count: 18, percentage: 56 },
    { rating: 4, count: 10, percentage: 31 },
    { rating: 3, count: 3, percentage: 9 },
    { rating: 2, count: 1, percentage: 3 },
    { rating: 1, count: 0, percentage: 0 }
  ];

  const diagnosisStats = [
    { diagnosis: "اضطراب اجتماعی", count: 12, percentage: 38 },
    { diagnosis: "افسردگی", count: 8, percentage: 25 },
    { diagnosis: "مشاوره خانوادگی", count: 6, percentage: 19 },
    { diagnosis: "اختلال خواب", count: 4, percentage: 13 },
    { diagnosis: "استرس شغلی", count: 2, percentage: 6 }
  ];

  const performanceMetrics = [
    { metric: "نرخ تکمیل جلسات", value: "94%", trend: "+2.1%", color: "green" },
    { metric: "میانگین مدت جلسه", value: "52 دقیقه", trend: "+3 دقیقه", color: "blue" },
    { metric: "زمان پاسخ‌گویی", value: "2.4 ساعت", trend: "-0.5 ساعت", color: "green" },
    { metric: "نرخ بازگشت مراجعان", value: "78%", trend: "+5.2%", color: "green" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <ConsultantNavigation />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">گزارش‌ها و آمار</h1>
            <p className="text-gray-600">تحلیل عملکرد و آمار فعالیت‌های مشاوره‌ای</p>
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
            <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-export-report">
              <Download className="w-4 h-4 mr-2" />
              خروجی گزارش
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{statsData.totalSessions}</h3>
              <p className="text-sm text-gray-600">کل جلسات</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{statsData.totalClients}</h3>
              <p className="text-sm text-gray-600">کل مراجعان</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{statsData.averageRating}</h3>
              <p className="text-sm text-gray-600">میانگین امتیاز</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {(statsData.revenue / 1000000).toFixed(1)}M
              </h3>
              <p className="text-sm text-gray-600">درآمد (تومان)</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{statsData.completionRate}%</h3>
              <p className="text-sm text-gray-600">نرخ تکمیل</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{statsData.responseTime}h</h3>
              <p className="text-sm text-gray-600">زمان پاسخ</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="performance" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="performance" data-testid="tab-performance">عملکرد</TabsTrigger>
            <TabsTrigger value="trends" data-testid="tab-trends">روند فعالیت</TabsTrigger>
            <TabsTrigger value="satisfaction" data-testid="tab-satisfaction">رضایت مراجعان</TabsTrigger>
            <TabsTrigger value="diagnosis" data-testid="tab-diagnosis">آمار تشخیص</TabsTrigger>
          </TabsList>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  شاخص‌های عملکردی
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {performanceMetrics.map((metric) => (
                    <div key={metric.metric} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900">{metric.metric}</h3>
                        <Badge 
                          variant={metric.color === 'green' ? 'default' : 'secondary'}
                          className={metric.color === 'green' ? 'bg-green-100 text-green-800' : ''}
                        >
                          {metric.trend}
                        </Badge>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  روند جلسات و درآمد
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sessionTrends.map((trend) => (
                    <div key={trend.month} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">{trend.month}</h3>
                        <p className="text-sm text-gray-600">{trend.sessions} جلسه</p>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-lg">{(trend.revenue / 1000000).toFixed(1)}M تومان</p>
                        <div className="w-32 bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(trend.sessions / 30) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Satisfaction Tab */}
          <TabsContent value="satisfaction" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  توزیع امتیازات مراجعان
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {clientSatisfaction.map((item) => (
                    <div key={item.rating} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < item.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                        <span className="font-medium">{item.rating} ستاره</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">{item.count} نفر</span>
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-yellow-400 h-2 rounded-full" 
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="font-medium">{item.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Diagnosis Tab */}
          <TabsContent value="diagnosis" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  آمار تشخیص‌ها
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {diagnosisStats.map((item) => (
                    <div key={item.diagnosis} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">{item.diagnosis}</h3>
                        <p className="text-sm text-gray-600">{item.count} مراجع</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="font-medium">{item.percentage}%</span>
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