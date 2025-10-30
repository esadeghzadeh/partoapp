import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Star, TrendingUp, Target, BookOpen, Zap, Award, Home, User, LogOut, Menu, X } from 'lucide-react';
import { Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

const moodEntrySchema = z.object({
  moodScore: z.number().min(1).max(10),
  notes: z.string().optional()
});

const journalEntrySchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, 'محتوای روزنوشت الزامی است'),
  mood: z.string().optional()
});

export default function ProgressPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedMood, setSelectedMood] = useState(5);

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

  const { data: progressData, isLoading } = useQuery<{
    progress: any;
    milestones: any[];
    recentMoods: any[];
    recentJournals: any[];
  }>({
    queryKey: ['/api/progress'],
    retry: false,
  });

  const moodForm = useForm({
    resolver: zodResolver(moodEntrySchema),
    defaultValues: {
      moodScore: 5,
      notes: ''
    }
  });

  const journalForm = useForm({
    resolver: zodResolver(journalEntrySchema),
    defaultValues: {
      title: '',
      content: '',
      mood: ''
    }
  });

  const moodMutation = useMutation({
    mutationFn: async (data: z.infer<typeof moodEntrySchema>) => {
      return await apiRequest('/api/progress/mood', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
      toast({
        title: 'موفق',
        description: 'خلق شما ثبت شد',
      });
      moodForm.reset();
    },
    onError: (error) => {
      toast({
        title: 'خطا',
        description: 'خطا در ثبت خلق',
        variant: 'destructive',
      });
    }
  });

  const journalMutation = useMutation({
    mutationFn: async (data: z.infer<typeof journalEntrySchema>) => {
      return await apiRequest('/api/progress/journal', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
      toast({
        title: 'موفق',
        description: 'روزنوشت شما ثبت شد و 5 امتیاز دریافت کردید',
      });
      journalForm.reset();
    },
    onError: (error) => {
      toast({
        title: 'خطا',
        description: 'خطا در ثبت روزنوشت',
        variant: 'destructive',
      });
    }
  });

  const onMoodSubmit = (data: z.infer<typeof moodEntrySchema>) => {
    moodMutation.mutate(data);
  };

  const onJournalSubmit = (data: z.infer<typeof journalEntrySchema>) => {
    journalMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">در حال بارگذاری...</div>
      </div>
    );
  }

  const { progress, milestones, recentMoods, recentJournals } = progressData || {
    progress: null,
    milestones: [],
    recentMoods: [],
    recentJournals: []
  };

  const levelProgress = progress ? ((progress.totalPoints % 100) / 100) * 100 : 0;
  const nextLevelPoints = progress ? 100 - (progress.totalPoints % 100) : 100;

  const moodEmojis: Record<number, string> = {
    1: '😢', 2: '😔', 3: '😐', 4: '🙂', 5: '😊',
    6: '😄', 7: '😃', 8: '😁', 9: '🤩', 10: '🥳'
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="progress-page">
      {/* Header with Navigation */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/client-dashboard" className="text-xl font-bold text-primary">
                پرتو
              </Link>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
              <Link href="/client-dashboard" className="flex items-center gap-2 text-gray-700 hover:text-primary">
                <Home className="w-4 h-4" />
                خانه
              </Link>
              <Link href="/client-dashboard/profile" className="flex items-center gap-2 text-gray-700 hover:text-primary">
                <User className="w-4 h-4" />
                پروفایل
              </Link>
              <span className="flex items-center gap-2 text-primary font-medium">
                <TrendingUp className="w-4 h-4" />
                پیشرفت
              </span>
            </nav>

            {/* Logout Button */}
            <Button 
              onClick={handleLogout} 
              variant="outline" 
              size="sm"
              className="flex items-center gap-2"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto p-6 space-y-6">
        {/* Page Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">پیشرفت سلامت روان</h1>
          <p className="text-gray-600 dark:text-gray-300">مسیر بهبود خود را دنبال کنید و جوایز دریافت کنید</p>
        </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">سطح فعلی</CardTitle>
            <Award className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">سطح {progress?.level || 1}</div>
            <Progress value={levelProgress} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {nextLevelPoints} امتیاز تا سطح بعدی
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل امتیازات</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress?.totalPoints || 0}</div>
            <p className="text-xs text-muted-foreground">امتیاز کسب شده</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">خلق فعلی</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              <span>{progress?.moodScore || 5}</span>
              <span className="text-2xl">{moodEmojis[Math.round(progress?.moodScore || 5)]}</span>
            </div>
            <p className="text-xs text-muted-foreground">از 10</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="milestones" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="milestones">دستاوردها</TabsTrigger>
          <TabsTrigger value="mood">خلق</TabsTrigger>
          <TabsTrigger value="journal">روزنوشت</TabsTrigger>
          <TabsTrigger value="stats">آمار</TabsTrigger>
        </TabsList>

        <TabsContent value="milestones" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {milestones?.map((milestone: any) => (
              <Card key={milestone.id} className="relative overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{milestone.milestone.icon}</span>
                      <div>
                        <CardTitle className="text-lg">{milestone.milestone.title}</CardTitle>
                        <CardDescription>{milestone.milestone.description}</CardDescription>
                      </div>
                    </div>
                    <Badge variant="secondary">+{milestone.milestone.points} امتیاز</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    تاریخ دریافت: {new Date(milestone.unlockedAt).toLocaleDateString('fa-IR')}
                  </div>
                </CardContent>
                {!milestone.isViewed && (
                  <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full"></div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mood" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                ثبت خلق امروز
              </CardTitle>
              <CardDescription>
                خلق فعلی خود را ثبت کنید تا پیشرفت خود را دنبال کنید
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...moodForm}>
                <form onSubmit={moodForm.handleSubmit(onMoodSubmit)} className="space-y-4">
                  <FormField
                    control={moodForm.control}
                    name="moodScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نمره خلق (1-10)</FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            <div className="flex justify-center text-4xl">
                              {moodEmojis[selectedMood]}
                            </div>
                            <Input
                              type="range"
                              min="1"
                              max="10"
                              value={selectedMood}
                              onChange={(e) => {
                                const value = parseInt(e.target.value);
                                setSelectedMood(value);
                                field.onChange(value);
                              }}
                              className="w-full"
                            />
                            <div className="text-center text-lg font-semibold">
                              {selectedMood} / 10
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={moodForm.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>یادداشت (اختیاری)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="درباره خلق امروز خود بنویسید..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={moodMutation.isPending} data-testid="button-submit-mood">
                    {moodMutation.isPending ? 'در حال ثبت...' : 'ثبت خلق'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Recent Moods */}
          {recentMoods?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>خلق‌های اخیر</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentMoods.map((mood: any) => (
                    <div key={mood.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{moodEmojis[Math.round(mood.moodScore)]}</span>
                        <span className="font-semibold">{mood.moodScore}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(mood.createdAt).toLocaleDateString('fa-IR')}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="journal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                نوشتن روزنوشت جدید
              </CardTitle>
              <CardDescription>
                احساسات و تجربیات خود را بنویسید و 5 امتیاز دریافت کنید
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...journalForm}>
                <form onSubmit={journalForm.handleSubmit(onJournalSubmit)} className="space-y-4">
                  <FormField
                    control={journalForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>عنوان (اختیاری)</FormLabel>
                        <FormControl>
                          <Input placeholder="عنوان روزنوشت..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={journalForm.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>محتوا</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="امروز چه اتفاقی افتاد؟ چه احساسی داشتید؟..."
                            className="min-h-[200px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={journalMutation.isPending} data-testid="button-submit-journal">
                    {journalMutation.isPending ? 'در حال ثبت...' : 'ثبت روزنوشت (+5 امتیاز)'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Recent Journals */}
          {recentJournals?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>روزنوشت‌های اخیر</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentJournals.map((journal: any) => (
                    <div key={journal.id} className="border-b pb-4 last:border-b-0">
                      {journal.title && (
                        <h4 className="font-semibold mb-2">{journal.title}</h4>
                      )}
                      <p className="text-sm text-muted-foreground mb-2">
                        {journal.content.substring(0, 150)}...
                      </p>
                      <div className="text-xs text-muted-foreground">
                        {new Date(journal.createdAt).toLocaleDateString('fa-IR')}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  آمار کلی
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>کل جلسات:</span>
                  <span className="font-semibold">{progress?.totalSessions || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>رشته فعلی:</span>
                  <span className="font-semibold">{progress?.currentStreak || 0} روز</span>
                </div>
                <div className="flex justify-between">
                  <span>بهترین رشته:</span>
                  <span className="font-semibold">{progress?.longestStreak || 0} روز</span>
                </div>
                <div className="flex justify-between">
                  <span>روزنوشت‌ها:</span>
                  <span className="font-semibold">{progress?.journalEntries || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>اهداف تکمیل شده:</span>
                  <span className="font-semibold">{progress?.goalsCompleted || 0}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  دستاوردها
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-purple-600">
                    {milestones?.length || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">دستاورد کسب شده</p>
                  <div className="text-sm">
                    امتیاز کل: {milestones?.reduce((total: number, m: any) => total + m.milestone.points, 0) || 0}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}