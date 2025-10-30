import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Search, 
  Pill, 
  ShoppingCart, 
  Plus, 
  Minus,
  Truck,
  CreditCard,
  MapPin,
  Phone
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Pharmacy() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");

  const { data: medicines = [], isLoading } = useQuery({
    queryKey: ['/api/medicines', { 
      search: searchQuery,
      category: selectedCategory
    }],
    enabled: true
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['/api/orders'],
    enabled: !!user
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData) => {
      return await apiRequest('POST', '/api/orders', orderData);
    },
    onSuccess: () => {
      setCart({});
      setIsCheckoutOpen(false);
      queryClient.invalidateQueries(['/api/orders']);
      toast({
        title: "موفق",
        description: "سفارش شما با موفقیت ثبت شد",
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
        description: "ثبت سفارش با مشکل مواجه شد",
        variant: "destructive",
      });
    },
  });

  const categories = [
    { value: 'pain_relief', label: 'مسکن و ضد درد' },
    { value: 'antibiotics', label: 'آنتی‌بیوتیک' },
    { value: 'vitamins', label: 'ویتامین و مکمل' },
    { value: 'cold_flu', label: 'سرماخوردگی و آنفلوآنزا' },
    { value: 'digestive', label: 'گوارشی' },
    { value: 'cardiovascular', label: 'قلبی و عروقی' },
    { value: 'diabetes', label: 'دیابت' },
    { value: 'skincare', label: 'مراقبت از پوست' }
  ];

  const addToCart = (medicineId: string) => {
    setCart(prev => ({
      ...prev,
      [medicineId]: (prev[medicineId] || 0) + 1
    }));
  };

  const removeFromCart = (medicineId: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[medicineId] > 1) {
        newCart[medicineId]--;
      } else {
        delete newCart[medicineId];
      }
      return newCart;
    });
  };

  const getCartItems = () => {
    return Object.entries(cart).map(([medicineId, quantity]) => {
      const medicine = medicines.find(m => m.id === medicineId);
      return medicine ? { medicine, quantity } : null;
    }).filter(Boolean);
  };

  const getTotalAmount = () => {
    return getCartItems().reduce((total, item) => {
      return total + (Number(item.medicine.price) * item.quantity);
    }, 0);
  };

  const handleCheckout = () => {
    if (!deliveryAddress || !deliveryPhone) {
      toast({
        title: "خطا",
        description: "لطفاً آدرس و شماره تلفن تحویل را وارد کنید",
        variant: "destructive",
      });
      return;
    }

    const cartItems = getCartItems();
    if (cartItems.length === 0) {
      toast({
        title: "خطا",
        description: "سبد خرید شما خالی است",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      totalAmount: getTotalAmount(),
      deliveryAddress,
      deliveryPhone,
      paymentMethod: 'online',
      items: cartItems.map(item => ({
        medicineId: item.medicine.id,
        quantity: item.quantity,
        price: Number(item.medicine.price)
      }))
    };

    createOrderMutation.mutate(orderData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">داروخانه آنلاین</h1>
          <p className="text-gray-600">سفارش آسان دارو با تحویل سریع در منزل</p>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative md:col-span-2">
                    <Search className="absolute left-3 rtl:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="جستجوی دارو..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 rtl:pr-10"
                      data-testid="input-search-medicine"
                    />
                  </div>
                  
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="دسته‌بندی" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">همه دسته‌ها</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Medicines Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-300 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-6 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded mb-2"></div>
                      <div className="h-8 bg-gray-300 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : medicines.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {medicines.map((medicine) => (
                  <Card key={medicine.id} className="hover:shadow-lg transition-shadow">
                    <div className="aspect-square bg-gray-100 rounded-t-lg flex items-center justify-center">
                      <Pill className="w-16 h-16 text-gray-400" />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900" data-testid={`medicine-name-${medicine.id}`}>
                          {medicine.name}
                        </h3>
                        {medicine.requiresPrescription && (
                          <Badge variant="outline" className="text-xs">
                            نسخه‌ای
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{medicine.genericName}</p>
                      <p className="text-sm text-gray-500 mb-4">{medicine.dosage} - {medicine.form}</p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary" data-testid={`medicine-price-${medicine.id}`}>
                          {Number(medicine.price).toLocaleString()} تومان
                        </span>
                        
                        {cart[medicine.id] ? (
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeFromCart(medicine.id)}
                              data-testid={`button-decrease-${medicine.id}`}
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="font-medium" data-testid={`quantity-${medicine.id}`}>
                              {cart[medicine.id]}
                            </span>
                            <Button
                              size="sm"
                              onClick={() => addToCart(medicine.id)}
                              data-testid={`button-increase-${medicine.id}`}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => addToCart(medicine.id)}
                            disabled={medicine.inStock === 0}
                            data-testid={`button-add-to-cart-${medicine.id}`}
                          >
                            <ShoppingCart className="w-4 h-4 ml-2" />
                            افزودن
                          </Button>
                        )}
                      </div>
                      
                      {medicine.inStock === 0 && (
                        <Badge variant="destructive" className="w-full mt-2">
                          ناموجود
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">داروی مورد نظر یافت نشد</h3>
                  <p className="text-gray-600">
                    با معیارهای جستجوی شما داروی پیدا نشد. لطفاً فیلترهای خود را تغییر دهید.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Shopping Cart Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  سبد خرید ({Object.keys(cart).length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(cart).length > 0 ? (
                  <div className="space-y-4">
                    {getCartItems().map(item => (
                      <div key={item.medicine.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{item.medicine.name}</h4>
                          <p className="text-xs text-gray-600">
                            {Number(item.medicine.price).toLocaleString()} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold text-primary">
                          {(Number(item.medicine.price) * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                    
                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between font-bold text-lg">
                        <span>مجموع:</span>
                        <span className="text-primary" data-testid="cart-total">
                          {getTotalAmount().toLocaleString()} تومان
                        </span>
                      </div>
                    </div>
                    
                    <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full" data-testid="button-checkout">
                          <CreditCard className="w-4 h-4 ml-2" />
                          تسویه حساب
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>تکمیل سفارش</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">
                              <MapPin className="w-4 h-4 inline ml-1" />
                              آدرس تحویل
                            </label>
                            <Textarea
                              placeholder="آدرس کامل خود را وارد کنید..."
                              value={deliveryAddress}
                              onChange={(e) => setDeliveryAddress(e.target.value)}
                              data-testid="textarea-delivery-address"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium mb-2">
                              <Phone className="w-4 h-4 inline ml-1" />
                              شماره تلفن
                            </label>
                            <Input
                              placeholder="09123456789"
                              value={deliveryPhone}
                              onChange={(e) => setDeliveryPhone(e.target.value)}
                              data-testid="input-delivery-phone"
                            />
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span>مجموع سفارش:</span>
                              <span>{getTotalAmount().toLocaleString()} تومان</span>
                            </div>
                            <div className="flex items-center justify-between mb-2">
                              <span>هزینه ارسال:</span>
                              <span className="text-secondary">رایگان</span>
                            </div>
                            <div className="flex items-center justify-between font-bold text-lg">
                              <span>مبلغ نهایی:</span>
                              <span className="text-primary">{getTotalAmount().toLocaleString()} تومان</span>
                            </div>
                          </div>
                          
                          <Button
                            className="w-full"
                            onClick={handleCheckout}
                            disabled={createOrderMutation.isPending}
                            data-testid="button-confirm-order"
                          >
                            <Truck className="w-4 h-4 ml-2" />
                            تایید و پرداخت
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">سبد خرید شما خالی است</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Orders */}
            {orders.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    سفارش‌های اخیر
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {orders.slice(0, 3).map(order => (
                      <div key={order.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">سفارش #{order.id.slice(-6)}</span>
                          <Badge variant={
                            order.status === 'delivered' ? 'default' :
                            order.status === 'shipped' ? 'secondary' :
                            'outline'
                          }>
                            {order.status === 'delivered' ? 'تحویل شده' :
                             order.status === 'shipped' ? 'ارسال شده' :
                             order.status === 'processing' ? 'آماده‌سازی' :
                             'در انتظار'}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">
                          {Number(order.totalAmount).toLocaleString()} تومان
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
