import {
  users,
  doctors,
  consultations,
  messages,
  resources,
  otpCodes,
  consultantApplications,
  type User,
  type UpsertUser,
  type Doctor,
  type InsertDoctor,
  type DoctorWithUser,
  type Consultation,
  type InsertConsultation,
  type ConsultationWithDetails,
  type Message,
  type InsertMessage,
  type Resource,
  type InsertResource,
  type OtpCode,
  type InsertOtpCode,
  type ConsultantApplication,
  type InsertConsultantApplication,
  userProgress,
  milestones,
  userMilestones,
  moodEntries,
  journalEntries,
  type InsertUserProgress,
  type UserProgress,
  type InsertMilestone,
  type Milestone,
  type InsertUserMilestone,
  type UserMilestone,
  type InsertMoodEntry,
  type MoodEntry,
  type InsertJournalEntry,
  type JournalEntry,
  pricingSettings,
  bookings,
  consultantSlots,
  consultantReviews,
  type PricingSettings,
  type InsertPricingSettings,
  type Booking,
  type InsertBooking,
  type ConsultantSlot,
  type InsertConsultantSlot,
  type ConsultantReview,
  type InsertConsultantReview,
  systemSettings,
  type SystemSettings,
  type InsertSystemSettings,
  walletTransactions,
  type WalletTransaction,
  type InsertWalletTransaction,
  commissionTransactions,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, not, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, data: Partial<User>): Promise<User>;
  updateUserWallet(id: string, balance: number): Promise<User>;
  
  // Mobile authentication operations
  createOtpCode(otp: InsertOtpCode): Promise<OtpCode>;
  verifyOtpCode(phoneNumber: string, code: string): Promise<boolean>;
  deleteOtpCode(phoneNumber: string): Promise<void>;
  countRecentOtpRequests(phoneNumber: string, since: Date): Promise<number>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUserWithPhone(userData: { phoneNumber: string; isVerified?: boolean }): Promise<User>;
  createUser(userData: { phoneNumber: string; firstName: string; lastName: string; userType: 'client' | 'consultant'; isApproved?: boolean; approvalStatus?: string; }): Promise<User>;
  getUserByPhoneNumber(phoneNumber: string): Promise<User | undefined>;
  markUserAsVerified(userId: string): Promise<void>;

  // Doctor operations
  getDoctors(filters?: {
    specialty?: string;
    isAvailable?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<DoctorWithUser[]>;
  getDoctorById(id: string): Promise<DoctorWithUser | undefined>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  updateDoctorAvailability(id: string, isAvailable: boolean): Promise<void>;

  // Consultation operations
  createConsultation(consultation: InsertConsultation): Promise<Consultation>;
  getConsultationById(id: string): Promise<ConsultationWithDetails | undefined>;
  getUserConsultations(userId: string, limit?: number): Promise<ConsultationWithDetails[]>;
  getDoctorConsultations(doctorId: string, limit?: number): Promise<ConsultationWithDetails[]>;
  updateConsultationStatus(id: string, status: string, notes?: string): Promise<void>;

  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getConsultationMessages(consultationId: string): Promise<Message[]>;
  markMessagesAsRead(consultationId: string, userId: string): Promise<void>;

  // Resource operations (psychology materials)
  getResources(filters?: {
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<Resource[]>;
  getResourceById(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;

  // Consultant application operations
  createConsultantApplication(application: InsertConsultantApplication): Promise<ConsultantApplication>;
  getConsultantApplications(status?: string): Promise<ConsultantApplication[]>;
  updateConsultantApplicationStatus(id: string, status: string, notes?: string): Promise<void>;
  getConsultantApplicationByUserId(userId: string): Promise<ConsultantApplication | undefined>;

  // Progress tracking operations
  getUserProgress(userId: string): Promise<UserProgress | undefined>;
  createUserProgress(progressData: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(userId: string, progressData: Partial<UserProgress>): Promise<UserProgress>;
  
  // Milestone operations
  getMilestones(): Promise<Milestone[]>;
  createMilestone(milestoneData: InsertMilestone): Promise<Milestone>;
  getUserMilestones(userId: string): Promise<(UserMilestone & { milestone: Milestone })[]>;
  unlockMilestone(userId: string, milestoneId: string): Promise<UserMilestone>;
  markMilestoneViewed(userId: string, milestoneId: string): Promise<void>;
  
  // Mood tracking operations
  createMoodEntry(moodData: InsertMoodEntry): Promise<MoodEntry>;
  getUserMoodEntries(userId: string, limit?: number): Promise<MoodEntry[]>;
  
  // Journal operations
  createJournalEntry(journalData: InsertJournalEntry): Promise<JournalEntry>;
  getUserJournalEntries(userId: string, limit?: number): Promise<JournalEntry[]>;
  updateJournalEntry(id: string, journalData: Partial<JournalEntry>): Promise<JournalEntry>;

  // New consultant detail system methods
  getPricingSettings(): Promise<PricingSettings | undefined>;
  updatePricingSettings(data: InsertPricingSettings): Promise<PricingSettings>;
  getConsultantAvailableSlots(consultantId: string): Promise<ConsultantSlot[]>;
  getConsultantReviews(consultantId: string): Promise<ConsultantReview[]>;
  createBooking(data: InsertBooking): Promise<Booking>;
  getUserBookings(userId: string): Promise<Booking[]>;
  getConsultantBookings(consultantId: string): Promise<Booking[]>;
  getAllBookings(): Promise<Booking[]>;
  updateBookingStatus(id: string, status: string): Promise<Booking>;
  cancelBooking(id: string, reason?: string): Promise<Booking>;
  removeConsultantSlot(consultantId: string, date: string, timeSlot: string): Promise<void>;
  getDoctor(id: string): Promise<Doctor | undefined>;
  getConsultantApplication(id: string): Promise<ConsultantApplication | undefined>;

  // Wallet operations
  createWalletTransaction(data: InsertWalletTransaction): Promise<WalletTransaction>;
  getUserWalletTransactions(userId: string, limit?: number): Promise<WalletTransaction[]>;
  getUserWalletBalance(userId: string): Promise<number>;

  // Advanced reschedule operations
  rescheduleBookingWithPaymentProcessing(originalBookingId: string, newBookingData: InsertBooking): Promise<{ newBooking: Booking; priceDifference: number; }>;
  getBookingById(id: string): Promise<Booking | undefined>;

  // Financial system operations
  getUserTransactions(userId: string): Promise<WalletTransaction[]>;
  getAllCommissionTransactions(): Promise<any[]>;
  getConsultantEarnings(consultantId: string): Promise<any>;
  createCommissionTransaction(data: any): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, data: Partial<User>): Promise<User> {
    // Filter out empty strings and convert them to null for email field
    const cleanData = { ...data };
    if (cleanData.email === '') {
      cleanData.email = null;
    }
    
    const [user] = await db
      .update(users)
      .set({ ...cleanData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserWallet(id: string, balance: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ walletBalance: balance.toString(), updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Mobile authentication operations
  async createOtpCode(otp: InsertOtpCode): Promise<OtpCode> {
    // First, mark any existing OTP codes for this phone as used
    await db
      .update(otpCodes)
      .set({ isUsed: true })
      .where(eq(otpCodes.phoneNumber, otp.phoneNumber));
    
    const [otpCode] = await db
      .insert(otpCodes)
      .values({
        phoneNumber: otp.phoneNumber,
        code: otp.code,
        expiresAt: otp.expiresAt,
      })
      .returning();
    return otpCode;
  }

  async verifyOtpCode(phoneNumber: string, code: string): Promise<boolean> {
    const [otpCode] = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.phoneNumber, phoneNumber),
          eq(otpCodes.code, code),
          eq(otpCodes.isUsed, false)
        )
      )
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (!otpCode || otpCode.expiresAt < new Date()) {
      return false;
    }

    // Mark the OTP as used
    await db
      .update(otpCodes)
      .set({ isUsed: true })
      .where(eq(otpCodes.id, otpCode.id));

    return true;
  }

  async deleteOtpCode(phoneNumber: string): Promise<void> {
    await db
      .delete(otpCodes)
      .where(eq(otpCodes.phoneNumber, phoneNumber));
  }

  async countRecentOtpRequests(phoneNumber: string, since: Date): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.phoneNumber, phoneNumber),
          sql`${otpCodes.createdAt} > ${since}`
        )
      );
    
    return Number(result[0]?.count || 0);
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.phoneNumber, phoneNumber));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async createUserWithPhone(userData: { 
    phoneNumber: string; 
    isVerified?: boolean; 
    userType?: 'client' | 'consultant';
    firstName?: string;
    lastName?: string;
    email?: string;
  }): Promise<User> {
    // Check if user already exists
    const existingUser = await this.getUserByPhone(userData.phoneNumber);
    if (existingUser) {
      return existingUser;
    }
    
    const [user] = await db
      .insert(users)
      .values({
        phoneNumber: userData.phoneNumber,
        isVerified: userData.isVerified || false,
        userType: userData.userType || 'client',
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        isApproved: userData.userType === 'client' ? true : false, // Clients are auto-approved
        approvalStatus: userData.userType === 'client' ? 'approved' : 'pending',
      })
      .returning();
    return user;
  }

  async createUser(userData: {
    phoneNumber: string;
    firstName: string;
    lastName: string;
    userType: 'client' | 'consultant';
    isApproved?: boolean;
    approvalStatus?: string;
  }): Promise<User> {
    // Check if user already exists
    const existingUser = await this.getUserByPhone(userData.phoneNumber);
    if (existingUser) {
      return existingUser;
    }
    
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        isVerified: true, // Demo users are verified
        isApproved: userData.isApproved ?? true,
        approvalStatus: userData.approvalStatus ?? 'approved',
      })
      .returning();
    return user;
  }

  async getUserByPhoneNumber(phoneNumber: string): Promise<User | undefined> {
    return this.getUserByPhone(phoneNumber);
  }

  async markUserAsVerified(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ isVerified: true, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Doctor operations
  async getDoctors(filters: {
    specialty?: string;
    isAvailable?: boolean;
    search?: string;
    day?: string;
    limit?: number;
    offset?: number;
    orderBy?: string;
  } = {}): Promise<DoctorWithUser[]> {
    const { specialty, isAvailable, search, day, limit = 20, offset = 0, orderBy } = filters;

    let query = db
      .select()
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id))
      .leftJoin(consultantApplications, eq(doctors.userId, consultantApplications.userId))
      .limit(limit)
      .offset(offset);

    const conditions = [];

    if (specialty) {
      // Search both doctor specialty field and consultant application specialties array
      conditions.push(
        or(
          eq(doctors.specialty, specialty as any),
          sql`${doctors.specialties}::text LIKE ${'%' + specialty + '%'}`,
          sql`${consultantApplications.specialties}::text LIKE ${'%' + specialty + '%'}`
        )
      );
    }

    if (isAvailable !== undefined) {
      conditions.push(eq(doctors.isAvailable, isAvailable));
    }

    if (search) {
      conditions.push(
        or(
          like(doctors.firstName, `%${search}%`),
          like(doctors.lastName, `%${search}%`),
          like(doctors.specialty, `%${search}%`),
          sql`${doctors.specialties}::text LIKE ${'%' + search + '%'}`
        )
      );
    }

    if (day && day !== 'all') {
      // Filter by available working hours for specific day
      // Parse availableHours JSON to check if doctor is available on requested day
      const dayMapping: {[key: string]: string} = {
        'saturday': 'saturday',
        'sunday': 'sunday', 
        'monday': 'monday',
        'tuesday': 'tuesday',
        'wednesday': 'wednesday',
        'thursday': 'thursday',
        'friday': 'friday',
        '0': 'saturday', // Numeric day mapping
        '1': 'sunday',
        '2': 'monday', 
        '3': 'tuesday',
        '4': 'wednesday',
        '5': 'thursday',
        '6': 'friday'
      };
      
      const mappedDay = dayMapping[day.toLowerCase()] || day.toLowerCase();
      
      // Check if doctor has schedule for the requested day
      conditions.push(
        and(
          sql`${doctors.availableHours} IS NOT NULL`,
          sql`(${doctors.availableHours}::jsonb -> 'schedule' ->> '${mappedDay}')::boolean = true`
        )
      );
    }

    // Only show active doctors who have set their schedule
    conditions.push(eq(doctors.isActive, true));
    conditions.push(eq(doctors.hasSetSchedule, true));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    let result;
    if (orderBy === 'rating') {
      result = await query.orderBy(desc(doctors.rating));
    } else {
      result = await query.orderBy(desc(doctors.createdAt));
    }

    const mappedResult = result.map(row => {
      const consultantApp = (row as any).consultant_applications;
      
      return {
        ...row.doctors,
        field: consultantApp?.field || '',
        specialties: consultantApp?.specialties || row.doctors.specialties || [],
        // Include profileImage from consultant_applications
        profileImageUrl: consultantApp?.profileImage || row.doctors.profileImageUrl,
        user: row.users || {
          id: '',
          firstName: row.doctors.firstName,
          lastName: row.doctors.lastName,
          phoneNumber: row.doctors.phoneNumber || '',
          email: row.doctors.email,
          profileImageUrl: consultantApp?.profileImage || row.doctors.profileImageUrl,
          userType: 'consultant' as const,
          phone: row.doctors.phoneNumber,
          dateOfBirth: null,
          gender: null,
          address: null,
          emergencyContact: null,
          mentalHealthHistory: null,
          currentConcerns: null,
          previousTherapy: null,
          bloodType: null,
          allergies: null,
          medications: null,
          medicalHistory: null,
          walletBalance: 0,
          isVerified: true,
          isApproved: true,
          approvalStatus: 'approved' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      };
    });

    return mappedResult;
  }

  async getDoctorById(id: string): Promise<DoctorWithUser | undefined> {
    const [result] = await db
      .select()
      .from(doctors)
      .innerJoin(users, eq(doctors.userId, users.id))
      .leftJoin(consultantApplications, eq(doctors.userId, consultantApplications.userId))
      .where(eq(doctors.id, id));

    if (!result) return undefined;

    const consultantApp = (result as any).consultant_applications;

    return {
      ...result.doctors,
      // Include profileImage from consultant_applications
      profileImageUrl: consultantApp?.profileImage || result.doctors.profileImageUrl,
      user: {
        ...result.users,
        profileImageUrl: consultantApp?.profileImage || result.users.profileImageUrl
      }
    };
  }

  async getDoctorByUserId(userId: string): Promise<Doctor | undefined> {
    const [doctor] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.userId, userId));
    return doctor;
  }

  async createDoctor(doctorData: InsertDoctor): Promise<Doctor> {
    const [doctor] = await db
      .insert(doctors)
      .values(doctorData)
      .returning();
    return doctor;
  }

  async updateDoctorAvailability(id: string, isAvailable: boolean): Promise<void> {
    await db
      .update(doctors)
      .set({ isAvailable, updatedAt: new Date() })
      .where(eq(doctors.id, id));
  }

  async updateDoctorScheduleStatus(userId: string, hasSetSchedule: boolean): Promise<void> {
    await db
      .update(doctors)
      .set({ hasSetSchedule, updatedAt: new Date() })
      .where(eq(doctors.userId, userId));
  }

  async updateDoctor(userId: string, updateData: Partial<Doctor>): Promise<void> {
    await db
      .update(doctors)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(doctors.userId, userId));
  }

  // Consultation operations
  async createConsultation(consultationData: InsertConsultation): Promise<Consultation> {
    const [consultation] = await db
      .insert(consultations)
      .values(consultationData)
      .returning();
    return consultation;
  }

  async getConsultationById(id: string): Promise<ConsultationWithDetails | undefined> {
    // This is a simplified version - in reality we'd need proper joins
    const [consultation] = await db
      .select()
      .from(consultations)
      .where(eq(consultations.id, id));

    if (!consultation) return undefined;

    const [patient] = await db
      .select()
      .from(users)
      .where(eq(users.id, consultation.patientId));

    const [doctor] = await db
      .select()
      .from(doctors)
      .innerJoin(users, eq(doctors.userId, users.id))
      .where(eq(doctors.id, consultation.doctorId));

    if (!patient || !doctor) return undefined;

    return {
      ...consultation,
      patient,
      doctor: {
        ...doctor.doctors,
        user: doctor.users
      }
    };
  }

  async getUserConsultations(userId: string, limit = 20): Promise<ConsultationWithDetails[]> {
    const userConsultations = await db
      .select()
      .from(consultations)
      .where(eq(consultations.patientId, userId))
      .orderBy(desc(consultations.createdAt))
      .limit(limit);

    // For simplicity, return empty array of properly typed consultations
    return [];
  }

  async getDoctorConsultations(doctorId: string, limit = 20): Promise<ConsultationWithDetails[]> {
    const doctorConsultations = await db
      .select()
      .from(consultations)
      .where(eq(consultations.doctorId, doctorId))
      .orderBy(desc(consultations.createdAt))
      .limit(limit);

    // For simplicity, return empty array of properly typed consultations
    return [];
  }

  async updateConsultationStatus(id: string, status: string, notes?: string): Promise<void> {
    const updateData: any = { status, updatedAt: new Date() };
    if (notes) updateData.notes = notes;
    if (status === 'in_progress') updateData.startedAt = new Date();
    if (status === 'completed') updateData.endedAt = new Date();

    await db
      .update(consultations)
      .set(updateData)
      .where(eq(consultations.id, id));
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(messageData)
      .returning();
    return message;
  }

  async getConsultationMessages(consultationId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.consultationId, consultationId))
      .orderBy(messages.createdAt);
  }

  async markMessagesAsRead(consultationId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.consultationId, consultationId),
          eq(messages.senderId, userId)
        )
      );
  }

  // Resource operations (psychology materials)
  async getResources(filters: {
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<Resource[]> {
    const { search, category, limit = 20, offset = 0 } = filters;

    let query = db.select().from(resources).limit(limit).offset(offset);

    const conditions = [];

    if (search) {
      conditions.push(
        or(
          like(resources.title, `%${search}%`),
          like(resources.description, `%${search}%`),
          like(resources.tags, `%${search}%`)
        )
      );
    }

    if (category) {
      conditions.push(eq(resources.category, category));
    }

    // Only show public resources by default
    conditions.push(eq(resources.isPublic, true));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query.orderBy(resources.createdAt);
  }

  async getResourceById(id: string): Promise<Resource | undefined> {
    const [resource] = await db
      .select()
      .from(resources)
      .where(eq(resources.id, id));
    return resource;
  }

  async createResource(resourceData: InsertResource): Promise<Resource> {
    const [resource] = await db
      .insert(resources)
      .values(resourceData)
      .returning();
    return resource;
  }

  // Consultant application operations
  async createConsultantApplication(applicationData: InsertConsultantApplication): Promise<ConsultantApplication> {
    const [application] = await db
      .insert(consultantApplications)
      .values(applicationData)
      .returning();
    return application;
  }

  async getConsultantApplications(status?: string): Promise<ConsultantApplication[]> {
    let query = db.select().from(consultantApplications);
    
    if (status) {
      query = query.where(eq(consultantApplications.status, status)) as any;
    }
    
    return await query.orderBy(desc(consultantApplications.createdAt));
  }

  async updateConsultantApplicationStatus(id: string, status: string, notes?: string): Promise<void> {
    const updateData: any = { 
      status, 
      reviewDate: new Date(),
      updatedAt: new Date()
    };
    
    if (notes) {
      updateData.reviewNotes = notes;
    }

    await db
      .update(consultantApplications)
      .set(updateData)
      .where(eq(consultantApplications.id, id));

    // If approved, create a doctor record for the consultant
    if (status === 'approved') {
      const [application] = await db
        .select()
        .from(consultantApplications)
        .where(eq(consultantApplications.id, id));

      if (application) {
        await this.createDoctorFromApplication(application);
      }
    }
  }

  async createDoctorFromApplication(application: ConsultantApplication): Promise<void> {
    // Check if doctor already exists for this user
    const [existingDoctor] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.userId, application.userId));

    if (existingDoctor) {
      // Update existing doctor record
      await db
        .update(doctors)
        .set({
          firstName: application.firstName,
          lastName: application.lastName,
          phoneNumber: application.phoneNumber,
          email: application.email,
          university: application.university,
          degree: application.lastDegree,
          specialties: application.specialties,
          isAvailable: true,
          updatedAt: new Date()
        })
        .where(eq(doctors.id, existingDoctor.id));
    } else {
      // Create new doctor record
      await db
        .insert(doctors)
        .values({
          userId: application.userId,
          firstName: application.firstName,
          lastName: application.lastName,
          phoneNumber: application.phoneNumber,
          email: application.email,
          specialty: 'psychology', // Use correct enum value from database
          licenseNumber: application.licenseNumber || `LIC-${Date.now()}`,
          yearsOfExperience: parseInt(application.workExperienceYears) || 5,
          university: application.university,
          degree: application.lastDegree,
          consultationFee: '500000', // Default 500k tomans
          rating: '4.5',
          totalReviews: 0,
          totalSessions: 0,
          responseTime: '2.4 ساعت',
          successRate: '94%',
          isAvailable: true,
          isActive: true,
          specialties: application.specialties,
          bio: application.biography
        });
    }
  }

  async getConsultantApplicationByUserId(userId: string): Promise<ConsultantApplication | undefined> {
    const [application] = await db
      .select()
      .from(consultantApplications)
      .where(eq(consultantApplications.userId, userId))
      .orderBy(desc(consultantApplications.createdAt))
      .limit(1);
    return application;
  }

  // Update consultant application data (for profile editing)
  async updateConsultantApplication(applicationId: string, updatedData: Partial<ConsultantApplication>): Promise<void> {
    await db
      .update(consultantApplications)
      .set({
        ...updatedData,
        updatedAt: new Date()
      })
      .where(eq(consultantApplications.id, applicationId));
  }

  // Progress tracking operations
  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId));
    return progress;
  }

  async createUserProgress(progressData: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values(progressData)
      .returning();
    return progress;
  }

  async updateUserProgress(userId: string, progressData: Partial<UserProgress>): Promise<UserProgress> {
    const [progress] = await db
      .update(userProgress)
      .set({ ...progressData, updatedAt: new Date() })
      .where(eq(userProgress.userId, userId))
      .returning();
    return progress;
  }

  // Milestone operations
  async getMilestones(): Promise<Milestone[]> {
    return await db
      .select()
      .from(milestones)
      .where(eq(milestones.isActive, true))
      .orderBy(milestones.requiredValue);
  }

  async createMilestone(milestoneData: InsertMilestone): Promise<Milestone> {
    const [milestone] = await db
      .insert(milestones)
      .values(milestoneData)
      .returning();
    return milestone;
  }

  async getUserMilestones(userId: string): Promise<(UserMilestone & { milestone: Milestone })[]> {
    const results = await db
      .select({
        userMilestone: userMilestones,
        milestone: milestones
      })
      .from(userMilestones)
      .innerJoin(milestones, eq(userMilestones.milestoneId, milestones.id))
      .where(eq(userMilestones.userId, userId))
      .orderBy(desc(userMilestones.unlockedAt));
    
    return results.map(result => ({
      ...result.userMilestone,
      milestone: result.milestone
    }));
  }

  async unlockMilestone(userId: string, milestoneId: string): Promise<UserMilestone> {
    const [userMilestone] = await db
      .insert(userMilestones)
      .values({ userId, milestoneId })
      .returning();
    return userMilestone;
  }

  async markMilestoneViewed(userId: string, milestoneId: string): Promise<void> {
    await db
      .update(userMilestones)
      .set({ isViewed: true })
      .where(and(
        eq(userMilestones.userId, userId),
        eq(userMilestones.milestoneId, milestoneId)
      ));
  }

  // Mood tracking operations
  async createMoodEntry(moodData: InsertMoodEntry): Promise<MoodEntry> {
    const [moodEntry] = await db
      .insert(moodEntries)
      .values(moodData)
      .returning();
    return moodEntry;
  }

  async getUserMoodEntries(userId: string, limit: number = 30): Promise<MoodEntry[]> {
    return await db
      .select()
      .from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.createdAt))
      .limit(limit);
  }

  // Journal operations
  async createJournalEntry(journalData: InsertJournalEntry): Promise<JournalEntry> {
    const [journalEntry] = await db
      .insert(journalEntries)
      .values(journalData)
      .returning();
    return journalEntry;
  }

  async getUserJournalEntries(userId: string, limit: number = 20): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(limit);
  }

  async updateJournalEntry(id: string, journalData: Partial<JournalEntry>): Promise<JournalEntry> {
    const [journalEntry] = await db
      .update(journalEntries)
      .set({ ...journalData, updatedAt: new Date() })
      .where(eq(journalEntries.id, id))
      .returning();
    return journalEntry;
  }

  // New consultant detail system methods implementation
  async getPricingSettings(): Promise<PricingSettings | undefined> {
    const [settings] = await db.select().from(pricingSettings).limit(1);
    return settings;
  }

  async updatePricingSettings(data: InsertPricingSettings): Promise<PricingSettings> {
    // First try to update existing settings
    const existing = await this.getPricingSettings();
    if (existing) {
      const [updated] = await db
        .update(pricingSettings)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(pricingSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new settings
      const [created] = await db.insert(pricingSettings).values(data).returning();
      return created;
    }
  }

  async getConsultantAvailableSlots(consultantId: string): Promise<ConsultantSlot[]> {
    // First, check if consultantId is a doctor ID and get the corresponding user ID
    const [doctor] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, consultantId))
      .limit(1);

    // If doctor found, use the user ID, otherwise use the consultantId as is (might be user ID already)
    const actualConsultantId = doctor?.userId || consultantId;
    const doctorRecord = doctor || await db.select().from(doctors).where(eq(doctors.userId, actualConsultantId)).limit(1).then(rows => rows[0]);

    if (!doctorRecord) {
      console.log('Doctor record not found for consultant:', actualConsultantId);
      return [];
    }

    const generatedSlots: ConsultantSlot[] = [];
    const today = new Date();
    const endDate = new Date();
    endDate.setDate(today.getDate() + 30); // Next 30 days

    // Day mapping for schedule filtering
    const dayMapping = {
      'saturday': 6,
      'sunday': 0,
      'monday': 1,
      'tuesday': 2,
      'wednesday': 3,
      'thursday': 4,
      'friday': 5
    };

    let scheduleData;
    let useCustomSchedule = false;

    // Try to parse custom schedule
    if (doctorRecord.availableHours) {
      try {
        scheduleData = typeof doctorRecord.availableHours === 'string' 
          ? JSON.parse(doctorRecord.availableHours) 
          : doctorRecord.availableHours;
        
        if (scheduleData?.schedule && scheduleData?.timeSlots) {
          useCustomSchedule = true;
          console.log(`Using custom schedule for consultant ${actualConsultantId}`);
        }
      } catch (error) {
        console.error('Error parsing schedule data:', error);
      }
    }

    // If no custom schedule, use default schedule
    if (!useCustomSchedule) {
      console.log(`Using default schedule for consultant ${actualConsultantId}`);
      scheduleData = {
        schedule: {
          saturday: true,
          sunday: true,
          monday: true,
          tuesday: true,
          wednesday: true,
          thursday: false,
          friday: false
        },
        timeSlots: {
          saturday: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'],
          sunday: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'],
          monday: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'],
          tuesday: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'],
          wednesday: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30']
        }
      };
    }

    // Generate slots based on schedule
    for (let date = new Date(today); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dayOfWeek = date.getDay();
      const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === dayOfWeek);
      
      // Check if this day is active in consultant's schedule
      if (dayName && scheduleData.schedule[dayName] === true && scheduleData.timeSlots[dayName]) {
        // Add all time slots for this day
        for (const timeSlot of scheduleData.timeSlots[dayName]) {
          generatedSlots.push({
            id: `generated-${actualConsultantId}-${date.toISOString().split('T')[0]}-${timeSlot}`,
            consultantId: actualConsultantId,
            date: date.toISOString().split('T')[0],
            timeSlot: timeSlot,
            isAvailable: true,
            createdAt: new Date(),
            updatedAt: new Date()
          } as ConsultantSlot);
        }
      }
    }

    console.log(`Generated ${generatedSlots.length} slots for consultant ${actualConsultantId} using ${useCustomSchedule ? 'custom' : 'default'} schedule`);
    return generatedSlots;
  }

  async getConsultantReviews(consultantId: string): Promise<ConsultantReview[]> {
    return db
      .select()
      .from(consultantReviews)
      .where(eq(consultantReviews.consultantId, consultantId))
      .orderBy(consultantReviews.createdAt);
  }

  async createBooking(data: InsertBooking): Promise<Booking> {
    const [booking] = await db.insert(bookings).values({
      ...data,
      paymentStatus: 'paid', // Mock payment is always successful
      status: 'confirmed'
    }).returning();
    return booking;
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(or(eq(bookings.clientId, userId), eq(bookings.consultantId, userId)))
      .orderBy(desc(bookings.createdAt));
  }

  async getAllBookings(): Promise<Booking[]> {
    const allBookings = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt));
    
    return allBookings;
  }

  async getConsultantBookingsForSlot(consultantId: string, date: string, timeSlot: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.consultantId, consultantId),
          eq(bookings.date, date),
          eq(bookings.timeSlot, timeSlot),
          not(eq(bookings.status, 'cancelled')) // Exclude cancelled bookings
        )
      );
  }

  async getAllClients(): Promise<User[]> {
    const clients = await db
      .select()
      .from(users)
      .where(eq(users.userType, 'client'))
      .orderBy(desc(users.createdAt));
    
    return clients;
  }

  async getAllConsultants(): Promise<Doctor[]> {
    const consultants = await db
      .select()
      .from(doctors)
      .orderBy(desc(doctors.createdAt));
    
    return consultants;
  }

  async getAllTransactions(): Promise<any[]> {
    // For now return mock transaction data since we don't have a transactions table
    // This would be replaced with actual transaction queries when implemented
    return [
      {
        id: '1',
        amount: 500000,
        type: 'payment',
        status: 'completed',
        createdAt: new Date()
      },
      {
        id: '2', 
        amount: 400000,
        type: 'payment',
        status: 'completed',
        createdAt: new Date()
      },
      {
        id: '3',
        amount: 50000,
        type: 'refund',
        status: 'completed',
        createdAt: new Date()
      },
      {
        id: '4',
        amount: 300000,
        type: 'settlement',
        status: 'pending',
        createdAt: new Date()
      }
    ];
  }

  async toggleUserStatus(userId: string, isActive: boolean): Promise<void> {
    await db
      .update(users)
      .set({ updatedAt: new Date() } as any)
      .where(eq(users.id, userId));
  }

  async deleteUser(userId: string): Promise<void> {
    // First delete related records to avoid foreign key constraint violations
    try {
      // Delete user progress records
      try {
        await db
          .delete(userProgress)
          .where(eq(userProgress.userId, userId));
      } catch (error) {
        console.log('No user progress to delete');
      }
      
      // Delete user bookings (as client)
      await db
        .delete(bookings)
        .where(eq(bookings.clientId, userId));
      
      // Delete user bookings (as consultant)  
      await db
        .delete(bookings)
        .where(eq(bookings.consultantId, userId));
      
      // Finally delete the user
      await db
        .delete(users)
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error deleting user with related records:', error);
      throw error;
    }
  }

  async toggleConsultantStatus(consultantId: string, isActive: boolean): Promise<void> {
    await db
      .update(doctors)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(doctors.id, consultantId));
  }

  async deleteConsultant(consultantId: string): Promise<void> {
    try {
      // First delete related bookings
      await db
        .delete(bookings)
        .where(eq(bookings.consultantId, consultantId));
      
      // Delete consultant applications if any
      await db
        .delete(consultantApplications)
        .where(eq(consultantApplications.userId, consultantId));
      
      // Finally delete the consultant
      await db
        .delete(doctors)
        .where(eq(doctors.id, consultantId));
    } catch (error) {
      console.error('Error deleting consultant with related records:', error);
      throw error;
    }
  }

  async saveAdminSettings(settings: {
    videoPricing: number;
    audioPricing: number;
    textPricing: number;
    systemCommission: number;
  }): Promise<void> {
    try {
      // Check if settings already exist
      const existingSettings = await this.getSystemSettings();
      
      if (existingSettings) {
        // Update existing settings
        await db.update(systemSettings)
          .set({
            videoPricing: settings.videoPricing,
            audioPricing: settings.audioPricing,
            textPricing: settings.textPricing,
            systemCommission: settings.systemCommission,
            updatedAt: new Date()
          })
          .where(eq(systemSettings.id, existingSettings.id));
      } else {
        // Create new settings
        await db.insert(systemSettings)
          .values({
            videoPricing: settings.videoPricing,
            audioPricing: settings.audioPricing,
            textPricing: settings.textPricing,
            systemCommission: settings.systemCommission
          });
      }
      
      console.log('Admin settings saved to database:', settings);
    } catch (error) {
      console.error('Error saving admin settings:', error);
      throw error;
    }
  }

  async getSystemSettings(): Promise<SystemSettings | null> {
    try {
      const settings = await db.select().from(systemSettings).limit(1);
      return settings[0] || null;
    } catch (error) {
      console.error('Error fetching system settings:', error);
      return null;
    }
  }

  async getAllArticles(): Promise<any[]> {
    // Articles data matching the homepage health magazine section
    return [
      {
        id: '1',
        title: 'خواب‌ها و پراکنی‌های مفید رشد',
        author: 'دکتر مهرگان',
        category: 'سلامت روان',
        imageUrl: '/images/article-1.jpg',
        summary: 'نکاتی درباره اهمیت خواب و تأثیر آن بر رشد و سلامت روان',
        content: 'محتوای کامل مقاله درباره خواب و تأثیرات آن...',
        isPublished: true,
        publishedAt: new Date('2024-08-15'),
        views: 1250,
        readTime: '5 دقیقه',
        tags: ['خواب', 'سلامت روان', 'رشد'],
        createdAt: new Date('2024-08-15'),
        updatedAt: new Date('2024-08-15')
      },
      {
        id: '2',
        title: 'آیا کاهش وزن با دشان مطرح است؟',
        author: 'دکتر حسینی',
        category: 'تغذیه',
        imageUrl: '/images/article-2.jpg',
        summary: 'نکات مهم درباره کاهش وزن سالم و پایدار',
        content: 'روش‌های علمی و اصولی برای کاهش وزن...',
        isPublished: true,
        publishedAt: new Date('2024-08-10'),
        views: 890,
        readTime: '7 دقیقه',
        tags: ['کاهش وزن', 'تغذیه', 'سلامتی'],
        createdAt: new Date('2024-08-10'),
        updatedAt: new Date('2024-08-12')
      },
      {
        id: '3',
        title: 'کاربرد عملکرد استرس در سال',
        author: 'دکتر احمدی',
        category: 'روانشناسی',
        imageUrl: '/images/article-3.jpg',
        summary: 'مدیریت استرس و راهکارهای مؤثر برای کنترل آن',
        content: 'تکنیک‌های علمی برای مدیریت استرس روزانه...',
        isPublished: true,
        publishedAt: new Date('2024-08-05'),
        views: 1680,
        readTime: '6 دقیقه',
        tags: ['استرس', 'روانشناسی', 'مدیریت'],
        createdAt: new Date('2024-08-05'),
        updatedAt: new Date('2024-08-05')
      },
      {
        id: '4',
        title: 'مشکوره یاسایه',
        author: 'دکتر کریمی',
        category: 'درمان',
        imageUrl: '/images/article-4.jpg',
        summary: 'روش‌های نوین درمان و مشاوره تخصصی',
        content: 'معرفی روش‌های جدید مشاوره و درمان...',
        isPublished: false,
        publishedAt: null,
        views: 0,
        readTime: '4 دقیقه',
        tags: ['درمان', 'مشاوره', 'روانشناسی'],
        createdAt: new Date('2024-08-01'),
        updatedAt: new Date('2024-08-03')
      }
    ];
  }

  async deleteArticle(articleId: string): Promise<void> {
    // For now just log - would delete from actual articles table
    console.log('Article deleted:', articleId);
  }

  async getAllComments(): Promise<any[]> {
    // User reviews data matching the homepage testimonials section
    return [
      {
        id: '1',
        content: 'دراپ‌واقعه آمیختی است. ساختار آمیخته است. سبد آسمان شده و تحویل هم مربوط است.',
        authorName: 'رها موسوی',
        authorEmail: 'raha.mousavi@example.com',
        authorProfile: '/images/profile-1.jpg',
        rating: 5,
        position: 'کارآفرین',
        status: 'approved',
        isHomepageVisible: true,
        serviceType: 'مشاوره روانشناسی',
        createdAt: new Date('2024-08-20'),
        updatedAt: new Date('2024-08-20')
      },
      {
        id: '2',
        content: 'پزشکان بسیار متخصص و با تجربه هستند جهت در ساعات شب هم میتونم مشاوره بگیرم عالی است.',
        authorName: 'محمد رضایی',
        authorEmail: 'mohammad.rezaei@example.com',
        authorProfile: '/images/profile-2.jpg',
        rating: 5,
        position: 'کارمند',
        status: 'approved',
        isHomepageVisible: true,
        serviceType: 'مشاوره تلفنی',
        createdAt: new Date('2024-08-18'),
        updatedAt: new Date('2024-08-18')
      },
      {
        id: '3',
        content: 'سرویس فوق‌العاده‌ای است. توانستم در کمترین زمان با یکدرماگر کده و مشکلم حل شد بسیار راضیم و میرم.',
        authorName: 'فاطمه احمدی',
        authorEmail: 'fatemeh.ahmadi@example.com',
        authorProfile: '/images/profile-3.jpg',
        rating: 5,
        position: 'کارآفرین',
        status: 'approved',
        isHomepageVisible: true,
        serviceType: 'ویدیو کال',
        createdAt: new Date('2024-08-15'),
        updatedAt: new Date('2024-08-15')
      },
      {
        id: '4',
        content: 'تجربه خوبی نداشتم. پاسخگویی ضعیف بود.',
        authorName: 'علی کریمی',
        authorEmail: 'ali.karimi@example.com',
        authorProfile: '/images/profile-4.jpg',
        rating: 2,
        position: 'دانشجو',
        status: 'pending',
        isHomepageVisible: false,
        serviceType: 'چت آنلاین',
        createdAt: new Date('2024-08-10'),
        updatedAt: new Date('2024-08-10')
      },
      {
        id: '5',
        content: 'نظر نامناسب و غیرقابل قبول',
        authorName: 'کاربر ناشناس',
        authorEmail: 'spam@example.com',
        authorProfile: null,
        rating: 1,
        position: '',
        status: 'rejected',
        isHomepageVisible: false,
        serviceType: '',
        createdAt: new Date('2024-08-05'),
        updatedAt: new Date('2024-08-06')
      }
    ];
  }

  async deleteComment(commentId: string): Promise<void> {
    // For now just log - would delete from actual comments table
    console.log('Comment deleted:', commentId);
  }

  async updateCommentStatus(commentId: string, status: string): Promise<void> {
    // For now just log - would update actual comment status
    console.log('Comment status updated:', commentId, status);
  }

  async updateArticleStatus(articleId: string, isPublished: boolean): Promise<void> {
    // For now just log - would update actual article status
    console.log('Article status updated:', articleId, isPublished);
  }

  async updateCommentHomepageVisibility(commentId: string, isHomepageVisible: boolean): Promise<void> {
    // For now just log - would update actual comment homepage visibility
    console.log('Comment homepage visibility updated:', commentId, isHomepageVisible);
  }

  async getBookingById(id: string): Promise<Booking | undefined> {
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, id));
    return booking;
  }

  async cancelBooking(id: string, reason: string): Promise<Booking> {
    // First get the booking details to process refund
    const booking = await this.getBookingById(id);
    if (!booking) {
      throw new Error('Booking not found');
    }

    // Cancel the booking
    const [cancelledBooking] = await db
      .update(bookings)
      .set({
        status: 'cancelled',
        cancelledReason: reason,
        updatedAt: new Date()
      })
      .where(eq(bookings.id, id))
      .returning();

    // Process refund to user's wallet
    const refundAmount = booking.paidAmount ? parseInt(booking.paidAmount) : booking.price;
    if (refundAmount > 0) {
      // Add refund to client's wallet
      await this.createWalletTransaction({
        userId: booking.clientId,
        type: 'reschedule_refund', // Using existing enum value for refund
        amount: refundAmount.toString(),
        description: `بازگشت وجه بابت لغو نوبت - ${reason}`,
        relatedBookingId: id
      });

      // Update user's wallet balance
      const currentBalance = await this.getUserWalletBalance(booking.clientId);
      await this.updateUserWallet(booking.clientId, currentBalance + refundAmount);

      console.log(`💰 Refund processed: ${refundAmount} added to user ${booking.clientId} wallet for cancelled booking ${id}`);
    }

    return cancelledBooking;
  }

  async rescheduleBooking(originalId: string, newData: { date: string; timeSlot: string }): Promise<Booking> {
    // Create new booking with rescheduled reference
    const originalBooking = await this.getBookingById(originalId);
    if (!originalBooking) {
      throw new Error('Original booking not found');
    }

    // Cancel original booking
    await this.cancelBooking(originalId, 'Rescheduled by user');

    // Create new booking
    const [newBooking] = await db.insert(bookings).values({
      clientId: originalBooking.clientId,
      consultantId: originalBooking.consultantId,
      consultationType: originalBooking.consultationType,
      date: newData.date,
      timeSlot: newData.timeSlot,
      price: originalBooking.price,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentIntentId: originalBooking.paymentIntentId,
      rescheduledFromId: originalId
    }).returning();

    return newBooking;
  }

  async startCall(bookingId: string): Promise<Booking> {
    const [booking] = await db
      .update(bookings)
      .set({
        callStartedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(bookings.id, bookingId))
      .returning();
    return booking;
  }

  async endCall(bookingId: string): Promise<Booking> {
    const [booking] = await db
      .update(bookings)
      .set({
        callEndedAt: new Date(),
        status: 'completed',
        updatedAt: new Date()
      })
      .where(eq(bookings.id, bookingId))
      .returning();
    return booking;
  }

  async removeConsultantSlot(consultantId: string, date: string, timeSlot: string): Promise<void> {
    await db
      .update(consultantSlots)
      .set({ isAvailable: false })
      .where(
        and(
          eq(consultantSlots.consultantId, consultantId),
          eq(consultantSlots.date, date),
          eq(consultantSlots.timeSlot, timeSlot)
        )
      );
  }

  async getDoctor(id: string): Promise<Doctor | undefined> {
    const [result] = await db
      .select()
      .from(doctors)
      .leftJoin(consultantApplications, eq(doctors.userId, consultantApplications.userId))
      .where(eq(doctors.id, id));
    
    if (!result) return undefined;
    
    const consultantApp = (result as any).consultant_applications;
    
    return {
      ...result.doctors,
      // Include profileImage from consultant_applications  
      profileImageUrl: consultantApp?.profileImage || result.doctors.profileImageUrl
    };
  }

  async getConsultantApplication(id: string): Promise<ConsultantApplication | undefined> {
    const [application] = await db.select().from(consultantApplications).where(eq(consultantApplications.id, id));
    return application;
  }

  async getConsultantBookings(consultantId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.consultantId, consultantId))
      .orderBy(desc(bookings.createdAt));
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking> {
    const [booking] = await db
      .update(bookings)
      .set({
        status: status as any,
        updatedAt: new Date()
      })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  // Wallet operations
  async createWalletTransaction(data: InsertWalletTransaction): Promise<WalletTransaction> {
    const [transaction] = await db
      .insert(walletTransactions)
      .values(data)
      .returning();
    return transaction;
  }

  async getUserWalletTransactions(userId: string, limit = 50): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(limit);
  }

  async getUserWalletBalance(userId: string): Promise<number> {
    const [user] = await db
      .select({ walletBalance: users.walletBalance })
      .from(users)
      .where(eq(users.id, userId));
    return user ? parseFloat(user.walletBalance || '0') : 0;
  }

  // Advanced reschedule with payment processing
  async rescheduleBookingWithPaymentProcessing(
    originalBookingId: string,
    newBookingData: InsertBooking
  ): Promise<{ newBooking: Booking; priceDifference: number; }> {
    // Get original booking
    const [originalBooking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, originalBookingId));
    
    if (!originalBooking) {
      throw new Error('نوبت اصلی یافت نشد');
    }

    const originalPrice = originalBooking.price;
    const newPrice = newBookingData.price;
    const priceDifference = newPrice - originalPrice;
    const userId = originalBooking.clientId;

    // Create new booking
    const [newBooking] = await db
      .insert(bookings)
      .values({
        ...newBookingData,
        rescheduledFromId: originalBookingId,
      })
      .returning();

    // Update original booking status and link to new booking
    await db
      .update(bookings)
      .set({
        status: 'rescheduled',
        replacedByBookingId: newBooking.id,
        updatedAt: new Date()
      })
      .where(eq(bookings.id, originalBookingId));

    // Handle payment difference
    if (priceDifference > 0) {
      // New appointment is more expensive - need to charge difference
      const currentBalance = await this.getUserWalletBalance(userId);
      
      if (currentBalance >= priceDifference) {
        // Use wallet balance
        const newBalance = currentBalance - priceDifference;
        await this.updateUserWallet(userId, newBalance);
        
        // Record transaction
        await this.createWalletTransaction({
          userId,
          amount: (-priceDifference).toString(),
          type: 'reschedule_charge',
          bookingId: newBooking.id,
          description: `کسر هزینه تغییر نوبت - تفاوت قیمت ${priceDifference.toLocaleString()} تومان`
        });
      }
      // If insufficient balance, payment will be handled in frontend with Stripe
    } else if (priceDifference < 0) {
      // New appointment is cheaper - refund difference to wallet
      const refundAmount = Math.abs(priceDifference);
      const currentBalance = await this.getUserWalletBalance(userId);
      const newBalance = currentBalance + refundAmount;
      
      await this.updateUserWallet(userId, newBalance);
      
      // Record transaction
      await this.createWalletTransaction({
        userId,
        amount: refundAmount.toString(),
        type: 'reschedule_refund',
        bookingId: newBooking.id,
        description: `بازگشت هزینه تغییر نوبت - ${refundAmount.toLocaleString()} تومان به کیف پول شما اضافه شد`
      });
    }

    return { newBooking, priceDifference };
  }

  // Financial system operations implementation
  async getUserTransactions(userId: string): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt));
  }

  async getAllCommissionTransactions(): Promise<any[]> {
    const query = `
      SELECT 
        ct.*,
        u_client.first_name as client_first_name,
        u_client.last_name as client_last_name,
        u_consultant.first_name as consultant_first_name,
        u_consultant.last_name as consultant_last_name,
        b.date as booking_date,
        b.time_slot as booking_time
      FROM commission_transactions ct
      JOIN users u_client ON ct.client_id = u_client.id
      JOIN users u_consultant ON ct.consultant_id = u_consultant.id
      JOIN bookings b ON ct.booking_id = b.id
      ORDER BY ct.created_at DESC
    `;
    
    const result = await db.execute(query as any);
    return result.rows as any[];
  }

  async getConsultantEarnings(consultantId: string): Promise<any> {
    // Get total earnings from commissions
    const commissionQuery = `
      SELECT 
        COUNT(*) as total_sessions,
        SUM(consultant_amount) as total_earnings,
        SUM(commission_amount) as total_commissions
      FROM commission_transactions
      WHERE consultant_id = $1
    `;
    
    const commissionResult = await db.execute(commissionQuery as any, [consultantId]);
    const earnings = commissionResult.rows[0] as any;
    
    // Get recent transactions
    const transactionsQuery = `
      SELECT 
        ct.*,
        u_client.first_name as client_first_name,
        u_client.last_name as client_last_name,
        b.date as booking_date,
        b.time_slot as booking_time
      FROM commission_transactions ct
      JOIN users u_client ON ct.client_id = u_client.id
      JOIN bookings b ON ct.booking_id = b.id
      WHERE ct.consultant_id = $1
      ORDER BY ct.created_at DESC
      LIMIT 10
    `;
    
    const transactionsResult = await db.execute(transactionsQuery as any, [consultantId]);
    const recentTransactions = transactionsResult.rows;

    return {
      totalSessions: parseInt(earnings.total_sessions) || 0,
      totalEarnings: parseFloat(earnings.total_earnings) || 0,
      totalCommissions: parseFloat(earnings.total_commissions) || 0,
      recentTransactions
    };
  }

  async createCommissionTransaction(data: any): Promise<any> {
    const [transaction] = await db
      .insert(commissionTransactions)
      .values({
        bookingId: data.bookingId,
        consultantId: data.consultantId,
        clientId: data.clientId,
        totalAmount: data.totalAmount.toString(),
        commissionRate: data.commissionRate,
        commissionAmount: data.commissionAmount.toString(),
        consultantAmount: data.consultantAmount.toString(),
        description: data.description
      })
      .returning();
    
    return transaction;
  }
}

export const storage = new DatabaseStorage();