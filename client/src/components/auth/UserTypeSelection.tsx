import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, UserCheck, ArrowRight, ArrowLeft } from "lucide-react";

interface UserTypeSelectionProps {
  onSelectType: (userType: 'client' | 'consultant') => void;
  onBack?: () => void;
}

export default function UserTypeSelection({ onSelectType, onBack }: UserTypeSelectionProps) {
  const [selectedType, setSelectedType] = useState<'client' | 'consultant' | null>(null);

  const handleContinue = () => {
    if (selectedType) {
      onSelectType(selectedType);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-dark to-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="absolute right-2 top-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <CardTitle className="text-2xl font-bold text-gray-900">
            انتخاب نوع کاربری
          </CardTitle>
          <p className="text-gray-600 mt-2">
            لطفاً نوع کاربری خود را انتخاب کنید
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Client Option */}
          <Card 
            className={`cursor-pointer transition-all border-2 ${
              selectedType === 'client' 
                ? 'border-primary bg-primary/5' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedType('client')}
            data-testid="option-client"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">مراجعه کننده</h3>
                    <p className="text-sm text-gray-600">دریافت مشاوره روانشناسی</p>
                  </div>
                </div>
                {selectedType === 'client' && (
                  <Badge className="bg-primary text-white">انتخاب شده</Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Consultant Option */}
          <Card 
            className={`cursor-pointer transition-all border-2 ${
              selectedType === 'consultant' 
                ? 'border-primary bg-primary/5' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedType('consultant')}
            data-testid="option-consultant"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">مشاور</h3>
                    <p className="text-sm text-gray-600">ارائه خدمات مشاوره روانشناسی</p>
                  </div>
                </div>
                {selectedType === 'consultant' && (
                  <Badge className="bg-primary text-white">انتخاب شده</Badge>
                )}
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={handleContinue}
            disabled={!selectedType}
            className="w-full"
            data-testid="button-continue"
          >
            ادامه
            <ArrowRight className="w-4 h-4 mr-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}