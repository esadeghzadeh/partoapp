import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User types enum
export const userTypeEnum = pgEnum('user_type', ['client', 'consultant']);

// User storage table with mobile authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number", { length: 20 }).unique().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: varchar("user_type").notNull().default('client'),
  phone: varchar("phone"),
  dateOfBirth: timestamp("date_of_birth"),
  gender: varchar("gender", { length: 10 }),
  address: text("address"),
  emergencyContact: varchar("emergency_contact"),
  bloodType: varchar("blood_type", { length: 5 }),
  allergies: text("allergies"),
  medications: text("medications"),
  medicalHistory: text("medical_history"),
  mentalHealthHistory: text("mental_health_history"),
  currentConcerns: text("current_concerns"),
  previousTherapy: text("previous_therapy"),
  isVerified: boolean("is_verified").default(false),
  isApproved: boolean("is_approved").default(false), // For consultant approval
  approvalStatus: varchar("approval_status").default('pending'), // pending, approved, rejected
  walletBalance: text("wallet_balance").default('0.00'), // کیف پول کاربر
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OTP verification table
export const otpCodes = pgTable("otp_codes", {
  id: serial("id").primaryKey(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  code: varchar("code", { length: 10 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  isUsed: boolean("is_used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const specialtyEnum = pgEnum('specialty', [
  'cardiology',
  'internal_medicine',
  'pediatrics',
  'gynecology',
  'orthopedics',
  'psychology',
  'psychiatry',
  'dermatology',
  'neurology',
  'oncology',
  'urology',
  'ophthalmology',
  'ent',
  'general_practice'
]);

// Consultant applications table for registration approval
export const consultantApplications = pgTable("consultant_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  
  // Personal Information
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  nationalId: varchar("national_id").notNull(),
  birthDate: varchar("birth_date").notNull(),
  phoneNumber: varchar("phone_number").notNull(),
  homePhone: varchar("home_phone"),
  officePhone: varchar("office_phone"),
  email: varchar("email").notNull(),
  homeAddress: text("home_address"),
  officeAddress: text("office_address"),
  biography: text("biography"),
  
  // Document uploads
  nationalIdCardUrl: varchar("national_id_card_url"),
  birthCertificateUrl: varchar("birth_certificate_url"),
  identityDocuments: text("identity_documents").array(),
  
  // Education Information
  field: varchar("field").notNull(),
  lastDegree: varchar("last_degree").notNull(),
  graduationYear: varchar("graduation_year").notNull(),
  university: varchar("university").notNull(),
  educationDocumentsUrls: text("education_documents_urls").array(),
  
  // Additional Certificates and Specializations
  additionalCertificates: jsonb("additional_certificates"),
  certificates: text("certificates").array(),
  educationDocuments: text("education_documents").array(),
  
  // Psychology Organization Membership
  psychologyOrgMember: boolean("psychology_org_member").default(false),
  psychologyOrgNumber: varchar("psychology_org_number"),
  
  // Work Experience
  workExperienceYears: varchar("work_experience_years").notNull(),
  workDescription: text("work_description"),
  
  // Specialties
  specialties: text("specialties").array().notNull(),
  
  // Legacy fields (keeping for compatibility)
  specialization: varchar("specialization"), // For compatibility
  degree: varchar("degree"),
  workExperience: varchar("work_experience"),
  licenseNumber: varchar("license_number"),
  bio: text("bio"),
  profileImage: text("profile_image"), // Changed to text to support base64 strings
  
  // Application status
  status: varchar("status").default('pending'), // pending, approved, rejected
  submissionDate: timestamp("submission_date").defaultNow(),
  reviewDate: timestamp("review_date"),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const doctors = pgTable("doctors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  phoneNumber: varchar("phone_number"),
  email: varchar("email"),
  specialty: specialtyEnum("specialty").notNull(),
  subSpecialty: varchar("sub_specialty"),
  licenseNumber: varchar("license_number").notNull().unique(),
  yearsOfExperience: integer("years_of_experience").notNull(),
  education: text("education"),
  university: varchar("university"),
  degree: varchar("degree"),
  certifications: text("certifications"),
  languages: text("languages").default("persian,english"),
  consultationFee: decimal("consultation_fee", { precision: 10, scale: 0 }).notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: integer("total_reviews").default(0),
  totalSessions: integer("total_sessions").default(0),
  responseTime: varchar("response_time").default("2.4 ساعت"),
  successRate: varchar("success_rate").default("94%"),
  isAvailable: boolean("is_available").default(true),
  isActive: boolean("is_active").default(true),
  availableHours: jsonb("available_hours"),
  workingHours: jsonb("working_hours"),
  profileImageUrl: varchar("profile_image_url"),
  bio: text("bio"),
  specialties: text("specialties").array(),
  hasSetSchedule: boolean("has_set_schedule").default(false), // آیا مشاور تقویم خود را تنظیم کرده
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const consultationStatusEnum = pgEnum('consultation_status', [
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
  'no_show'
]);

export const consultationTypeEnum = pgEnum('consultation_type', [
  'video',
  'audio',
  'text',
  'home_visit'
]);

export const consultations = pgTable("consultations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => users.id).notNull(),
  doctorId: varchar("doctor_id").references(() => doctors.id).notNull(),
  type: consultationTypeEnum("type").notNull(),
  status: consultationStatusEnum("status").default('scheduled'),
  scheduledAt: timestamp("scheduled_at").notNull(),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  concerns: text("concerns"),
  assessment: text("assessment"),
  recommendations: text("recommendations"),
  notes: text("notes"),
  fee: decimal("fee", { precision: 10, scale: 0 }).notNull(),
  paymentStatus: varchar("payment_status").default('pending'),
  rating: integer("rating"),
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultationId: varchar("consultation_id").references(() => consultations.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  messageType: varchar("message_type").default('text'), // text, image, file
  attachmentUrl: varchar("attachment_url"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Psychology resources and materials
export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category"), // articles, exercises, videos, audio
  contentType: varchar("content_type"), // pdf, video, audio, text
  url: varchar("url"),
  thumbnailUrl: varchar("thumbnail_url"),
  duration: integer("duration"), // in minutes for videos/audio
  tags: text("tags"), // comma-separated tags
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertDoctorSchema = createInsertSchema(doctors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConsultationSchema = createInsertSchema(consultations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOtpCodeSchema = createInsertSchema(otpCodes).omit({
  id: true,
  createdAt: true,
});

export const insertConsultantApplicationSchema = createInsertSchema(consultantApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;

// System settings table
export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoPricing: integer("video_pricing").default(500000),
  audioPricing: integer("audio_pricing").default(400000),
  textPricing: integer("text_pricing").default(300000),
  systemCommission: integer("system_commission").default(15),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type SystemSettings = typeof systemSettings.$inferSelect;
export type InsertSystemSettings = typeof systemSettings.$inferInsert;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Doctor = typeof doctors.$inferSelect;
export type InsertConsultation = z.infer<typeof insertConsultationSchema>;
export type Consultation = typeof consultations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resources.$inferSelect;
export type InsertOtpCode = z.infer<typeof insertOtpCodeSchema>;
export type OtpCode = typeof otpCodes.$inferSelect;
export type InsertConsultantApplication = z.infer<typeof insertConsultantApplicationSchema>;
export type ConsultantApplication = typeof consultantApplications.$inferSelect;

// Extended types with relations
export type DoctorWithUser = Doctor & {
  user: User;
};

export type ConsultationWithDetails = Consultation & {
  patient: User;
  doctor: DoctorWithUser;
};

// Progress tracking and milestones
export const milestoneTypeEnum = pgEnum('milestone_type', [
  'consultation_completed',
  'session_streak',
  'mood_improvement',
  'goal_achievement',
  'exercise_completed',
  'journal_entry',
  'first_session',
  'weekly_checkin',
  'monthly_progress'
]);

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  totalSessions: integer("total_sessions").default(0),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  moodScore: decimal("mood_score", { precision: 3, scale: 1 }).default("5.0"), // 1-10 scale
  lastMoodUpdate: timestamp("last_mood_update"),
  goalsCompleted: integer("goals_completed").default(0),
  journalEntries: integer("journal_entries").default(0),
  exercisesCompleted: integer("exercises_completed").default(0),
  totalPoints: integer("total_points").default(0),
  level: integer("level").default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const milestones = pgTable("milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  type: milestoneTypeEnum("type").notNull(),
  requiredValue: integer("required_value").notNull(), // threshold to unlock
  points: integer("points").default(10), // reward points
  icon: varchar("icon").default("🏆"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userMilestones = pgTable("user_milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  milestoneId: varchar("milestone_id").references(() => milestones.id).notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
  isViewed: boolean("is_viewed").default(false),
});

export const moodEntries = pgTable("mood_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  moodScore: decimal("mood_score", { precision: 3, scale: 1 }).notNull(), // 1-10 scale
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title"),
  content: text("content").notNull(),
  mood: varchar("mood"), // happy, sad, anxious, calm, etc.
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Progress tracking insert schemas
export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMilestoneSchema = createInsertSchema(milestones).omit({
  id: true,
  createdAt: true,
});

export const insertMoodEntrySchema = createInsertSchema(moodEntries).omit({
  id: true,
  createdAt: true,
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Progress tracking types
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;
export type Milestone = typeof milestones.$inferSelect;
export type InsertUserMilestone = typeof userMilestones.$inferInsert;
export type UserMilestone = typeof userMilestones.$inferSelect;
export type InsertMoodEntry = z.infer<typeof insertMoodEntrySchema>;
export type MoodEntry = typeof moodEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

// New tables for consultant detail system
export const pricingSettings = pgTable("pricing_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoPrice: integer("video_price"), // in tomans
  audioPrice: integer("audio_price"), // in tomans
  textPrice: integer("text_price"), // in tomans
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookingStatusEnum = pgEnum('booking_status', [
  'confirmed',
  'cancelled', 
  'completed',
  'rescheduled'
]);

// Booking/consultation sessions table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").references(() => users.id).notNull(),
  consultantId: varchar("consultant_id").references(() => users.id).notNull(),
  consultationType: varchar("consultation_type").notNull(), // video, audio, text
  date: varchar("date").notNull(), // YYYY-MM-DD format
  timeSlot: varchar("time_slot").notNull(), // HH:MM format
  price: integer("price").notNull(), // in tomans
  status: varchar("status").default('confirmed'),
  paymentStatus: varchar("payment_status").default('pending'), // pending, paid, failed
  paymentId: varchar("payment_id"),
  paymentIntentId: varchar("payment_intent_id"),
  cancelledReason: text("cancelled_reason"), // Reason for cancellation
  rescheduledFromId: varchar("rescheduled_from_id"), // Original booking ID if rescheduled
  replacedByBookingId: varchar("replaced_by_booking_id"), // New booking ID that replaced this one
  callStartedAt: timestamp("call_started_at"), // When the call was initiated
  callEndedAt: timestamp("call_ended_at"), // When the call ended
  bookedAt: timestamp("booked_at").defaultNow(), // زمان اخذ نوبت
  paidAmount: text("paid_amount"), // مبلغ پرداختی واقعی
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Consultant available time slots
export const consultantSlots = pgTable("consultant_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultantId: varchar("consultant_id").references(() => users.id).notNull(),
  date: varchar("date").notNull(), // YYYY-MM-DD format
  timeSlot: varchar("time_slot").notNull(), // HH:MM format
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews and ratings table
export const consultantReviews = pgTable("consultant_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").references(() => users.id).notNull(),
  consultantId: varchar("consultant_id").references(() => users.id).notNull(),
  bookingId: varchar("booking_id").references(() => bookings.id),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  date: varchar("date").notNull(),
  clientName: varchar("client_name"), // anonymized name for display
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertPricingSettingsSchema = createInsertSchema(pricingSettings).omit({
  id: true,
  updatedAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConsultantSlotSchema = createInsertSchema(consultantSlots).omit({
  id: true,
  createdAt: true,
});

export const insertConsultantReviewSchema = createInsertSchema(consultantReviews).omit({
  id: true,
  createdAt: true,
});

// Wallet transactions table
export const transactionTypeEnum = pgEnum('transaction_type', [
  'booking_payment',
  'reschedule_refund',
  'reschedule_charge',
  'wallet_deposit',
  'wallet_withdrawal',
  'commission_earned',
  'consultant_payment'
]);

export const walletTransactions = pgTable("wallet_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // positive for credit, negative for debit
  type: transactionTypeEnum("type").notNull(),
  bookingId: varchar("booking_id").references(() => bookings.id), // Related booking if applicable
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWalletTransactionSchema = createInsertSchema(walletTransactions).omit({
  id: true,
  createdAt: true,
});

// Commission transactions table - برای ثبت کمیسیون‌های سیستم
export const commissionTransactions = pgTable("commission_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id).notNull(),
  consultantId: varchar("consultant_id").references(() => users.id).notNull(),
  clientId: varchar("client_id").references(() => users.id).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // کل مبلغ پرداختی
  commissionRate: integer("commission_rate").notNull(), // درصد کمیسیون
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).notNull(), // مبلغ کمیسیون
  consultantAmount: decimal("consultant_amount", { precision: 10, scale: 2 }).notNull(), // مبلغ مشاور
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCommissionTransactionSchema = createInsertSchema(commissionTransactions).omit({
  id: true,
  createdAt: true,
});

// Types for new tables
export type PricingSettings = typeof pricingSettings.$inferSelect;
export type InsertPricingSettings = z.infer<typeof insertPricingSettingsSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type ConsultantSlot = typeof consultantSlots.$inferSelect;
export type InsertConsultantSlot = z.infer<typeof insertConsultantSlotSchema>;
export type ConsultantReview = typeof consultantReviews.$inferSelect;
export type InsertConsultantReview = z.infer<typeof insertConsultantReviewSchema>;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type InsertWalletTransaction = z.infer<typeof insertWalletTransactionSchema>;
export type CommissionTransaction = typeof commissionTransactions.$inferSelect;
export type InsertCommissionTransaction = z.infer<typeof insertCommissionTransactionSchema>;
