import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  GraduationCap, 
  Briefcase, 
  FileText, 
  Download,
  CheckCircle,
  XCircle,
  Phone,
  Mail,
  MapPin,
  Calendar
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

interface ConsultantDetailsModalProps {
  application: ConsultantApplication;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string, notes: string) => void;
  onReject: (id: string, notes: string) => void;
}

export function ConsultantDetailsModal({
  application,
  isOpen,
  onClose,
  onApprove,
  onReject
}: ConsultantDetailsModalProps) {
  const { toast } = useToast();
  const [reviewNotes, setReviewNotes] = useState("");
  const [activeTab, setActiveTab] = useState("personal");

  const handleDownload = async (url: string, filename: string) => {
    try {
      // Check if the URL is a mock/placeholder URL
      if (!url || url.includes('mock-') || url.includes('example.com')) {
        toast({
          title: "اطلاعیه",
          description: "این مدرک فقط نمونه است و فایل واقعی موجود نیست",
          variant: "destructive",
        });
        return;
      }

      // Convert Google Cloud Storage URLs to our object storage endpoints
      let downloadUrl = url;
      if (url.includes('storage.googleapis.com')) {
        // Extract the object path from the Google Cloud Storage URL
        // Format: https://storage.googleapis.com/bucket-name/path/to/file
        const urlObj = new URL(url);
        const pathParts = urlObj.pathname.split('/').filter(part => part.length > 0);
        
        if (pathParts.length >= 2) {
          // Skip bucket name, get the object path
          const objectPath = pathParts.slice(1).join('/');
          downloadUrl = `/objects/${objectPath}`;
        } else {
          throw new Error('Invalid Google Cloud Storage URL format');
        }
      }

      // Use fetch with authentication headers for our protected endpoints
      const authToken = localStorage.getItem('authToken');
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['X-Auth-Token'] = authToken;
      }

      const response = await fetch(downloadUrl, { headers });
      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Clean up the blob URL
        window.URL.revokeObjectURL(blobUrl);
      } else {
        throw new Error(`Failed to download file: ${response.status}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "خطا",
        description: "خطا در دانلود فایل - ممکن است فایل موجود نباشد",
        variant: "destructive",
      });
    }
  };

  const handleApprove = () => {
    if (!reviewNotes.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً یادداشت بررسی را وارد کنید",
        variant: "destructive",
      });
      return;
    }
    onApprove(application.id, reviewNotes);
    onClose();
  };

  const handleReject = () => {
    if (!reviewNotes.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً دلیل رد درخواست را وارد کنید",
        variant: "destructive",
      });
      return;
    }
    onReject(application.id, reviewNotes);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            جزئیات درخواست مشاور - {application.firstName} {application.lastName}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button 
            variant={activeTab === "personal" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("personal")}
          >
            <User className="w-4 h-4 ml-1" />
            اطلاعات فردی
          </Button>
          <Button 
            variant={activeTab === "education" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("education")}
          >
            <GraduationCap className="w-4 h-4 ml-1" />
            تحصیلات
          </Button>
          <Button 
            variant={activeTab === "experience" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("experience")}
          >
            <Briefcase className="w-4 h-4 ml-1" />
            سوابق کاری
          </Button>
          <Button 
            variant={activeTab === "documents" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("documents")}
          >
            <FileText className="w-4 h-4 ml-1" />
            مدارک
          </Button>
        </div>

        <div className="space-y-4">
          {activeTab === "personal" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  اطلاعات شخصی
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {application.profileImageUrl && (
                  <div className="flex justify-center mb-4">
                    <div className="text-center">
                      <Label className="block mb-2">عکس پروفایل</Label>
                      <img
                        src={application.profileImageUrl}
                        alt={`${application.firstName} ${application.lastName}`}
                        className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 mx-auto"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>نام و نام خانوادگی</Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.firstName} {application.lastName}
                    </p>
                  </div>
                  <div>
                    <Label>کد ملی</Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.nationalId}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      شماره موبایل
                    </Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.phoneNumber}
                    </p>
                  </div>
                  <div>
                    <Label className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      ایمیل
                    </Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      تاریخ تولد
                    </Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.birthDate}
                    </p>
                  </div>
                  <div>
                    <Label>وضعیت درخواست</Label>
                    <Badge 
                      variant={
                        application.status === 'approved' ? 'default' : 
                        application.status === 'rejected' ? 'destructive' : 
                        'secondary'
                      }
                    >
                      {application.status === 'pending' ? 'در انتظار بررسی' :
                       application.status === 'approved' ? 'تایید شده' : 'رد شده'}
                    </Badge>
                  </div>
                </div>

                {application.homeAddress && (
                  <div>
                    <Label className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      آدرس
                    </Label>
                    <p className="text-sm bg-gray-50 p-3 rounded">
                      {application.homeAddress}
                    </p>
                  </div>
                )}

                {application.biography && (
                  <div>
                    <Label>بیوگرافی</Label>
                    <p className="text-sm bg-gray-50 p-3 rounded">
                      {application.biography}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "education" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  اطلاعات تحصیلی
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>رشته تحصیلی</Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.field}
                    </p>
                  </div>
                  <div>
                    <Label>آخرین مدرک</Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.lastDegree}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>دانشگاه</Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.university}
                    </p>
                  </div>
                  <div>
                    <Label>سال فارغ‌التحصیلی</Label>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {application.graduationYear}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "experience" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  سوابق کاری و تخصص‌ها
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>سابقه کار</Label>
                  <p className="text-sm bg-gray-50 p-2 rounded">
                    {application.workExperienceYears} سال
                  </p>
                </div>

                {application.workDescription && (
                  <div>
                    <Label>شرح سوابق کاری</Label>
                    <p className="text-sm bg-gray-50 p-3 rounded">
                      {application.workDescription}
                    </p>
                  </div>
                )}

                <div>
                  <Label>تخصص‌ها</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {application.specialties.map((specialty, index) => (
                      <Badge key={index} variant="outline">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "documents" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  مدارک و گواهینامه‌ها
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">مدارک شناسایی</h4>
                  {application.nationalIdCardUrl ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(application.nationalIdCardUrl!, `national-id-${application.firstName}-${application.lastName}`)}
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      دانلود کارت ملی
                    </Button>
                  ) : (
                    <p className="text-sm text-gray-500">کارت ملی بارگذاری نشده</p>
                  )}
                  
                  {application.birthCertificateUrl ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(application.birthCertificateUrl!, `birth-certificate-${application.firstName}-${application.lastName}`)}
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      دانلود شناسنامه
                    </Button>
                  ) : (
                    <p className="text-sm text-gray-500">شناسنامه بارگذاری نشده</p>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">مدارک شناسایی</h4>
                  {(application as any).identityDocuments && (application as any).identityDocuments.length > 0 ? (
                    (application as any).identityDocuments.map((doc: string, index: number) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(doc, `identity-document-${index + 1}-${application.firstName}-${application.lastName}`)}
                        className="flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        {doc}
                      </Button>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">مدرک شناسایی بارگذاری نشده</p>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">مدارک تحصیلی</h4>
                  {(application as any).educationDocuments && (application as any).educationDocuments.length > 0 ? (
                    (application as any).educationDocuments.map((doc: string, index: number) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(doc, `education-document-${index + 1}-${application.firstName}-${application.lastName}`)}
                        className="flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        {doc}
                      </Button>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">مدرک تحصیلی بارگذاری نشده</p>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">گواهینامه‌ها و مدارک اضافی</h4>
                  {(application as any).certificates && (application as any).certificates.length > 0 ? (
                    (application as any).certificates.map((cert: string, index: number) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(cert, `certificate-${index + 1}-${application.firstName}-${application.lastName}`)}
                        className="flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        {cert}
                      </Button>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">گواهینامه اضافی بارگذاری نشده</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {application.status === 'pending' && (
            <Card>
              <CardHeader>
                <CardTitle>بررسی درخواست</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="reviewNotes">یادداشت بررسی</Label>
                  <Textarea
                    id="reviewNotes"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="یادداشت خود را در مورد این درخواست وارد کنید..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {application.reviewNotes && (
            <Card>
              <CardHeader>
                <CardTitle>یادداشت بررسی قبلی</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm bg-gray-50 p-3 rounded">
                  {application.reviewNotes}
                </p>
                {application.reviewDate && (
                  <p className="text-xs text-gray-500 mt-2">
                    تاریخ بررسی: {new Date(application.reviewDate).toLocaleDateString('fa-IR')}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="flex justify-between">
          <Button variant="outline" onClick={onClose}>
            بستن
          </Button>
          {application.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={handleReject}
                className="flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                رد درخواست
              </Button>
              <Button
                onClick={handleApprove}
                className="flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                تایید درخواست
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}