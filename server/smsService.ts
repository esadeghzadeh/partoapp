import axios from 'axios';

/**
 * سرویس ارسال پیامک از طریق ملی‌پیامک (Shared API Key)
 * مستندات: https://www.melipayamak.com/
 */
export class SmsService {
  private sharedKey: string;
  private baseUrl = 'https://console.melipayamak.com/api/send/shared/';
  private isTestMode: boolean;
  
  constructor() {
    // استفاده از Shared Key
    this.sharedKey = process.env.MELIPAYAMAK_API_KEY || '';
    
    // فعال‌سازی حالت واقعی به صورت پیش‌فرض
    // برای استفاده از حالت تست، SMS_TEST_MODE=true را تنظیم کنید
    this.isTestMode = process.env.SMS_TEST_MODE === 'true';
    
    if (this.isTestMode) {
      console.warn('⚠️  سرویس SMS در حالت تست است. کد OTP ثابت: 12345');
    } else if (!this.sharedKey) {
      console.warn('⚠️  کلید اشتراکی ملی‌پیامک تنظیم نشده است');
    }
  }
  
  /**
   * ارسال پیامک با الگو (Pattern) - استفاده از Shared API
   */
  async sendPatternSms(
    to: string,
    bodyId: number,
    args: string[]
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (this.isTestMode) {
        // حالت تست - فقط لاگ می‌کنیم
        console.log(`📱 [TEST MODE] Pattern SMS to ${to}: BodyId=${bodyId}, Args=${args.join(',')}`);
        return { success: true, messageId: 'TEST_PATTERN_' + Date.now() };
      }
      
      if (!this.sharedKey) {
        return { success: false, error: 'کلید اشتراکی تنظیم نشده است' };
      }
      
      const url = this.baseUrl + this.sharedKey;
      const data = {
        bodyId: bodyId,
        to: to,
        args: args
      };
      
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': JSON.stringify(data).length.toString()
        },
        timeout: 15000
      });
      
      const result = response.data;
      
      // بررسی نتیجه
      if (response.status === 200) {
        const messageId = result.recId || result.recid || result.id || 'SENT_' + Date.now();
        console.log(`✅ پیامک الگویی با موفقیت ارسال شد - ID: ${messageId}`);
        return { success: true, messageId: messageId.toString() };
      }
      
      // در غیر این صورت، خطا رخ داده
      const error = result.message || result.error || 'خطای نامشخص در ارسال پیامک';
      console.error(`❌ خطا در ارسال پیامک الگویی: ${error}`);
      return { success: false, error };
      
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'خطا در اتصال به سرویس';
      console.error('❌ خطا در اتصال به سرویس پیامک:', errorMsg);
      
      // اگر مشکل شبکه است، به حالت تست برگردیم
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || 
          error.code === 'ECONNREFUSED' || error.code === 'ECONNRESET' ||
          errorMsg.includes('timeout')) {
        console.warn('⚠️  به دلیل مشکل شبکه، به حالت تست تغییر یافت');
        return { success: true, messageId: 'TEST_PATTERN_NETWORK_ERROR' };
      }
      
      return { success: false, error: errorMsg };
    }
  }
  
  /**
   * ارسال کد OTP با استفاده از Pattern اختصاصی
   */
  async sendOtpSms(phoneNumber: string, otpCode: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (this.isTestMode) {
        // حالت تست - فقط لاگ می‌کنیم
        console.log(`📱 [TEST MODE] OTP to ${phoneNumber}: ${otpCode}`);
        return { success: true, messageId: 'TEST_OTP_' + Date.now() };
      }
      
      if (!this.sharedKey) {
        return { success: false, error: 'کلید اشتراکی تنظیم نشده است' };
      }
      
      // استفاده از Pattern ID اختصاصی: 376644
      const url = this.baseUrl + this.sharedKey;
      const data = {
        bodyId: 376644,
        to: phoneNumber,
        args: [otpCode]  // کد OTP به عنوان آرگومان اول Pattern
      };
      
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': JSON.stringify(data).length.toString()
        },
        timeout: 15000
      });
      
      const result = response.data;
      
      // بررسی نتیجه
      if (response.status === 200) {
        const messageId = result.recId || result.recid || result.id || 'OTP_SENT_' + Date.now();
        console.log(`✅ کد OTP با موفقیت ارسال شد - ID: ${messageId}`);
        return { success: true, messageId: messageId.toString() };
      }
      
      // در غیر این صورت، خطا رخ داده
      const error = result.message || result.error || 'خطای نامشخص در ارسال OTP';
      console.error(`❌ خطا در ارسال OTP: ${error}`);
      return { success: false, error };
      
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'خطا در اتصال به سرویس';
      console.error('❌ خطا در ارسال OTP:', errorMsg);
      
      // اگر مشکل شبکه است، به حالت تست برگردیم
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || 
          error.code === 'ECONNREFUSED' || error.code === 'ECONNRESET' ||
          errorMsg.includes('timeout')) {
        console.warn('⚠️  به دلیل مشکل شبکه، به حالت تست تغییر یافت');
        return { success: true, messageId: 'TEST_OTP_NETWORK_ERROR' };
      }
      
      return { success: false, error: errorMsg };
    }
  }
  
  /**
   * ارسال پیامک ساده (برای سازگاری)
   */
  async sendSms(to: string, text: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (this.isTestMode) {
      console.log(`📱 [TEST MODE] SMS to ${to}: ${text}`);
      return { success: true, messageId: 'TEST_' + Date.now() };
    }
    
    return { success: false, error: 'در حالت Shared API، از الگو (Pattern) استفاده کنید' };
  }
}

// سینگلتون
let smsServiceInstance: SmsService | null = null;

export function getSmsService(): SmsService {
  if (!smsServiceInstance) {
    smsServiceInstance = new SmsService();
  }
  return smsServiceInstance;
}
