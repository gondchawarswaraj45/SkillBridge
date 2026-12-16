import { z } from 'zod';

// ==========================================
// Authentication Schemas
// ==========================================

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  role: z.enum(['CLIENT', 'FREELANCER']),
  phone: z.string().optional(),
});

export type RegisterFormData = z.infer<typeof registerSchema>;

export const clientRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid work email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  companyName: z.string().trim().min(2, 'Company name is required'),
  website: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
      message: 'Website must start with http:// or https://',
    }),
  industry: z.string().trim().min(2, 'Select an industry'),
  companySize: z.string().trim().min(1, 'Select a company size'),
});

export type ClientRegistrationFormData = z.infer<typeof clientRegistrationSchema>;

export const freelancerRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  professionalTitle: z.string().trim().min(3, 'Enter your professional title (min 3 characters)'),
  experienceYears: z.string().min(1, 'Select years of experience'),
  availability: z.enum(['AVAILABLE', 'BUSY', 'NOT_LOOKING']),
});

export type FreelancerRegistrationFormData = z.infer<typeof freelancerRegistrationSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter your registered email address'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
      .regex(/[0-9]/, 'Include at least 1 number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const verifyEmailSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit numeric verification code'),
});

export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;

// ==========================================
// Project Posting & Proposal Schemas
// ==========================================

export const projectPostSchema = z
  .object({
    title: z.string().trim().min(5, 'Title must be at least 5 characters long').max(100),
    description: z.string().trim().min(30, 'Description must be at least 30 characters long'),
    category: z.string().min(1, 'Category is required'),
    requiredSkills: z.array(z.string()).min(1, 'Select at least one required skill'),
    budgetMin: z.number().positive('Minimum budget must be positive'),
    budgetMax: z.number().positive('Maximum budget must be positive'),
    duration: z.string().min(1, 'Duration is required'),
    deadline: z.string().optional(),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: 'Maximum budget must be greater than or equal to minimum budget',
    path: ['budgetMax'],
  });

export type ProjectPostFormData = z.infer<typeof projectPostSchema>;

export const proposalSubmitSchema = z.object({
  coverLetter: z.string().trim().min(50, 'Cover letter must be at least 50 characters long'),
  proposedBudget: z.number().positive('Proposed budget must be positive'),
  estimatedDuration: z.string().min(1, 'Estimated duration is required'),
  milestonesSuggested: z
    .array(
      z.object({
        title: z.string().min(3, 'Milestone title is required'),
        amount: z.number().positive('Milestone amount must be positive'),
        deadline: z.string().min(1, 'Deadline date is required'),
      })
    )
    .optional(),
});

export type ProposalSubmitFormData = z.infer<typeof proposalSubmitSchema>;

// ==========================================
// Contact, Finance, Review & Safety Schemas
// ==========================================

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

export type ContactFormData = z.infer<typeof contactSchema>;

export const withdrawalSchema = z.object({
  amount: z.number().min(10, 'Minimum withdrawal amount is $10 USD'),
  selectedMethod: z.string().min(2, 'Select a destination payout method'),
  notes: z.string().max(250).optional(),
});

export type WithdrawalFormData = z.infer<typeof withdrawalSchema>;

export const reviewSubmitSchema = z.object({
  feedback: z.string().trim().min(10, 'Write at least 10 characters of constructive feedback'),
});

export type ReviewSubmitFormData = z.infer<typeof reviewSubmitSchema>;

export const supportTicketSchema = z.object({
  category: z.string().min(1, 'Select an issue category'),
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters'),
  description: z.string().trim().min(15, 'Description must be at least 15 characters'),
});

export type SupportTicketFormData = z.infer<typeof supportTicketSchema>;

export const securityReportSchema = z.object({
  reportType: z.string().min(1, 'Select a report category'),
  targetType: z.enum(['PROJECT', 'USER', 'MESSAGE', 'OTHER']),
  targetName: z.string().trim().min(2, 'Enter the reported project, user, or message target'),
  description: z.string().trim().min(15, 'Describe the incident with at least 15 characters'),
});

export type SecurityReportFormData = z.infer<typeof securityReportSchema>;
