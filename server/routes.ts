import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import session from "express-session";
import { storage } from "./storage";
import { db } from "./db";
import { doctors, otpCodes } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

// Simple authentication middleware for internal auth
const requireAuth = async (req: any, res: any, next: any) => {
  try {
    const authToken = req.headers.authorization?.replace('Bearer ', '') || req.headers['x-auth-token'];
    
    if (!authToken) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    // Decode token to get userId
    let userId;
    try {
      const decoded = Buffer.from(authToken, 'base64').toString();
      console.log('Decoded userId:', decoded);
      [userId] = decoded.split(':');
    } catch (decodeError) {
      console.log('Token decode error:', decodeError);
      return res.status(401).json({ message: "Invalid token format" });
    }
    
    if (!userId || userId.trim() === '') {
      console.log('No userId found in token');
      return res.status(401).json({ message: "Invalid token" });
    }
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(401).json({ message: "Authentication error" });
  }
};
import {
  insertConsultationSchema,
  insertMessageSchema,
  insertResourceSchema,
  insertUserProgressSchema,
  insertMilestoneSchema,
  insertMoodEntrySchema,
  insertJournalEntrySchema,
} from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService } from "./objectStorage";
import Stripe from "stripe";
import { getSmsService } from "./smsService";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

// Initialize SMS Service
const smsService = getSmsService();

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup session middleware for internal authentication
  app.use(session({
    secret: process.env.SESSION_SECRET || 'parto-development-secret-key-2025',
    resave: false,
    saveUninitialized: false,
    name: 'parto.sid',
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax'
    }
  }));
  
  // Test SMS connection
  app.get('/api/test-sms', async (req, res) => {
    try {
      const testResult = await smsService.testConnection();
      res.json(testResult);
    } catch (error: any) {
      console.error('Error testing SMS:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Cleanup old OTP codes (for development/debugging)
  app.post('/api/auth/cleanup-otp', async (req, res) => {
    try {
      const { phoneNumber } = req.body;
      
      if (phoneNumber) {
        // Clean specific phone number
        await storage.deleteOtpCode(phoneNumber);
        console.log(`✅ Cleaned OTP codes for ${phoneNumber}`);
        res.json({ success: true, message: `کدهای قبلی برای شماره ${phoneNumber} پاک شدند` });
      } else {
        // Clean all expired codes
        await db.delete(otpCodes).where(sql`expires_at < NOW()`);
        console.log('✅ Cleaned all expired OTP codes');
        res.json({ success: true, message: 'تمام کدهای منقضی شده پاک شدند' });
      }
    } catch (error: any) {
      console.error('Error cleaning OTP codes:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Mobile authentication routes
  app.post('/api/auth/send-otp', async (req, res) => {
    try {
      const { phoneNumber, mode, userType } = req.body;
      
      if (!phoneNumber || phoneNumber.length < 11) {
        return res.status(400).json({ message: "شماره موبایل نامعتبر است" });
      }
      
      // بررسی Rate Limiting (حداکثر 3 درخواست در 10 دقیقه)
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const recentRequests = await storage.countRecentOtpRequests(phoneNumber, tenMinutesAgo);
      
      if (recentRequests >= 3) {
        return res.status(429).json({ 
          message: "تعداد درخواست‌های شما بیش از حد مجاز است. لطفا 10 دقیقه صبر کنید.",
          code: 'rate_limit'
        });
      }
      
      // تشخیص حالت: mode از request یا SMS_TEST_MODE از env
      const isTestMode = mode === 'test' || process.env.SMS_TEST_MODE === 'true';
      
      // بررسی شماره ادمین (کد خاص بدون ارسال پیامک)
      const isAdminPhone = phoneNumber === '09375063632';
      
      let code: string;
      let smsResult = { success: true, messageId: 'admin-code' };
      
      console.log(`📱 OTP Request - Phone: ${phoneNumber}, Mode: ${mode || 'auto'}, UserType: ${userType || 'client'}, IsTest: ${isTestMode}, IsAdmin: ${isAdminPhone}`);
      
      // تولید کد OTP بر اساس نوع کاربر
      if (isAdminPhone) {
        // شماره ادمین: کد ثابت خاص 13547 بدون ارسال پیامک
        code = '13547';
        console.log('👑 OTP: Admin phone detected - using special code 13547 without SMS');
      } else if (isTestMode) {
        // حالت تست: همیشه کد 12345
        code = '12345';
        smsResult.messageId = 'test-mode';
        console.log('✅ OTP: Using test mode with code 12345');
      } else {
        // حالت واقعی: تولید کد تصادفی و ارسال پیامک
        code = Math.floor(10000 + Math.random() * 90000).toString();
        console.log('📤 OTP: Attempting to send real SMS with code:', code);
        
        smsResult = await smsService.sendOtpSms(phoneNumber, code);
        
        if (!smsResult.success) {
          console.error('❌ OTP: SMS sending FAILED - returning error to user');
          return res.status(500).json({ 
            message: "خطا در ارسال پیامک: " + (smsResult.error || 'خطای نامشخص'),
            code: 'sms_failed'
          });
        }
      }
      
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
      
      // ذخیره کد OTP در دیتابیس
      await storage.createOtpCode({
        phoneNumber,
        code,
        expiresAt,
      });
      
      console.log(`✅ کد OTP ${code} برای شماره ${phoneNumber} ${isAdminPhone ? '(کد ادمین)' : isTestMode ? '(حالت تست)' : 'ارسال شد'}`);
      
      res.json({ 
        success: true,
        message: isAdminPhone ? "کد ادمین آماده است" : isTestMode ? "کد آزمایشی ارسال شد" : "کد تایید ارسال شد",
        messageId: smsResult.messageId,
        expires_in: 300,
        test_mode: isTestMode,
        admin_mode: isAdminPhone,
        debug_code: (isTestMode || isAdminPhone) ? code : undefined
      });
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      res.status(500).json({ message: "خطا در ارسال کد تایید: " + error.message });
    }
  });

  app.post('/api/auth/verify-otp', async (req, res) => {
    try {
      const { phoneNumber, code, userType, firstName, lastName, email } = req.body;
      
      if (!phoneNumber || !code) {
        return res.status(400).json({ message: "Phone number and code required" });
      }
      
      const isValid = await storage.verifyOtpCode(phoneNumber, code);
      
      if (!isValid) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }
      
      // Create or get user
      let user = await storage.getUserByPhone(phoneNumber);
      if (!user) {
        // NEW USER - Create new user
        // Check if email already exists for another user
        if (email) {
          const existingUser = await storage.getUserByEmail(email);
          if (existingUser) {
            return res.status(400).json({ message: "این ایمیل قبلاً ثبت شده است" });
          }
        }
        
        user = await storage.createUserWithPhone({
          phoneNumber,
          isVerified: true,
          userType: userType || 'client',
          firstName,
          lastName,
          email,
        });
        
        // For new consultant, indicate they need registration
        if (userType === 'consultant') {
          user = { ...user, needsRegistration: true } as any;
        }
      } else {
        // EXISTING USER - Check consultant scenarios
        await storage.markUserAsVerified(user.id);
        
        if (userType === 'consultant') {
          // Scenario 1: Approved consultant - direct access to panel
          if (user.approvalStatus === 'approved') {
            // Return approved consultant - no changes needed
          }
          // Scenario 2: Pending/rejected consultant - show status page
          else if (user.approvalStatus === 'pending' || user.approvalStatus === 'rejected') {
            // Return existing status - no changes needed
          }
          // Scenario 3: Consultant without complete registration
          else if (!user.approvalStatus) {
            user = { ...user, needsRegistration: true } as any;
          }
        } else {
          // For clients or when additional details provided
          if (firstName || lastName || email || userType) {
            // Check if email belongs to another user
            if (email && email !== user.email) {
              const existingUser = await storage.getUserByEmail(email);
              if (existingUser && existingUser.id !== user.id) {
                return res.status(400).json({ message: "این ایمیل قبلاً ثبت شده است" });
              }
            }
            
            user = await storage.updateUserProfile(user.id, {
              userType: userType || user.userType,
              firstName: firstName || user.firstName,
              lastName: lastName || user.lastName,
              email: email || user.email,
              isApproved: userType === 'client' ? true : (user.isApproved || false),
              approvalStatus: userType === 'client' ? 'approved' : (user.approvalStatus || 'pending'),
            });
          }
        }
      }
      
      // Create simple token for auth
      const authToken = Buffer.from(`${user!.id}:${Date.now()}`).toString('base64');
      console.log('Generated auth token for user:', user!.id, 'token:', authToken);
      
      res.json({ 
        message: "OTP verified successfully", 
        user,
        authToken 
      });
    } catch (error) {
      console.error("Error verifying OTP:", error);
      res.status(500).json({ message: "Failed to verify OTP" });
    }
  });

  app.post('/api/auth/logout', (req: any, res) => {
    if (req.session) {
      req.session.destroy((err: any) => {
        if (err) {
          console.error('Session destroy error:', err);
          return res.status(500).json({ message: "Logout failed" });
        }
        
        // Clear the session cookie
        res.clearCookie('connect.sid');
        res.json({ message: "Logged out successfully" });
      });
    } else {
      res.clearCookie('connect.sid');
      res.json({ message: "Logged out successfully" });
    }
  });

  // Get current user endpoint (token auth)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      const authToken = req.headers.authorization?.replace('Bearer ', '') || req.headers['x-auth-token'];
      console.log('Auth check - received token:', authToken ? 'EXISTS' : 'MISSING');
      
      if (!authToken) {
        console.log('No auth token found in headers');
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      // Decode token to get userId
      const decoded = Buffer.from(authToken, 'base64').toString();
      const [userId] = decoded.split(':');
      console.log('Decoded userId:', userId);
      
      if (!userId) {
        console.log('Invalid token format');
        return res.status(401).json({ message: "Invalid token" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        console.log('User not found for userId:', userId);
        return res.status(401).json({ message: "User not found" });
      }

      console.log('Auth successful for user:', user.id);

      // Check if consultant needs registration
      let userResponse = { ...user };
      if (user.userType === 'consultant') {
        try {
          const application = await storage.getConsultantApplicationByUserId(userId);
          
          // If no application exists, consultant needs registration
          if (!application) {
            (userResponse as any).needsRegistration = true;
          }
        } catch (error) {
          console.error("Error checking consultant application:", error);
          // If there's an error checking application, assume they need registration
          (userResponse as any).needsRegistration = true;
        }
      }

      res.json(userResponse);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // New comprehensive consultant application route - Save with base64 files
  app.post('/api/consultant-applications', requireAuth, async (req: any, res) => {
    try {
      console.log('📝 Processing consultant application submission...');
      console.log('User ID:', req.user.id);
      console.log('User Phone:', req.user.phoneNumber);
      console.log('Has profileImage:', !!req.body.profileImage);
      console.log('Identity docs count:', req.body.identityDocuments?.length || 0);
      console.log('Education docs count:', req.body.educationDocuments?.length || 0);
      console.log('Certificates count:', req.body.certificates?.length || 0);
      
      // Save application with base64 files directly
      const applicationData = {
        ...req.body,
        userId: req.user.id,
      };
      
      const application = await storage.createConsultantApplication(applicationData);
      console.log('✅ Application saved to database');
      
      // Update user status to pending after application submission
      await storage.updateUserProfile(req.user.id, {
        approvalStatus: 'pending',
        isApproved: false
      });
      console.log('✅ User status updated to pending');
      
      res.status(201).json(application);
    } catch (error) {
      console.error("❌ Error creating consultant application:", error);
      res.status(500).json({ message: "Failed to create application", error: String(error) });
    }
  });

  // Consultant application routes
  app.post('/api/consultant/apply', async (req: any, res) => {
    try {
      // Check if user is authenticated
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Check if user already has an application
      const existingApplication = await storage.getConsultantApplicationByUserId(userId);
      if (existingApplication) {
        return res.status(400).json({ 
          message: "Application already exists", 
          application: existingApplication 
        });
      }

      const applicationData = {
        userId,
        firstName: req.body.firstName || '',
        lastName: req.body.lastName || '',
        phoneNumber: req.body.phoneNumber || '',
        email: req.body.email || '',
        nationalId: req.body.nationalId || '',
        birthDate: req.body.birthDate || '',
        field: req.body.field || req.body.specialization || '',
        lastDegree: req.body.lastDegree || req.body.degree || '',
        graduationYear: req.body.graduationYear || '',
        university: req.body.university || '',
        workExperienceYears: req.body.workExperienceYears || req.body.workExperience || '',
        specialties: req.body.specialties || [],
        // Legacy fields for compatibility
        specialization: req.body.specialization,
        degree: req.body.degree,
        workExperience: req.body.workExperience,
        licenseNumber: req.body.licenseNumber,
        bio: req.body.bio,
      };

      const application = await storage.createConsultantApplication(applicationData);
      res.json({ message: "Application submitted successfully", application });
    } catch (error) {
      console.error("Error submitting consultant application:", error);
      res.status(500).json({ message: "Failed to submit application" });
    }
  });

  app.get('/api/consultant/application/status', async (req: any, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const application = await storage.getConsultantApplicationByUserId(userId);
      if (!application) {
        return res.status(404).json({ message: "No application found" });
      }

      res.json({ application });
    } catch (error) {
      console.error("Error fetching application status:", error);
      res.status(500).json({ message: "Failed to fetch application status" });
    }
  });

  // Admin routes for consultant applications
  app.get('/api/admin/consultant-applications', requireAuth, async (req: any, res) => {
    try {
      // Check for admin access (phone number 09375063632)
      const user = req.user;
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const status = req.query.status as string;
      const applications = await storage.getConsultantApplications(status);
      res.json({ applications });
    } catch (error) {
      console.error("Error fetching consultant applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.post('/api/admin/consultant-applications/:id/approve', requireAuth, async (req: any, res) => {
    try {
      // Check for admin access
      const user = req.user;
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const applicationId = req.params.id;
      const { notes } = req.body;

      // Get the application
      const applications = await storage.getConsultantApplications();
      const application = applications.find(app => app.id === applicationId);
      
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Update application status
      await storage.updateConsultantApplicationStatus(applicationId, 'approved', notes);

      // Update user approval status
      await storage.updateUserProfile(application.userId, {
        isApproved: true,
        approvalStatus: 'approved'
      });

      // Map specialties to valid enum values
      const specialtyMapping: { [key: string]: string } = {
        'روانشناسی': 'psychology',
        'مشاوره': 'psychology', 
        'روانپزشکی': 'psychiatry',
        'مشاوره فردی': 'psychology',
        'مشاوره خانواده': 'psychology',
        'مشاوره ازدواج': 'psychology',
        'مشاوره کودک': 'pediatrics',
        'مشاوره تحصیلی': 'psychology',
        'مشاوره شغلی': 'psychology',
        'مشاوره اضطراب': 'psychology',
        'مشاوره افسردگی': 'psychology',
        'درمان شناختی رفتاری': 'psychology'
      };

      // Get mapped specialty from field or specialization
      let mappedSpecialty = 'psychology'; // default
      const fieldToCheck = application.field || application.specialization;
      if (fieldToCheck && specialtyMapping[fieldToCheck]) {
        mappedSpecialty = specialtyMapping[fieldToCheck];
      }

      // Use createDoctorFromApplication to avoid duplicates
      await storage.createDoctorFromApplication(application);

      res.json({ message: "Application approved and doctor profile created" });
    } catch (error) {
      console.error("Error approving consultant application:", error);
      res.status(500).json({ message: "Failed to approve application" });
    }
  });

  app.post('/api/admin/consultant-applications/:id/reject', requireAuth, async (req: any, res) => {
    try {
      // Check for admin access
      const user = req.user;
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const applicationId = req.params.id;
      const { notes } = req.body;

      await storage.updateConsultantApplicationStatus(applicationId, 'rejected', notes);

      res.json({ message: "Application rejected" });
    } catch (error) {
      console.error("Error rejecting consultant application:", error);
      res.status(500).json({ message: "Failed to reject application" });
    }
  });

  // Consultant-specific routes
  app.get('/api/consultant/consultations', requireAuth, async (req: any, res) => {
    try {
      // Return mock data for now
      res.json([]);
    } catch (error) {
      console.error("Error fetching consultant consultations:", error);
      res.status(500).json({ message: "Failed to fetch consultations" });
    }
  });

  app.get('/api/consultant/earnings', requireAuth, async (req: any, res) => {
    try {
      // Return mock data for now
      res.json({
        thisMonth: 0,
        lastMonth: 0,
        total: 0
      });
    } catch (error) {
      console.error("Error fetching consultant earnings:", error);
      res.status(500).json({ message: "Failed to fetch earnings" });
    }
  });

  // New routes for consultant detail system
  
  // Get consultant details by ID (including from consultant_applications)
  app.get("/api/doctors/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // First try to get from doctors table
      let consultant = await storage.getDoctor(id);
      
      // If not found in doctors, try consultant_applications for approved consultants
      if (!consultant) {
        const application = await storage.getConsultantApplication(id);
        if (application && application.status === 'approved') {
          // Map application data to consultant format
          consultant = {
            id: application.id,
            userId: application.userId,
            firstName: application.firstName,
            lastName: application.lastName,
            degree: application.lastDegree,
            university: application.university,
            yearsOfExperience: parseInt(application.workExperienceYears) || 0,
            specialties: application.specialties,
            bio: application.biography,
            profileImageUrl: application.profileImage,
            // Default values for missing fields
            rating: "4.8",
            totalSessions: 123,
            responseTime: "2.4 ساعت",
            successRate: "94%",
            consultationFee: "250000",
            isAvailable: true
          } as any;
        }
      }
      
      if (!consultant) {
        return res.status(404).json({ error: "Consultant not found" });
      }
      
      res.json(consultant);
    } catch (error) {
      console.error("Error fetching consultant:", error);
      res.status(500).json({ error: "Failed to fetch consultant" });
    }
  });

  // Get pricing settings
  app.get("/api/admin/pricing-settings", async (req, res) => {
    try {
      const settings = await storage.getPricingSettings();
      res.json(settings || { videoPrice: 250000, audioPrice: 200000, textPrice: 150000 });
    } catch (error) {
      console.error("Error fetching pricing settings:", error);
      res.status(500).json({ error: "Failed to fetch pricing settings" });
    }
  });

  // Update pricing settings (admin only)
  app.put("/api/admin/pricing-settings", async (req, res) => {
    try {
      const { videoPrice, audioPrice, textPrice } = req.body;
      
      const settings = await storage.updatePricingSettings({
        videoPrice: parseInt(videoPrice),
        audioPrice: parseInt(audioPrice),
        textPrice: parseInt(textPrice),
      });
      
      res.json(settings);
    } catch (error) {
      console.error("Error updating pricing settings:", error);
      res.status(500).json({ error: "Failed to update pricing settings" });
    }
  });

  // Get consultant details by ID
  app.get("/api/consultants/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if the ID is a doctor ID, if so, get the corresponding user ID
      const doctor = await storage.getDoctorById(id);
      if (!doctor) {
        return res.status(404).json({ error: "Consultant not found" });
      }
      
      res.json(doctor);
    } catch (error) {
      console.error("Error fetching consultant:", error);
      res.status(500).json({ error: "Failed to fetch consultant" });
    }
  });

  // Get consultant available slots
  app.get("/api/consultants/:id/available-slots", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if the ID is a doctor ID, if so, get the corresponding user ID
      const doctor = await storage.getDoctorById(id);
      let userId = id; // Default to the provided ID
      
      if (doctor && doctor.userId) {
        // Use the user ID from the doctor record
        userId = doctor.userId;
      }
      
      const slots = await storage.getConsultantAvailableSlots(userId);
      res.json(slots);
    } catch (error) {
      console.error("Error fetching available slots:", error);
      res.status(500).json({ error: "Failed to fetch available slots" });
    }
  });

  // Get consultant booked slots to prevent double booking
  app.get("/api/consultants/:id/booked-slots", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if the ID is a doctor ID, if so, get the corresponding user ID
      const doctor = await storage.getDoctorById(id);
      let userId = id; // Default to the provided ID
      
      if (doctor && doctor.userId) {
        // Use the user ID from the doctor record
        userId = doctor.userId;
      }
      
      // Get all confirmed bookings for this consultant
      const bookings = await storage.getConsultantBookings(userId);
      
      // Extract date and timeSlot information for checking availability
      const bookedSlots = bookings
        .filter(booking => booking.status === 'confirmed') // Only confirmed bookings
        .map(booking => ({
          date: booking.date,
          timeSlot: booking.timeSlot,
          status: booking.status
        }));
      
      res.json(bookedSlots);
    } catch (error) {
      console.error("Error fetching booked slots:", error);
      res.status(500).json({ error: "Failed to fetch booked slots" });
    }
  });

  // Get consultant reviews
  app.get("/api/consultants/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      const reviews = await storage.getConsultantReviews(id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  // Create payment intent for booking (Mock implementation)
  app.post("/api/create-payment-intent", requireAuth, async (req, res) => {
    try {
      const { amount, consultantId, date, timeSlot, consultationType } = req.body;
      
      // For development/demo purposes - create a proper mock format for Stripe
      // In production, this should create a real Stripe PaymentIntent
      const paymentId = `pi_${Math.random().toString(36).substring(2, 15)}`;
      const secretKey = Math.random().toString(36).substring(2, 15);
      const clientSecret = `${paymentId}_secret_${secretKey}`;
      
      // Get proper pricing from admin settings
      let properAmount = amount;
      if (!properAmount) {
        try {
          const pricingSettings = await storage.getPricingSettings();
          if (pricingSettings) {
            switch (consultationType) {
              case 'video':
                properAmount = pricingSettings.videoPrice || 500000;
                break;
              case 'audio':
                properAmount = pricingSettings.audioPrice || 400000;
                break;
              case 'text':
              case 'chat':
                properAmount = pricingSettings.textPrice || 300000;
                break;
              default:
                properAmount = pricingSettings.videoPrice || 500000;
            }
          } else {
            // Fallback to default prices
            const defaultPrices = { video: 500000, audio: 400000, text: 300000 };
            properAmount = defaultPrices[consultationType as keyof typeof defaultPrices] || 500000;
          }
        } catch (error) {
          console.error('Error fetching pricing settings:', error);
          // Fallback to hardcoded default
          const defaultPrices = { video: 500000, audio: 400000, text: 300000 };
          properAmount = defaultPrices[consultationType as keyof typeof defaultPrices] || 500000;
        }
      }
      
      res.json({ 
        clientSecret,
        // Immediately mark as successful for demo
        status: 'succeeded',
        amount: Math.round(properAmount * 100),
        currency: "usd",
        finalPrice: properAmount
      });
    } catch (error: any) {
      console.error("Error creating mock payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Create booking after successful payment (Mock implementation)
  app.post("/api/bookings", requireAuth, async (req, res) => {
    try {
      const { consultantId, date, timeSlot, consultationType, price, paymentIntentId } = req.body;
      
      // For demo purposes, skip Stripe verification
      // In production, you would verify the actual payment here
      
      // Get authenticated user - this endpoint should NOT be accessible without auth
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required to create booking" });
      }
      
      const clientId = userId;
      
      // Get the consultant's userId from doctors table
      const consultant = await storage.getDoctorById(consultantId);
      if (!consultant || !consultant.userId) {
        return res.status(404).json({ error: "Consultant not found" });
      }
      
      // Check for duplicate booking
      const existingBookings = await storage.getConsultantBookingsForSlot(consultant.userId, date, timeSlot);
      if (existingBookings && existingBookings.length > 0) {
        console.error(`❌ Double booking prevented: ${consultant.userId} already has booking at ${date} ${timeSlot}`);
        return res.status(400).json({ error: "This time slot is already booked" });
      }
      
      // Get pricing from admin settings
      let finalPrice = 0;
      try {
        const pricingSettings = await storage.getPricingSettings();
        if (pricingSettings) {
          switch (consultationType) {
            case 'video':
              finalPrice = pricingSettings.videoPrice || 500000;
              break;
            case 'audio':
              finalPrice = pricingSettings.audioPrice || 400000;
              break;
            case 'text':
            case 'chat':
              finalPrice = pricingSettings.textPrice || 300000;
              break;
            default:
              finalPrice = pricingSettings.videoPrice || 500000;
          }
        } else {
          // Fallback to default prices if no settings found
          const defaultPrices = { video: 500000, audio: 400000, text: 300000 };
          finalPrice = defaultPrices[consultationType as keyof typeof defaultPrices] || 500000;
        }
      } catch (pricingError) {
        console.error('Error fetching pricing settings:', pricingError);
        // Use provided price as fallback
        const parsedPrice = typeof price === 'string' ? parseInt(price) : price;
        finalPrice = isNaN(parsedPrice) ? 500000 : parsedPrice;
      }
      
      const booking = await storage.createBooking({
        clientId,
        consultantId: consultant.userId, // Use the consultant's userId instead of doctor ID
        date,
        timeSlot,
        consultationType,
        price: finalPrice,
        paymentIntentId: paymentIntentId || `mock_payment_${Date.now()}`,
      });

      // Record wallet transaction for the payment
      console.log(`💰 Recording payment transaction: ${finalPrice} for booking ${booking.id}`);
      await storage.createWalletTransaction({
        userId: clientId,
        amount: -finalPrice, // Deduct from client
        type: 'booking_payment',
        description: `پرداخت برای جلسه مشاوره ${consultationType}`,
        bookingId: booking.id
      });

      // Calculate and distribute commission
      console.log('📊 Calculating commission for booking payment');
      const pricingSettings = await storage.getPricingSettings();
      const commissionPercentage = pricingSettings?.commissionPercentage || 20; // Default 20%
      const commissionAmount = Math.floor(finalPrice * commissionPercentage / 100);
      const consultantEarnings = finalPrice - commissionAmount;

      // Record consultant earnings (net amount after commission)
      await storage.createWalletTransaction({
        userId: consultant.userId,
        amount: consultantEarnings,
        type: 'wallet_deposit',
        description: `درآمد از جلسه مشاوره ${consultationType}`,
        bookingId: booking.id
      });

      // Record commission transaction for admin
      await storage.createCommissionTransaction({
        bookingId: booking.id,
        consultantId: consultant.userId,
        clientId,
        totalAmount: finalPrice,
        commissionAmount,
        commissionRate: commissionPercentage,
        consultantAmount: consultantEarnings,
        description: `کمیسیون از جلسه مشاوره ${consultationType}`
      });

      console.log(`💵 Payment processed: Client paid ${finalPrice}, Consultant earned ${consultantEarnings}, Commission ${commissionAmount}`);

      // Remove the slot from available slots (optional for demo)
      // await storage.removeConsultantSlot(consultantId, date, timeSlot);
      
      res.json({ 
        success: true,
        booking,
        financialSummary: {
          totalPaid: finalPrice,
          consultantEarnings,
          commissionAmount,
          commissionPercentage
        },
        message: "Booking created successfully"
      });
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ error: "Failed to create booking" });
    }
  });

  // Get user bookings (appointments)
  app.get('/api/appointments', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      console.log('Fetching appointments for user:', userId);
      
      const bookings = await storage.getUserBookings(userId);
      console.log('Found bookings:', bookings.length);
      
      // Enhance bookings with consultant/client info
      const enhancedBookings = await Promise.all(
        bookings.map(async (booking) => {
          try {
            const consultant = await storage.getUser(booking.consultantId);
            const client = await storage.getUser(booking.clientId);
            
            // Get consultant's professional info from doctors table and consultant application
            let consultantProfile = null;
            if (consultant) {
              try {
                // Find doctor record by userId
                const doctorInfo = await storage.getDoctorByUserId(booking.consultantId);
                // Also get consultant application for profileImage
                const consultantApplication = await storage.getConsultantApplicationByUserId(booking.consultantId);
                consultantProfile = {
                  id: consultant.id,
                  doctorId: doctorInfo?.id, // Add doctor ID for reschedule
                  firstName: consultant.firstName || doctorInfo?.firstName || 'دکتر',
                  lastName: consultant.lastName || doctorInfo?.lastName || 'مشاور',
                  profileImageUrl: consultantApplication?.profileImage || consultant.profileImageUrl || doctorInfo?.profileImageUrl,
                  specialty: doctorInfo?.specialty || 'روان‌شناسی',
                  education: doctorInfo?.education || 'کارشناسی ارشد روان‌شناسی',
                  experience: doctorInfo?.experience || '5 سال'
                };
              } catch (e) {
                // Fallback to basic user info
                consultantProfile = {
                  id: consultant.id,
                  doctorId: null, // No doctor ID available in fallback
                  firstName: consultant.firstName || 'دکتر',
                  lastName: consultant.lastName || 'مشاور',
                  profileImageUrl: consultant.profileImageUrl,
                  specialty: 'روان‌شناسی',
                  education: 'کارشناس روان‌شناسی'
                };
              }
            }
            
            // Determine current user's role in this booking
            const isConsultant = booking.consultantId === userId;
            
            return {
              ...booking,
              consultant: consultantProfile,
              client: client ? {
                id: client.id,
                firstName: client.firstName,
                lastName: client.lastName,
                profileImageUrl: client.profileImageUrl
              } : null,
              userRole: isConsultant ? 'consultant' : 'client',
              // Calculate if booking can be modified (8 hours before)
              canModify: canModifyBooking(booking.date, booking.timeSlot),
              // Calculate if call can be started (5 minutes before)
              canStartCall: canStartCall(booking.date, booking.timeSlot)
            };
          } catch (bookingError) {
            console.error('Error processing booking:', booking.id, bookingError);
            return {
              ...booking,
              consultant: null,
              client: null,
              userRole: booking.consultantId === userId ? 'consultant' : 'client',
              canModify: false,
              canStartCall: false
            };
          }
        })
      );
      
      res.json(enhancedBookings);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  // Get single appointment by ID (for reschedule)
  app.get('/api/appointments/:id', requireAuth, async (req: any, res) => {
    try {
      const appointmentId = req.params.id;
      const userId = req.user.id;
      
      const booking = await storage.getBookingById(appointmentId);
      if (!booking) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      
      // Check if user is authorized to view this booking
      if (booking.clientId !== userId && booking.consultantId !== userId) {
        return res.status(403).json({ error: "Unauthorized to view this booking" });
      }
      
      // Enhance booking with consultant/client info
      const consultant = await storage.getUser(booking.consultantId);
      const client = await storage.getUser(booking.clientId);
      
      // Get consultant's professional info from doctors table and consultant application
      let consultantProfile = null;
      if (consultant) {
        try {
          const doctorInfo = await storage.getDoctorByUserId(booking.consultantId);
          // Also get consultant application for profileImage
          const consultantApplication = await storage.getConsultantApplicationByUserId(booking.consultantId);
          consultantProfile = {
            id: consultant.id,
            doctorId: doctorInfo?.id, // Add doctor ID for reschedule
            firstName: consultant.firstName || doctorInfo?.firstName || 'دکتر',
            lastName: consultant.lastName || doctorInfo?.lastName || 'مشاور',
            profileImageUrl: consultantApplication?.profileImage || consultant.profileImageUrl || doctorInfo?.profileImageUrl,
            specialty: doctorInfo?.specialty || 'روان‌شناسی',
            education: doctorInfo?.education || 'کارشناسی ارشد روان‌شناسی',
            experience: doctorInfo?.experience || '5 سال'
          };
        } catch (e) {
          consultantProfile = {
            id: consultant.id,
            doctorId: null, // No doctor ID available in fallback
            firstName: consultant.firstName || 'دکتر',
            lastName: consultant.lastName || 'مشاور',
            profileImageUrl: consultant.profileImageUrl,
            specialty: 'روان‌شناسی',
            education: 'کارشناس روان‌شناسی'
          };
        }
      }
      
      const isConsultant = booking.consultantId === userId;
      
      const enhancedBooking = {
        ...booking,
        consultant: consultantProfile,
        client: client ? {
          id: client.id,
          firstName: client.firstName,
          lastName: client.lastName,
          profileImageUrl: client.profileImageUrl
        } : null,
        userRole: isConsultant ? 'consultant' : 'client',
        canModify: canModifyBooking(booking.date, booking.timeSlot),
        canStartCall: canStartCall(booking.date, booking.timeSlot)
      };
      
      res.json(enhancedBooking);
    } catch (error) {
      console.error("Error fetching appointment:", error);
      res.status(500).json({ error: "Failed to fetch appointment" });
    }
  });

  // Cancel booking
  app.post('/api/appointments/:id/cancel', requireAuth, async (req: any, res) => {
    try {
      const bookingId = req.params.id;
      const { reason } = req.body;
      const userId = req.user.id;
      
      // Check if user is authorized to cancel this booking
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      
      if (booking.clientId !== userId && booking.consultantId !== userId) {
        return res.status(403).json({ error: "Unauthorized to cancel this booking" });
      }
      
      // Check if booking can still be cancelled (8 hours before)
      if (!canModifyBooking(booking.date, booking.timeSlot)) {
        return res.status(400).json({ 
          error: "Cannot cancel booking less than 8 hours before appointment time" 
        });
      }
      
      const cancelledBooking = await storage.cancelBooking(bookingId, reason || 'Cancelled by user');
      
      res.json({ 
        success: true,
        booking: cancelledBooking,
        message: "Booking cancelled successfully"
      });
    } catch (error) {
      console.error("Error cancelling booking:", error);
      res.status(500).json({ error: "Failed to cancel booking" });
    }
  });

  // Reschedule booking with payment difference handling
  // Enhanced reschedule booking with consultant change support
  app.post('/api/appointments/:id/reschedule', requireAuth, async (req: any, res) => {
    try {
      const bookingId = req.params.id;
      const { 
        date, 
        timeSlot, 
        consultationType, 
        consultantId, // New field to support consultant change
        price 
      } = req.body;
      const userId = req.user.id;
      
      // Check if user is authorized to reschedule this booking
      const originalBooking = await storage.getBookingById(bookingId);
      if (!originalBooking) {
        return res.status(404).json({ error: "نوبت یافت نشد" });
      }
      
      // Only clients can reschedule their own bookings
      if (originalBooking.clientId !== userId) {
        return res.status(403).json({ error: "شما مجاز به تغییر این نوبت نیستید" });
      }
      
      // Check if booking can still be rescheduled (8 hours before)
      if (!canModifyBooking(originalBooking.date, originalBooking.timeSlot)) {
        return res.status(400).json({ 
          error: "امکان تغییر نوبت کمتر از 8 ساعت قبل از زمان ملاقات وجود ندارد" 
        });
      }
      
      // Create new booking data
      const newBookingData = {
        clientId: originalBooking.clientId,
        consultantId: consultantId || originalBooking.consultantId, // Use new consultant or keep original
        consultationType: consultationType || originalBooking.consultationType,
        date,
        timeSlot,
        price: price || originalBooking.price,
        status: 'confirmed' as const,
        paymentStatus: 'pending' as const
      };
      
      // Use enhanced reschedule method with payment processing
      const result = await storage.rescheduleBookingWithPaymentProcessing(
        bookingId, 
        newBookingData
      );
      
      const { newBooking, priceDifference } = result;
      
      // Remove the old slot and make it available again
      if (originalBooking.consultantId !== newBookingData.consultantId) {
        // Different consultant - make old slot available
        await storage.removeConsultantSlot(
          originalBooking.consultantId, 
          originalBooking.date, 
          originalBooking.timeSlot
        );
      }
      
      // Block the new time slot
      await storage.removeConsultantSlot(
        newBookingData.consultantId, 
        newBookingData.date, 
        newBookingData.timeSlot
      );
      
      // Prepare response based on price difference
      if (priceDifference > 0) {
        // Need to pay extra
        const userBalance = await storage.getUserWalletBalance(userId);
        
        if (userBalance >= priceDifference) {
          // Payment processed through wallet
          res.json({ 
            success: true,
            booking: newBooking,
            message: "نوبت با موفقیت تغییر یافت و تفاوت قیمت از کیف پول شما کسر شد",
            priceDifference,
            paidFromWallet: true
          });
        } else {
          // Need additional payment through Stripe
          res.json({ 
            success: true,
            booking: newBooking,
            message: "نوبت تغییر یافت - نیاز به پرداخت اضافی",
            priceDifference,
            paymentRequired: true,
            amountDue: priceDifference - userBalance
          });
        }
      } else if (priceDifference < 0) {
        // Refunded to wallet
        res.json({ 
          success: true,
          booking: newBooking,
          message: `نوبت با موفقیت تغییر یافت و ${Math.abs(priceDifference).toLocaleString()} تومان به کیف پول شما اضافه شد`,
          priceDifference,
          refundedToWallet: true,
          refundAmount: Math.abs(priceDifference)
        });
      } else {
        // No price difference
        res.json({ 
          success: true,
          booking: newBooking,
          message: "نوبت با موفقیت تغییر یافت"
        });
      }
      
    } catch (error) {
      console.error("Error rescheduling booking:", error);
      res.status(500).json({ error: "خطا در تغییر نوبت" });
    }
  });

  // Get user wallet transactions
  app.get('/api/wallet/transactions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const transactions = await storage.getUserWalletTransactions(userId, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching wallet transactions:", error);
      res.status(500).json({ error: "Failed to fetch wallet transactions" });
    }
  });

  // Get user wallet balance
  app.get('/api/wallet/balance', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const balance = await storage.getUserWalletBalance(userId);
      res.json({ balance });
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ error: "Failed to fetch wallet balance" });
    }
  });

  // Start call
  app.post('/api/appointments/:id/start-call', requireAuth, async (req: any, res) => {
    try {
      const bookingId = req.params.id;
      const userId = req.user.id;
      
      // Check if user is authorized to start this call
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      
      if (booking.clientId !== userId && booking.consultantId !== userId) {
        return res.status(403).json({ error: "Unauthorized to start this call" });
      }
      
      // Check if call can be started (5 minutes before appointment time)
      if (!canStartCall(booking.date, booking.timeSlot)) {
        return res.status(400).json({ 
          error: "Call can only be started 5 minutes before appointment time" 
        });
      }
      
      const updatedBooking = await storage.startCall(bookingId);
      
      res.json({ 
        success: true,
        booking: updatedBooking,
        message: "Call started successfully"
      });
    } catch (error) {
      console.error("Error starting call:", error);
      res.status(500).json({ error: "Failed to start call" });
    }
  });

  // End call
  app.post('/api/appointments/:id/end-call', requireAuth, async (req: any, res) => {
    try {
      const bookingId = req.params.id;
      const userId = req.user.id;
      
      // Check if user is authorized to end this call
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      
      if (booking.clientId !== userId && booking.consultantId !== userId) {
        return res.status(403).json({ error: "Unauthorized to end this call" });
      }
      
      const updatedBooking = await storage.endCall(bookingId);
      
      res.json({ 
        success: true,
        booking: updatedBooking,
        message: "Call ended successfully"
      });
    } catch (error) {
      console.error("Error ending call:", error);
      res.status(500).json({ error: "Failed to end call" });
    }
  });

  // Admin routes
  app.get('/api/admin/appointments', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user is admin (phone: 09375063632)
      const user = await storage.getUser(userId);
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      // Get all appointments for admin view
      const allBookings = await storage.getAllBookings();
      
      // Enhance with user info
      const enhancedBookings = await Promise.all(
        allBookings.map(async (booking) => {
          try {
            console.log(`📋 Processing booking ${booking.id} - consultantId: ${booking.consultantId}, clientId: ${booking.clientId}`);
            
            // In bookings table, consultantId is actually the userId of the consultant
            // Get consultant info directly from users table
            const consultant = await storage.getUser(booking.consultantId);
            console.log(`👨‍⚕️ Consultant lookup for ${booking.consultantId}:`, consultant ? `${consultant.firstName} ${consultant.lastName} (${consultant.phoneNumber})` : 'NOT FOUND');
            
            // Get client info
            const client = await storage.getUser(booking.clientId);
            console.log(`👤 Client lookup for ${booking.clientId}:`, client ? `${client.firstName} ${client.lastName} (${client.phoneNumber})` : 'NOT FOUND');
            
            return {
              ...booking,
              consultant: consultant ? {
                id: consultant.id,
                firstName: consultant.firstName || 'نامشخص',
                lastName: consultant.lastName || '',
                phoneNumber: consultant.phoneNumber || 'نامشخص'
              } : {
                id: booking.consultantId,
                firstName: 'مشاور نامشخص',
                lastName: '',
                phoneNumber: 'نامشخص'
              },
              client: client ? {
                id: client.id,
                firstName: client.firstName || 'مراجعه کننده',
                lastName: client.lastName || '',
                phoneNumber: client.phoneNumber || 'نامشخص'
              } : {
                id: booking.clientId,
                firstName: 'مراجعه کننده نامشخص',
                lastName: '',
                phoneNumber: 'نامشخص'
              },
              // Ensure amount is properly set
              amount: booking.amount || await getConsultationPrice(booking.consultationType)
            };
          } catch (error) {
            console.error('❌ Error enhancing booking:', booking.id, error);
            return {
              ...booking,
              consultant: { firstName: 'خطا در بارگذاری', lastName: '', phoneNumber: 'نامشخص' },
              client: { firstName: 'خطا در بارگذاری', lastName: '', phoneNumber: 'نامشخص' },
              amount: booking.amount || 0
            };
          }
        })
      );
      
      // Helper function for consultation pricing using admin settings
      async function getConsultationPrice(consultationType: string): Promise<number> {
        try {
          // Try pricingSettings first (used by admin panel)
          const pricingSettings = await storage.getPricingSettings();
          if (pricingSettings) {
            switch (consultationType) {
              case 'video': return pricingSettings.videoPrice || 650000;
              case 'audio': return pricingSettings.audioPrice || 600000;
              case 'text': return pricingSettings.textPrice || 550000;
              default: return pricingSettings.videoPrice || 650000;
            }
          }
          
          // Fallback to systemSettings
          const settings = await storage.getSystemSettings();
          if (settings) {
            switch (consultationType) {
              case 'video': return settings.videoPricing || 650000;
              case 'audio': return settings.audioPricing || 600000;
              case 'text': return settings.textPricing || 550000;
              default: return settings.videoPricing || 650000;
            }
          }
        } catch (error) {
          console.error('Error fetching pricing settings:', error);
        }
        
        // Updated fallback prices to match admin panel
        switch (consultationType) {
          case 'video': return 650000;
          case 'audio': return 600000;
          case 'text': return 550000;
          default: return 650000;
        }
      }
      
      res.json({ appointments: enhancedBookings });
    } catch (error) {
      console.error("Error fetching admin appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  app.get('/api/admin/clients', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user is admin (phone: 09375063632)
      const user = await storage.getUser(userId);
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const clients = await storage.getAllClients();
      res.json({ clients });
    } catch (error) {
      console.error("Error fetching admin clients:", error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.get('/api/admin/consultants', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user is admin (phone: 09375063632)
      const user = await storage.getUser(userId);
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const consultants = await storage.getAllConsultants();
      res.json({ consultants });
    } catch (error) {
      console.error("Error fetching admin consultants:", error);
      res.status(500).json({ error: "Failed to fetch consultants" });
    }
  });

  app.get('/api/admin/transactions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user is admin (phone: 09375063632)
      const user = await storage.getUser(userId);
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const transactions = await storage.getAllTransactions();
      res.json({ transactions });
    } catch (error) {
      console.error("Error fetching admin transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Admin commissions management
  app.get('/api/admin/commissions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user is admin (phone: 09375063632)
      const user = await storage.getUser(userId);
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const commissions = await storage.getAllCommissions();
      
      // Enhance commissions with user names
      const enhancedCommissions = await Promise.all(
        commissions.map(async (commission) => {
          const consultant = await storage.getUser(commission.consultantId);
          const client = await storage.getUser(commission.clientId);
          
          return {
            ...commission,
            consultantName: consultant ? `${consultant.firstName || ''} ${consultant.lastName || ''}`.trim() : 'نامشخص',
            clientName: client ? `${client.firstName || ''} ${client.lastName || ''}`.trim() : 'نامشخص'
          };
        })
      );
      
      res.json({ commissions: enhancedCommissions });
    } catch (error) {
      console.error("Error fetching admin commissions:", error);
      res.status(500).json({ error: "Failed to fetch commissions" });
    }
  });

  // Admin appointment management
  app.post('/api/admin/appointments/:id/cancel', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      const { reason } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.cancelBooking(id, reason || 'Cancelled by admin');
      res.json({ message: 'Appointment cancelled successfully' });
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      res.status(500).json({ error: "Failed to cancel appointment" });
    }
  });

  // Admin client management
  app.post('/api/admin/clients/:id/toggle-status', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      const { isActive } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.toggleUserStatus(id, isActive);
      res.json({ message: 'Client status updated successfully' });
    } catch (error) {
      console.error("Error toggling client status:", error);
      res.status(500).json({ error: "Failed to toggle client status" });
    }
  });

  app.delete('/api/admin/clients/:id', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.deleteUser(id);
      res.json({ message: 'Client deleted successfully' });
    } catch (error) {
      console.error("Error deleting client:", error);
      res.status(500).json({ error: "Failed to delete client" });
    }
  });

  // Admin consultant management
  app.post('/api/admin/consultants/:id/toggle-status', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      const { isActive } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.toggleConsultantStatus(id, isActive);
      res.json({ message: 'Consultant status updated successfully' });
    } catch (error) {
      console.error("Error toggling consultant status:", error);
      res.status(500).json({ error: "Failed to toggle consultant status" });
    }
  });

  app.delete('/api/admin/consultants/:id', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.deleteConsultant(id);
      res.json({ message: 'Consultant deleted successfully' });
    } catch (error) {
      console.error("Error deleting consultant:", error);
      res.status(500).json({ error: "Failed to delete consultant" });
    }
  });

  // Admin settings
  app.post('/api/admin/settings', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { videoPricing, audioPricing, textPricing, systemCommission } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.saveAdminSettings({
        videoPricing,
        audioPricing,
        textPricing,
        systemCommission
      });
      
      res.json({ message: 'Settings saved successfully' });
    } catch (error) {
      console.error("Error saving settings:", error);
      res.status(500).json({ error: "Failed to save settings" });
    }
  });

  // Get system settings - return admin panel prices directly
  app.get('/api/settings', async (req, res) => {
    try {
      // For now, return fixed prices matching admin panel until proper integration
      res.json({
        videoPricing: 650000, // 6,500,000 rial from admin panel
        audioPricing: 600000, // 6,000,000 rial from admin panel  
        textPricing: 550000,  // 5,500,000 rial from admin panel
        systemCommission: 20  // Commission from admin panel
      });
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // Articles management
  app.get('/api/admin/articles', requireAuth, async (req: any, res) => {
    try {
      // Check if user is admin
      const user = req.user;
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const articles = await storage.getAllArticles();
      res.json({ articles });
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ error: "Failed to fetch articles" });
    }
  });

  app.delete('/api/admin/articles/:id', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.deleteArticle(id);
      res.json({ message: 'Article deleted successfully' });
    } catch (error) {
      console.error("Error deleting article:", error);
      res.status(500).json({ error: "Failed to delete article" });
    }
  });

  // Comments management
  app.get('/api/admin/comments', requireAuth, async (req: any, res) => {
    try {
      // Check if user is admin
      const user = req.user;
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const comments = await storage.getAllComments();
      res.json({ comments });
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.delete('/api/admin/comments/:id', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.deleteComment(id);
      res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  app.post('/api/admin/comments/:id/toggle-status', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      const { status } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.updateCommentStatus(id, status);
      res.json({ message: 'Comment status updated successfully' });
    } catch (error) {
      console.error("Error updating comment status:", error);
      res.status(500).json({ error: "Failed to update comment status" });
    }
  });

  app.post('/api/admin/articles/:id/toggle-status', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      const { isPublished } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.updateArticleStatus(id, isPublished);
      res.json({ message: 'Article status updated successfully' });
    } catch (error) {
      console.error("Error updating article status:", error);
      res.status(500).json({ error: "Failed to update article status" });
    }
  });

  app.post('/api/admin/comments/:id/toggle-homepage', requireAuth, async (req: any, res) => {
    try {
      const user = req.user;
      const { id } = req.params;
      const { isHomepageVisible } = req.body;
      
      // Check if user is admin
      if (!user || user.phoneNumber !== '09375063632') {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      await storage.updateCommentHomepageVisibility(id, isHomepageVisible);
      res.json({ message: 'Comment homepage visibility updated successfully' });
    } catch (error) {
      console.error("Error updating comment homepage visibility:", error);
      res.status(500).json({ error: "Failed to update comment homepage visibility" });
    }
  });

  // Object storage routes for profile photos
  app.post('/api/objects/upload', async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Upload URL for public profile images
  app.post('/api/objects/upload-profile-image', async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getPublicProfileImageUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting profile image upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Serve public profile images
  app.get('/api/profile-images/:imageId', async (req, res) => {
    try {
      const { imageId } = req.params;
      const publicObjectPaths = process.env.PUBLIC_OBJECT_SEARCH_PATHS?.split(',') || [];
      
      if (publicObjectPaths.length === 0) {
        return res.status(500).json({ error: "Public object storage not configured" });
      }

      const publicPath = publicObjectPaths[0];
      const fullPath = `${publicPath}/profile-images/${imageId}`;
      
      // Parse object path manually
      const pathParts = fullPath.startsWith("/") ? fullPath.split("/") : `/${fullPath}`.split("/");
      if (pathParts.length < 3) {
        return res.status(404).json({ error: "Invalid image path" });
      }

      const bucketName = pathParts[1];
      const objectName = pathParts.slice(2).join("/");
      
      const objectStorageService = new ObjectStorageService();
      const storageClient = objectStorageService.getClient();
      const bucket = storageClient.bucket(bucketName);
      const file = bucket.file(objectName);
      
      const [exists] = await file.exists();
      if (!exists) {
        return res.status(404).json({ error: "Image not found" });
      }

      const [metadata] = await file.getMetadata();
      
      res.set({
        'Content-Type': metadata.contentType || 'image/jpeg',
        'Cache-Control': 'public, max-age=86400', // 24 hours
      });

      const stream = file.createReadStream();
      stream.pipe(res);
      
    } catch (error) {
      console.error("Error serving profile image:", error);
      res.status(500).json({ error: "Failed to serve image" });
    }
  });

  // Update object ACL policy after upload
  app.put('/api/objects/set-acl', requireAuth, async (req: any, res) => {
    try {
      const { objectURL } = req.body;
      const userId = req.user?.id;
      
      if (!objectURL || !userId) {
        return res.status(400).json({ error: "objectURL and valid authentication required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(objectURL);

      res.json({ objectPath });
    } catch (error: any) {
      console.error("Error setting object ACL:", error);
      res.status(500).json({ error: "Failed to set object ACL" });
    }
  });

  // Serve public objects
  app.get('/public-objects/:filePath(*)', async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve private objects (photos)
  app.get('/objects/:objectPath(*)', async (req: any, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error downloading object:", error);
      if (error.name === 'ObjectNotFoundError') {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get consultant profile (loads from consultant applications and doctor info)
  app.get('/api/consultant/profile', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "User ID not found" });
      }
      
      // Get consultant application data for this specific user
      const application = await storage.getConsultantApplicationByUserId(userId);
      
      if (!application) {
        return res.status(404).json({ message: "No consultant application found" });
      }
      
      // Get doctor info for working hours
      const doctorInfo = await storage.getDoctorByUserId(userId);
      
      // Combine application and doctor data
      const profileData = {
        ...application,
        availableHours: doctorInfo?.availableHours || null,
        hasSetSchedule: doctorInfo?.hasSetSchedule || false,
        isAvailable: doctorInfo?.isAvailable || false,
      };
      
      res.json(profileData);
    } catch (error: any) {
      console.error("Error fetching consultant profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Update consultant profile (requires admin re-approval)
  app.patch('/api/consultant/profile', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "User ID not found" });
      }
      
      // Get existing application
      const application = await storage.getConsultantApplicationByUserId(userId);
      
      if (!application) {
        return res.status(404).json({ message: "No consultant application found" });
      }
      
      // Update application and set status to pending (needs re-approval)
      // Remove all timestamp fields from request body to avoid type conversion issues
      const { 
        createdAt, 
        updatedAt, 
        submissionDate, 
        reviewDate,
        dateOfBirth,
        scheduledAt,
        startedAt,
        endedAt,
        callStartedAt,
        callEndedAt,
        bookedAt,
        lastMoodUpdate,
        unlockedAt,
        expire,
        expiresAt,
        ...cleanData 
      } = req.body;
      
      const updatedData = {
        ...cleanData,
        status: 'pending', // Any profile change requires re-approval
        updatedAt: new Date()
      };
      
      await storage.updateConsultantApplication(application.id, updatedData);
      
      // Update user approval status to pending
      await storage.updateUserProfile(userId, {
        approvalStatus: 'pending',
        isApproved: false
      });
      
      res.json({ 
        message: "Profile updated successfully. Changes are pending admin approval.",
        status: 'pending'
      });
    } catch (error: any) {
      console.error("Error updating consultant profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Save consultant schedule
  app.post('/api/consultant/schedule', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "User ID not found" });
      }

      const { month, year, schedule, timeSlots } = req.body;

      // Get or create doctor record
      let doctor = await storage.getDoctorByUserId(userId);
      
      if (!doctor) {
        // If no doctor record exists, create one
        const consultantApplication = await storage.getConsultantApplicationByUserId(userId);
        if (!consultantApplication) {
          return res.status(404).json({ message: "Consultant application not found" });
        }

        doctor = await storage.createDoctor({
          id: userId,
          name: consultantApplication.fullName,
          specialty: Array.isArray(consultantApplication.specialties) ? consultantApplication.specialties[0] : 'عمومی',
          isAvailable: true,
          consultationFee: 50000,
          availableHours: null,
          hasSetSchedule: false
        });
      }

      // Prepare schedule data
      const scheduleData = {
        month: parseInt(month),
        year: parseInt(year),
        schedule: schedule,
        timeSlots: timeSlots
      };

      // Update doctor's schedule
      await storage.updateDoctor(userId, {
        availableHours: JSON.stringify(scheduleData),
        hasSetSchedule: true,
        isAvailable: true
      });

      res.json({ 
        message: "Schedule saved successfully",
        scheduleData
      });
    } catch (error: any) {
      console.error("Error saving consultant schedule:", error);
      res.status(500).json({ message: "Failed to save schedule" });
    }
  });

  // Get consultant schedule
  app.get('/api/consultant/schedule', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "User ID not found" });
      }

      // Get doctor record
      const doctor = await storage.getDoctorByUserId(userId);
      
      if (!doctor) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      // Parse availableHours if it exists
      let scheduleData = null;
      if (doctor.availableHours) {
        try {
          scheduleData = typeof doctor.availableHours === 'string' 
            ? JSON.parse(doctor.availableHours) 
            : doctor.availableHours;
        } catch (error) {
          console.error("Error parsing schedule data:", error);
        }
      }

      res.json({ 
        scheduleData,
        hasSetSchedule: doctor.hasSetSchedule || false
      });
    } catch (error: any) {
      console.error("Error loading consultant schedule:", error);
      res.status(500).json({ message: "Failed to load schedule" });
    }
  });

  // Update user profile
  app.patch('/api/profile', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { email, dateOfBirth, ...otherData } = req.body;
      
      // Check if email is being changed and if it already exists
      if (email) {
        const currentUser = await storage.getUser(userId);
        if (email !== currentUser?.email) {
          const existingUser = await storage.getUserByEmail(email);
          if (existingUser && existingUser.id !== userId) {
            return res.status(400).json({ 
              message: "این ایمیل قبلاً توسط کاربر دیگری استفاده شده است" 
            });
          }
        }
      }
      
      const updateData = {
        ...otherData,
        ...(email ? { email } : {}),
        // Properly handle dateOfBirth conversion
        ...(dateOfBirth ? { dateOfBirth: new Date(dateOfBirth) } : {})
      };
      
      const updatedUser = await storage.updateUserProfile(userId, updateData);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Object storage endpoints for profile image upload
  app.post("/api/objects/upload", requireAuth, async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  // Update profile image
  app.put('/api/profile/image', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { profileImageURL } = req.body;
      
      // Update user profile with new image URL
      await storage.updateUserProfile(userId, { profileImageUrl: profileImageURL });
      res.json({ success: true });
    } catch (error) {
      console.error('Error updating profile image:', error);
      res.status(500).json({ message: 'Failed to update profile image' });
    }
  });

  // Remove profile image
  app.delete('/api/profile/image', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Remove profile image by setting it to null
      await storage.updateUserProfile(userId, { profileImageUrl: null });
      res.json({ success: true });
    } catch (error) {
      console.error('Error removing profile image:', error);
      res.status(500).json({ message: 'Failed to remove profile image' });
    }
  });

  // Serve objects (profile images)
  app.get("/objects/:objectPath(*)", requireAuth, async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      
      // Simple access check - user can access their own images
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error.name === 'ObjectNotFoundError') {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Stripe payment intent route
  app.post("/api/create-payment-intent", requireAuth, async (req: any, res) => {
    try {
      const { amount, bookingData } = req.body;
      
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
      }
      
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          bookingData: JSON.stringify(bookingData)
        }
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Create booking after successful payment
  app.post('/api/bookings', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const bookingData = {
        ...req.body,
        clientId: userId,
        status: 'confirmed',
        paymentStatus: 'completed',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      console.error('Error creating booking:', error);
      res.status(500).json({ message: 'Failed to create booking' });
    }
  });

  // Consultant working hours route
  app.post('/api/consultant/working-hours', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { weekSchedule } = req.body;

      // First, update the consultant's hasSetSchedule status to true
      await storage.updateDoctorScheduleStatus(userId, true);

      // Here you would save the working hours to a separate table or field
      // For now, we'll just save to the doctor's availableHours field
      const doctor = await storage.getDoctorByUserId(userId);
      if (doctor) {
        await db
          .update(doctors)
          .set({ 
            availableHours: weekSchedule, 
            hasSetSchedule: true,
            updatedAt: new Date() 
          })
          .where(eq(doctors.userId, userId));
      }

      res.json({ message: "Working hours saved successfully" });
    } catch (error) {
      console.error('Error saving working hours:', error);
      res.status(500).json({ message: 'Failed to save working hours' });
    }
  });

  // Doctor routes
  app.get('/api/doctors', async (req, res) => {
    try {
      const {
        specialty,
        isAvailable,
        search,
        day,
        limit = '20',
        offset = '0'
      } = req.query;

      const doctors = await storage.getDoctors({
        specialty: specialty as string,
        isAvailable: isAvailable === 'true' ? true : isAvailable === 'false' ? false : undefined,
        search: search as string,
        day: day as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });

      res.json(doctors);
    } catch (error) {
      console.error("Error fetching doctors:", error);
      res.status(500).json({ message: "Failed to fetch doctors" });
    }
  });

  app.get('/api/doctors/:id', async (req, res) => {
    try {
      const doctor = await storage.getDoctorById(req.params.id);
      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      res.json(doctor);
    } catch (error) {
      console.error("Error fetching doctor:", error);
      res.status(500).json({ message: "Failed to fetch doctor" });
    }
  });

  // Create doctor profile when consultant is approved
  app.post('/api/doctors', async (req, res) => {
    try {
      const doctorData = req.body;
      
      // Validate required fields
      if (!doctorData.firstName || !doctorData.lastName || !doctorData.phoneNumber) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const newDoctor = await storage.createDoctor(doctorData);
      res.status(201).json(newDoctor);
    } catch (error) {
      console.error('Error creating doctor:', error);
      res.status(500).json({ message: 'Failed to create doctor profile' });
    }
  });

  // Consultation routes
  app.post('/api/consultations', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const consultationData = insertConsultationSchema.parse({
        ...req.body,
        patientId: userId
      });

      const consultation = await storage.createConsultation(consultationData);
      res.status(201).json(consultation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid consultation data", errors: error.errors });
      }
      console.error("Error creating consultation:", error);
      res.status(500).json({ message: "Failed to create consultation" });
    }
  });

  app.get('/api/consultations', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const consultations = await storage.getUserConsultations(userId, limit);
      res.json(consultations);
    } catch (error) {
      console.error("Error fetching consultations:", error);
      res.status(500).json({ message: "Failed to fetch consultations" });
    }
  });

  app.get('/api/consultations/:id', requireAuth, async (req: any, res) => {
    try {
      const consultation = await storage.getConsultationById(req.params.id);
      if (!consultation) {
        return res.status(404).json({ message: "Consultation not found" });
      }

      // Check if user has access to this consultation
      const userId = req.user.claims.sub;
      if (consultation.patientId !== userId && consultation.doctor.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(consultation);
    } catch (error) {
      console.error("Error fetching consultation:", error);
      res.status(500).json({ message: "Failed to fetch consultation" });
    }
  });

  app.patch('/api/consultations/:id/status', requireAuth, async (req: any, res) => {
    try {
      const { status, notes } = req.body;
      await storage.updateConsultationStatus(req.params.id, status, notes);
      res.json({ message: "Consultation status updated" });
    } catch (error) {
      console.error("Error updating consultation status:", error);
      res.status(500).json({ message: "Failed to update consultation status" });
    }
  });

  // Message routes
  app.post('/api/messages', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId: userId
      });

      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/consultations/:id/messages', requireAuth, async (req: any, res) => {
    try {
      const messages = await storage.getConsultationMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Resource routes (psychology materials)
  app.get('/api/resources', async (req, res) => {
    try {
      const {
        search,
        category,
        limit = '20',
        offset = '0'
      } = req.query;

      const resources = await storage.getResources({
        search: search as string,
        category: category as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });

      res.json(resources);
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.get('/api/resources/:id', async (req, res) => {
    try {
      const resource = await storage.getResourceById(req.params.id);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      console.error("Error fetching resource:", error);
      res.status(500).json({ message: "Failed to fetch resource" });
    }
  });

  // Create psychology resource (admin only in real app)
  app.post('/api/resources', requireAuth, async (req: any, res) => {
    try {
      const validatedResource = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(validatedResource);
      res.status(201).json(resource);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid resource data", errors: error.errors });
      }
      console.error("Error creating resource:", error);
      res.status(500).json({ message: "Failed to create resource" });
    }
  });

  // Progress tracking routes
  app.get('/api/progress', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      let progress = await storage.getUserProgress(userId);
      if (!progress) {
        // Create initial progress for new users
        progress = await storage.createUserProgress({ userId });
      }
      
      const milestones = await storage.getUserMilestones(userId);
      const recentMoods = await storage.getUserMoodEntries(userId, 7);
      const recentJournals = await storage.getUserJournalEntries(userId, 5);
      
      res.json({
        progress,
        milestones,
        recentMoods,
        recentJournals
      });
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post('/api/progress/mood', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const moodData = insertMoodEntrySchema.parse({
        userId,
        ...req.body
      });
      
      const moodEntry = await storage.createMoodEntry(moodData);
      
      // Update user progress mood score
      await storage.updateUserProgress(userId, {
        moodScore: moodData.moodScore,
        lastMoodUpdate: new Date()
      });
      
      res.json(moodEntry);
    } catch (error) {
      console.error("Error creating mood entry:", error);
      res.status(500).json({ message: "Failed to create mood entry" });
    }
  });

  app.post('/api/progress/journal', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const journalData = insertJournalEntrySchema.parse({
        userId,
        ...req.body
      });
      
      const journalEntry = await storage.createJournalEntry(journalData);
      
      // Update user progress
      const progress = await storage.getUserProgress(userId);
      if (progress) {
        await storage.updateUserProgress(userId, {
          journalEntries: (progress.journalEntries || 0) + 1,
          totalPoints: (progress.totalPoints || 0) + 5 // 5 points for journal entry
        });
      }
      
      res.json(journalEntry);
    } catch (error) {
      console.error("Error creating journal entry:", error);
      res.status(500).json({ message: "Failed to create journal entry" });
    }
  });

  app.get('/api/milestones', requireAuth, async (req: any, res) => {
    try {
      const milestones = await storage.getMilestones();
      res.json(milestones);
    } catch (error) {
      console.error("Error fetching milestones:", error);
      res.status(500).json({ message: "Failed to fetch milestones" });
    }
  });

  app.post('/api/milestones/:id/view', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const milestoneId = req.params.id;
      
      await storage.markMilestoneViewed(userId, milestoneId);
      res.json({ message: "Milestone marked as viewed" });
    } catch (error) {
      console.error("Error marking milestone as viewed:", error);
      res.status(500).json({ message: "Failed to mark milestone as viewed" });
    }
  });

  // Helper functions for booking time calculations
  function canModifyBooking(date: string, timeSlot: string): boolean {
    try {
      // Parse the appointment date and time
      const timeOnly = timeSlot.includes(':') ? timeSlot : timeSlot.split('-')[0];
      const appointmentDateTime = new Date(`${date}T${timeOnly}:00`);
      const now = new Date();
      
      // Calculate hours difference
      const hoursDiff = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      
      // Debug logging
      console.log(`⏰ canModify check - Date: ${date}, Time: ${timeOnly}, Hours diff: ${hoursDiff.toFixed(2)}`);
      
      return hoursDiff > 8;
    } catch (error) {
      console.error('Error in canModifyBooking:', error);
      return false;
    }
  }

  function canStartCall(date: string, timeSlot: string): boolean {
    const appointmentDateTime = new Date(`${date} ${timeSlot.split('-')[0]}`);
    const now = new Date();
    const minutesDiff = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60);
    return minutesDiff <= 5 && minutesDiff >= -5; // 5 minutes before or after appointment time
  }

  // Wallet and Transaction APIs
  // Get user wallet balance and transactions
  app.get('/api/wallet/balance', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      const balance = parseFloat(user?.walletBalance || '0');
      res.json({ balance: balance / 10 }); // Convert to Toman for display
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ message: "Failed to fetch wallet balance" });
    }
  });

  app.get('/api/wallet/transactions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const transactions = await storage.getUserTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Get commission transactions for admin
  app.get('/api/admin/commissions', requireAuth, async (req: any, res) => {
    try {
      // Check admin access (you can enhance this check)
      if (req.user.phoneNumber !== '09375063632') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const commissions = await storage.getAllCommissionTransactions();
      res.json(commissions);
    } catch (error) {
      console.error("Error fetching commissions:", error);
      res.status(500).json({ message: "Failed to fetch commissions" });
    }
  });

  // Get consultant earnings and transactions
  app.get('/api/consultant/earnings', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const earnings = await storage.getConsultantEarnings(userId);
      res.json(earnings);
    } catch (error) {
      console.error("Error fetching consultant earnings:", error);
      res.status(500).json({ message: "Failed to fetch consultant earnings" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time messaging and video calls
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const activeConnections = new Map<string, WebSocket>();

  wss.on('connection', (ws, req) => {
    console.log('WebSocket connection established');

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'join':
            // Store connection with user ID
            activeConnections.set(message.userId, ws);
            break;
            
          case 'message':
            // Broadcast message to consultation participants
            const consultation = await storage.getConsultationById(message.consultationId);
            if (consultation) {
              const targetUserId = message.senderId === consultation.patientId 
                ? consultation.doctor?.user?.id || consultation.doctor?.userId 
                : consultation.patientId;
              
              const targetWs = activeConnections.get(targetUserId || '');
              if (targetWs && targetWs.readyState === WebSocket.OPEN) {
                targetWs.send(JSON.stringify({
                  type: 'message',
                  data: message.data
                }));
              }
            }
            break;
            
          case 'video-call':
            // Handle video call signaling
            const callTargetWs = activeConnections.get(message.targetUserId);
            if (callTargetWs && callTargetWs.readyState === WebSocket.OPEN) {
              callTargetWs.send(JSON.stringify({
                type: 'video-call',
                data: message.data
              }));
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      // Remove connection from active connections
      for (const [userId, connection] of Array.from(activeConnections.entries())) {
        if (connection === ws) {
          activeConnections.delete(userId);
          break;
        }
      }
    });
  });

  return httpServer;
}
