-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Gym" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "defaultSessionDurationMinutes" INTEGER NOT NULL DEFAULT 120,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Gym_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GymSettings" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "gymName" TEXT NOT NULL DEFAULT 'GYM CRM PRO',
    "tagline" TEXT NOT NULL DEFAULT 'Elevate Your Fitness Operations',
    "logoUrl" TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=80&auto=format&fit=crop&q=60',
    "brandTheme" TEXT NOT NULL DEFAULT 'dark',
    "sessionDuration" INTEGER NOT NULL DEFAULT 120,
    "scanCooldown" INTEGER NOT NULL DEFAULT 300,
    "qrRefreshRate" INTEGER NOT NULL DEFAULT 15,
    "checkInSound" BOOLEAN NOT NULL DEFAULT true,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "taxRate" DOUBLE PRECISION NOT NULL DEFAULT 18,
    "taxId" TEXT NOT NULL DEFAULT '27AAAAA1111A1Z1',
    "razorpayEnabled" BOOLEAN NOT NULL DEFAULT true,
    "razorpayKey" TEXT NOT NULL DEFAULT 'rzp_test_xxxxxxxxx',
    "emailAlerts" BOOLEAN NOT NULL DEFAULT true,
    "smsAlerts" BOOLEAN NOT NULL DEFAULT false,
    "pushAlerts" BOOLEAN NOT NULL DEFAULT true,
    "hours" TEXT NOT NULL DEFAULT '{"weekday":"06:00 AM - 10:00 PM","saturday":"07:00 AM - 08:00 PM","sunday":"08:00 AM - 02:00 PM"}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GymSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT,
    "profileImageUrl" TEXT,
    "registrationNumber" TEXT,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "gymId" TEXT NOT NULL,
    "memberId" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" TIMESTAMP(3),
    "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockUntil" TIMESTAMP(3),
    "branchId" TEXT,
    "trainerPermissions" JSONB NOT NULL DEFAULT '{}',
    "fitPassPayoutAccess" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "duration" INTEGER NOT NULL,
    "durationUnit" TEXT NOT NULL DEFAULT 'days',
    "sessions" INTEGER,
    "coinAllowance" INTEGER NOT NULL DEFAULT 0,
    "coinInputMode" TEXT NOT NULL DEFAULT 'sessions',
    "displayCoins" BOOLEAN NOT NULL DEFAULT true,
    "displayCheckIns" BOOLEAN NOT NULL DEFAULT true,
    "price" DOUBLE PRECISION NOT NULL,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Member" (
    "id" TEXT NOT NULL,
    "registrationNumber" TEXT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "heightCm" DOUBLE PRECISION,
    "planId" TEXT,
    "joinDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiryDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'Active',
    "scheduledUnfreezeAt" TIMESTAMP(3),
    "planPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paidAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "freezeHistory" TEXT,
    "sessionsRemaining" INTEGER NOT NULL DEFAULT 0,
    "sessionsTotal" INTEGER NOT NULL DEFAULT 0,
    "fitpassCoins" INTEGER NOT NULL DEFAULT 0,
    "h4Coins" INTEGER NOT NULL DEFAULT 0,
    "coinsMigrated" BOOLEAN NOT NULL DEFAULT false,
    "lastCheckInAt" TIMESTAMP(3),
    "currentSessionEndsAt" TIMESTAMP(3),
    "currentSessionGymId" TEXT,
    "cooldownEndsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attendance" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkInTime" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Attendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionCheckIn" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "gymName" TEXT NOT NULL DEFAULT '',
    "branchId" TEXT,
    "branchName" TEXT NOT NULL DEFAULT '',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SessionCheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FitPassAuditLog" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "memberName" TEXT NOT NULL,
    "fitPassMembershipId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "branchId" TEXT,
    "gymIdVisited" TEXT NOT NULL,
    "gymName" TEXT NOT NULL,
    "branchIdVisited" TEXT,
    "branchNameVisited" TEXT,
    "checkInTimestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accessStatus" TEXT NOT NULL,
    "failureReason" TEXT,
    "totalPurchasedSessions" INTEGER NOT NULL,
    "sessionsUsedBefore" INTEGER NOT NULL,
    "sessionsDeducted" INTEGER NOT NULL,
    "remainingSessionsAfter" INTEGER NOT NULL,
    "membershipExpiryDate" TIMESTAMP(3) NOT NULL,
    "qrCodeUsed" TEXT NOT NULL,
    "deviceInfo" TEXT,
    "createdBySystem" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FitPassAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FitPassPayoutSettings" (
    "id" TEXT NOT NULL DEFAULT 'global',
    "defaultRatePerCheckIn" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FitPassPayoutSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FitPassBranchPayout" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "gymName" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "branchName" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "checkInCount" INTEGER NOT NULL DEFAULT 0,
    "ratePerCheckIn" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "manualRevenue" DOUBLE PRECISION,
    "grossRevenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paidAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "operatingCosts" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "retainedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "netProfit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paymentReference" TEXT,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Unpaid',
    "paidAt" TIMESTAMP(3),
    "createdBy" TEXT NOT NULL,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FitPassBranchPayout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "method" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "transactionId" TEXT,
    "saleType" TEXT NOT NULL DEFAULT 'LEGACY',
    "source" TEXT NOT NULL DEFAULT '',
    "staffId" TEXT,
    "staffName" TEXT NOT NULL DEFAULT '',
    "leadId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "category" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExpenseCategory" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExpenseCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GymClass" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "trainerName" TEXT NOT NULL DEFAULT '',
    "scheduleDate" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "maxSeats" INTEGER NOT NULL DEFAULT 10,
    "isAddOn" BOOLEAN NOT NULL DEFAULT false,
    "priceCoins" INTEGER NOT NULL DEFAULT 0,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "bookings" TEXT,
    "bookingDeadline" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GymClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassCoinTransaction" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "className" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "amount" INTEGER NOT NULL,
    "direction" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClassCoinTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT 'Walk-in',
    "status" TEXT NOT NULL DEFAULT 'New',
    "interestedPlan" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "followUpDate" TIMESTAMP(3),
    "convertedMemberId" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "assignedTo" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunicationAutomationRule" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "trigger" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "days" INTEGER NOT NULL DEFAULT 2,
    "channel" TEXT NOT NULL DEFAULT 'email',
    "subject" TEXT NOT NULL DEFAULT '',
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunicationAutomationRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunicationPreference" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "memberId" TEXT,
    "leadId" TEXT,
    "emailOptIn" BOOLEAN NOT NULL DEFAULT false,
    "whatsappOptIn" BOOLEAN NOT NULL DEFAULT false,
    "consentSource" TEXT NOT NULL DEFAULT '',
    "consentedAt" TIMESTAMP(3),
    "optedOutAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunicationPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunicationMessage" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "memberId" TEXT,
    "leadId" TEXT,
    "ruleId" TEXT,
    "channel" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "subject" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "dedupeKey" TEXT NOT NULL,
    "providerId" TEXT NOT NULL DEFAULT '',
    "error" TEXT NOT NULL DEFAULT '',
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunicationMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "userId" TEXT,
    "userName" TEXT NOT NULL DEFAULT 'System',
    "userEmail" TEXT NOT NULL DEFAULT '',
    "userRole" TEXT NOT NULL DEFAULT '',
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL DEFAULT '',
    "entityId" TEXT NOT NULL DEFAULT '',
    "entityName" TEXT NOT NULL DEFAULT '',
    "details" TEXT NOT NULL DEFAULT '',
    "ip" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Branch" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "website" TEXT NOT NULL DEFAULT '',
    "openingTime" TEXT NOT NULL DEFAULT '06:00 AM',
    "closingTime" TEXT NOT NULL DEFAULT '10:00 PM',
    "workingDays" TEXT[] DEFAULT ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']::TEXT[],
    "weeklySchedule" JSONB NOT NULL DEFAULT '{}',
    "scheduleExceptions" JSONB NOT NULL DEFAULT '[]',
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "equipments" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "gymId" TEXT NOT NULL,
    "managerId" TEXT,
    "managerName" TEXT NOT NULL DEFAULT '',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "fitPassEnabled" BOOLEAN NOT NULL DEFAULT true,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Branch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TicketMessage" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TicketMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OTP" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "otp" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OTP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MemberTrainerAssignment" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "assignedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberTrainerAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkoutTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "exercises" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkoutTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkoutPlan" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "memberIds" TEXT,
    "trainerId" TEXT,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "exercises" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkoutPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdSequence" (
    "key" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IdSequence_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "DietPlan" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "memberIds" TEXT,
    "trainerId" TEXT,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "meals" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DietPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NutritionLog" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "planId" TEXT,
    "trainerId" TEXT,
    "recordedById" TEXT,
    "planName" TEXT NOT NULL DEFAULT '',
    "mealCount" INTEGER NOT NULL DEFAULT 0,
    "completedMeals" INTEGER NOT NULL DEFAULT 0,
    "calories" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "protein" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "carbs" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fats" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "waterCups" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT NOT NULL DEFAULT '',
    "loggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NutritionLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkoutLog" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "planId" TEXT,
    "trainerId" TEXT,
    "recordedById" TEXT,
    "planName" TEXT NOT NULL DEFAULT '',
    "trainingDay" TEXT NOT NULL DEFAULT '',
    "completedExercises" INTEGER NOT NULL DEFAULT 0,
    "totalExercises" INTEGER NOT NULL DEFAULT 0,
    "exercises" TEXT NOT NULL DEFAULT '[]',
    "durationMinutes" INTEGER,
    "notes" TEXT NOT NULL DEFAULT '',
    "loggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkoutLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DietTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "meals" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DietTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PtPackage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "sessionCount" INTEGER NOT NULL,
    "duration" INTEGER,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PtPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PtSession" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "packageId" TEXT,
    "sessionDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Scheduled',
    "notes" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PtSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BodyAssessment" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "trainerId" TEXT,
    "weight" DOUBLE PRECISION NOT NULL,
    "heightCm" DOUBLE PRECISION,
    "bmi" DOUBLE PRECISION,
    "bodyFat" DOUBLE PRECISION,
    "muscleMass" DOUBLE PRECISION,
    "bmr" DOUBLE PRECISION,
    "waistCm" DOUBLE PRECISION,
    "inBodyScore" DOUBLE PRECISION,
    "assessmentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BodyAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainerAttendance" (
    "id" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkInTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkOutTime" TIMESTAMP(3),
    "workingHours" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'Present',
    "leaveReason" TEXT,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrainerAttendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainerLeaveRequest" (
    "id" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "approvedStartDate" TIMESTAMP(3),
    "approvedEndDate" TIMESTAMP(3),
    "reason" TEXT,
    "adminNote" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrainerLeaveRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainerSalary" (
    "id" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "fixedSalary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "commissionPt" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "salesAmountPerPoint" DOUBLE PRECISION NOT NULL DEFAULT 1000,
    "incentivePerPoint" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrainerSalary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PtCommission" (
    "id" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "sessionId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PtCommission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payroll" (
    "id" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "fixedSalary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "commissions" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "salesPoints" INTEGER NOT NULL DEFAULT 0,
    "salesIncentive" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "incentives" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "paymentDate" TIMESTAMP(3),
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payroll_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Functional',
    "purchaseDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceLog" (
    "id" TEXT NOT NULL,
    "equipmentId" TEXT,
    "equipmentName" TEXT NOT NULL DEFAULT '',
    "issueDescription" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'In Progress',
    "cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "loggedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gymId" TEXT NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "memberName" TEXT NOT NULL DEFAULT 'Verified Member',
    "rating" INTEGER NOT NULL DEFAULT 5,
    "comment" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GymProfile" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "shortDescription" TEXT DEFAULT '',
    "description" TEXT DEFAULT '',
    "coverImageUrl" TEXT DEFAULT '',
    "logoUrl" TEXT DEFAULT '',
    "ownerName" TEXT DEFAULT '',
    "contactNumber" TEXT DEFAULT '',
    "email" TEXT DEFAULT '',
    "website" TEXT DEFAULT '',
    "address" TEXT DEFAULT '',
    "city" TEXT NOT NULL DEFAULT 'Chennai',
    "googleMapsUrl" TEXT DEFAULT '',
    "latitude" DOUBLE PRECISION DEFAULT 13.0827,
    "longitude" DOUBLE PRECISION DEFAULT 80.2707,
    "landmarks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "openingTime" TEXT NOT NULL DEFAULT '06:00 AM',
    "closingTime" TEXT NOT NULL DEFAULT '10:00 PM',
    "workingDays" TEXT[] DEFAULT ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']::TEXT[],
    "timeZone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "weeklySchedule" JSONB NOT NULL DEFAULT '{}',
    "scheduleExceptions" JSONB NOT NULL DEFAULT '[]',
    "hasParking" BOOLEAN NOT NULL DEFAULT true,
    "hasLockers" BOOLEAN NOT NULL DEFAULT true,
    "hasShowers" BOOLEAN NOT NULL DEFAULT true,
    "hasPersonalTraining" BOOLEAN NOT NULL DEFAULT true,
    "hasGroupClasses" BOOLEAN NOT NULL DEFAULT true,
    "isWomenFriendly" BOOLEAN NOT NULL DEFAULT true,
    "isAc" BOOLEAN NOT NULL DEFAULT true,
    "amenities" TEXT[] DEFAULT ARRAY['Free WiFi', 'Locker Room', 'Air Conditioned', 'Showers', 'Steam Bath']::TEXT[],
    "equipments" TEXT[] DEFAULT ARRAY['Treadmills', 'Dumbbells', 'Power Racks', 'Cable Crossover', 'Leg Press']::TEXT[],
    "instagram" TEXT DEFAULT '',
    "facebook" TEXT DEFAULT '',
    "youtube" TEXT DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Approved',
    "rejectionReason" TEXT DEFAULT '',
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    "reviewCount" INTEGER NOT NULL DEFAULT 24,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GymProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GymPost" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT DEFAULT '',
    "description" TEXT DEFAULT '',
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "videoUrl" TEXT DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Approved',
    "rejectionReason" TEXT DEFAULT '',
    "viewsCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" TEXT,
    "createdByName" TEXT NOT NULL DEFAULT 'Gym Admin',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GymPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreProduct" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "priceCoins" INTEGER NOT NULL,
    "imageUrl" TEXT NOT NULL DEFAULT '',
    "division" TEXT NOT NULL DEFAULT 'fitpass',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "stock" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreOrder" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "coinsSpent" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RECEIVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoinSettings" (
    "id" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "coinsPerSession" INTEGER NOT NULL DEFAULT 10,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CoinSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GymProfileViewLog" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "memberId" TEXT,
    "source" TEXT NOT NULL DEFAULT 'explore',
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GymProfileViewLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Gym_status_idx" ON "Gym"("status");

-- CreateIndex
CREATE UNIQUE INDEX "GymSettings_gymId_key" ON "GymSettings"("gymId");

-- CreateIndex
CREATE INDEX "GymSettings_gymId_idx" ON "GymSettings"("gymId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_gymId_idx" ON "User"("gymId");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_gymId_role_idx" ON "User"("gymId", "role");

-- CreateIndex
CREATE INDEX "Plan_gymId_idx" ON "Plan"("gymId");

-- CreateIndex
CREATE UNIQUE INDEX "Member_registrationNumber_key" ON "Member"("registrationNumber");

-- CreateIndex
CREATE INDEX "Member_gymId_idx" ON "Member"("gymId");

-- CreateIndex
CREATE INDEX "Member_status_idx" ON "Member"("status");

-- CreateIndex
CREATE INDEX "Member_gymId_status_idx" ON "Member"("gymId", "status");

-- CreateIndex
CREATE INDEX "Member_expiryDate_idx" ON "Member"("expiryDate");

-- CreateIndex
CREATE INDEX "Member_phone_idx" ON "Member"("phone");

-- CreateIndex
CREATE INDEX "Member_planId_idx" ON "Member"("planId");

-- CreateIndex
CREATE INDEX "Attendance_gymId_date_idx" ON "Attendance"("gymId", "date");

-- CreateIndex
CREATE INDEX "Attendance_memberId_idx" ON "Attendance"("memberId");

-- CreateIndex
CREATE INDEX "SessionCheckIn_gymId_status_idx" ON "SessionCheckIn"("gymId", "status");

-- CreateIndex
CREATE INDEX "SessionCheckIn_gymId_startedAt_idx" ON "SessionCheckIn"("gymId", "startedAt");

-- CreateIndex
CREATE INDEX "SessionCheckIn_memberId_idx" ON "SessionCheckIn"("memberId");

-- CreateIndex
CREATE INDEX "FitPassAuditLog_memberId_idx" ON "FitPassAuditLog"("memberId");

-- CreateIndex
CREATE INDEX "FitPassAuditLog_gymIdVisited_idx" ON "FitPassAuditLog"("gymIdVisited");

-- CreateIndex
CREATE INDEX "FitPassAuditLog_accessStatus_idx" ON "FitPassAuditLog"("accessStatus");

-- CreateIndex
CREATE INDEX "FitPassAuditLog_createdAt_idx" ON "FitPassAuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "FitPassBranchPayout_gymId_periodStart_periodEnd_idx" ON "FitPassBranchPayout"("gymId", "periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "FitPassBranchPayout_branchId_periodStart_idx" ON "FitPassBranchPayout"("branchId", "periodStart");

-- CreateIndex
CREATE INDEX "FitPassBranchPayout_status_periodStart_idx" ON "FitPassBranchPayout"("status", "periodStart");

-- CreateIndex
CREATE UNIQUE INDEX "FitPassBranchPayout_branchId_periodStart_periodEnd_key" ON "FitPassBranchPayout"("branchId", "periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "Payment_gymId_date_idx" ON "Payment"("gymId", "date");

-- CreateIndex
CREATE INDEX "Payment_memberId_idx" ON "Payment"("memberId");

-- CreateIndex
CREATE INDEX "Payment_gymId_saleType_date_idx" ON "Payment"("gymId", "saleType", "date");

-- CreateIndex
CREATE INDEX "Payment_staffId_idx" ON "Payment"("staffId");

-- CreateIndex
CREATE INDEX "Expense_gymId_date_idx" ON "Expense"("gymId", "date");

-- CreateIndex
CREATE INDEX "Expense_gymId_branchId_date_idx" ON "Expense"("gymId", "branchId", "date");

-- CreateIndex
CREATE INDEX "ExpenseCategory_gymId_idx" ON "ExpenseCategory"("gymId");

-- CreateIndex
CREATE UNIQUE INDEX "ExpenseCategory_gymId_name_key" ON "ExpenseCategory"("gymId", "name");

-- CreateIndex
CREATE INDEX "GymClass_gymId_scheduleDate_idx" ON "GymClass"("gymId", "scheduleDate");

-- CreateIndex
CREATE INDEX "ClassCoinTransaction_memberId_createdAt_idx" ON "ClassCoinTransaction"("memberId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "ClassCoinTransaction_classId_idx" ON "ClassCoinTransaction"("classId");

-- CreateIndex
CREATE INDEX "Lead_gymId_status_idx" ON "Lead"("gymId", "status");

-- CreateIndex
CREATE INDEX "Lead_phone_idx" ON "Lead"("phone");

-- CreateIndex
CREATE INDEX "CommunicationAutomationRule_gymId_enabled_idx" ON "CommunicationAutomationRule"("gymId", "enabled");

-- CreateIndex
CREATE UNIQUE INDEX "CommunicationAutomationRule_gymId_trigger_key" ON "CommunicationAutomationRule"("gymId", "trigger");

-- CreateIndex
CREATE INDEX "CommunicationPreference_gymId_emailOptIn_whatsappOptIn_idx" ON "CommunicationPreference"("gymId", "emailOptIn", "whatsappOptIn");

-- CreateIndex
CREATE UNIQUE INDEX "CommunicationPreference_memberId_key" ON "CommunicationPreference"("memberId");

-- CreateIndex
CREATE UNIQUE INDEX "CommunicationPreference_leadId_key" ON "CommunicationPreference"("leadId");

-- CreateIndex
CREATE UNIQUE INDEX "CommunicationMessage_dedupeKey_key" ON "CommunicationMessage"("dedupeKey");

-- CreateIndex
CREATE INDEX "CommunicationMessage_gymId_status_nextAttemptAt_idx" ON "CommunicationMessage"("gymId", "status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "CommunicationMessage_gymId_createdAt_idx" ON "CommunicationMessage"("gymId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_gymId_action_idx" ON "AuditLog"("gymId", "action");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "Branch_gymId_idx" ON "Branch"("gymId");

-- CreateIndex
CREATE INDEX "Notification_recipientId_read_idx" ON "Notification"("recipientId", "read");

-- CreateIndex
CREATE INDEX "Notification_gymId_idx" ON "Notification"("gymId");

-- CreateIndex
CREATE INDEX "Ticket_memberId_updatedAt_idx" ON "Ticket"("memberId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "Ticket_gymId_updatedAt_idx" ON "Ticket"("gymId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "TicketMessage_ticketId_createdAt_idx" ON "TicketMessage"("ticketId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "OTP_email_key" ON "OTP"("email");

-- CreateIndex
CREATE INDEX "MemberTrainerAssignment_gymId_idx" ON "MemberTrainerAssignment"("gymId");

-- CreateIndex
CREATE INDEX "MemberTrainerAssignment_memberId_idx" ON "MemberTrainerAssignment"("memberId");

-- CreateIndex
CREATE INDEX "MemberTrainerAssignment_trainerId_idx" ON "MemberTrainerAssignment"("trainerId");

-- CreateIndex
CREATE INDEX "WorkoutTemplate_gymId_branchId_idx" ON "WorkoutTemplate"("gymId", "branchId");

-- CreateIndex
CREATE INDEX "WorkoutTemplate_gymId_name_idx" ON "WorkoutTemplate"("gymId", "name");

-- CreateIndex
CREATE INDEX "WorkoutPlan_gymId_createdAt_idx" ON "WorkoutPlan"("gymId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "WorkoutPlan_memberId_idx" ON "WorkoutPlan"("memberId");

-- CreateIndex
CREATE INDEX "WorkoutPlan_trainerId_idx" ON "WorkoutPlan"("trainerId");

-- CreateIndex
CREATE INDEX "DietPlan_gymId_createdAt_idx" ON "DietPlan"("gymId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "DietPlan_memberId_idx" ON "DietPlan"("memberId");

-- CreateIndex
CREATE INDEX "DietPlan_trainerId_idx" ON "DietPlan"("trainerId");

-- CreateIndex
CREATE INDEX "NutritionLog_gymId_loggedAt_idx" ON "NutritionLog"("gymId", "loggedAt");

-- CreateIndex
CREATE INDEX "NutritionLog_memberId_loggedAt_idx" ON "NutritionLog"("memberId", "loggedAt");

-- CreateIndex
CREATE INDEX "NutritionLog_trainerId_loggedAt_idx" ON "NutritionLog"("trainerId", "loggedAt");

-- CreateIndex
CREATE INDEX "NutritionLog_planId_idx" ON "NutritionLog"("planId");

-- CreateIndex
CREATE INDEX "WorkoutLog_gymId_loggedAt_idx" ON "WorkoutLog"("gymId", "loggedAt");

-- CreateIndex
CREATE INDEX "WorkoutLog_memberId_loggedAt_idx" ON "WorkoutLog"("memberId", "loggedAt");

-- CreateIndex
CREATE INDEX "WorkoutLog_trainerId_loggedAt_idx" ON "WorkoutLog"("trainerId", "loggedAt");

-- CreateIndex
CREATE INDEX "WorkoutLog_planId_idx" ON "WorkoutLog"("planId");

-- CreateIndex
CREATE INDEX "DietTemplate_gymId_branchId_idx" ON "DietTemplate"("gymId", "branchId");

-- CreateIndex
CREATE INDEX "DietTemplate_gymId_name_idx" ON "DietTemplate"("gymId", "name");

-- CreateIndex
CREATE INDEX "PtPackage_gymId_idx" ON "PtPackage"("gymId");

-- CreateIndex
CREATE INDEX "PtSession_gymId_sessionDate_idx" ON "PtSession"("gymId", "sessionDate" DESC);

-- CreateIndex
CREATE INDEX "PtSession_memberId_idx" ON "PtSession"("memberId");

-- CreateIndex
CREATE INDEX "PtSession_trainerId_idx" ON "PtSession"("trainerId");

-- CreateIndex
CREATE INDEX "BodyAssessment_gymId_assessmentDate_idx" ON "BodyAssessment"("gymId", "assessmentDate" DESC);

-- CreateIndex
CREATE INDEX "BodyAssessment_memberId_idx" ON "BodyAssessment"("memberId");

-- CreateIndex
CREATE INDEX "BodyAssessment_trainerId_idx" ON "BodyAssessment"("trainerId");

-- CreateIndex
CREATE INDEX "TrainerAttendance_gymId_date_idx" ON "TrainerAttendance"("gymId", "date" DESC);

-- CreateIndex
CREATE INDEX "TrainerAttendance_trainerId_idx" ON "TrainerAttendance"("trainerId");

-- CreateIndex
CREATE INDEX "TrainerLeaveRequest_gymId_status_createdAt_idx" ON "TrainerLeaveRequest"("gymId", "status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "TrainerLeaveRequest_trainerId_startDate_idx" ON "TrainerLeaveRequest"("trainerId", "startDate");

-- CreateIndex
CREATE INDEX "TrainerLeaveRequest_gymId_branchId_startDate_endDate_idx" ON "TrainerLeaveRequest"("gymId", "branchId", "startDate", "endDate");

-- CreateIndex
CREATE UNIQUE INDEX "TrainerSalary_trainerId_key" ON "TrainerSalary"("trainerId");

-- CreateIndex
CREATE INDEX "TrainerSalary_gymId_trainerId_idx" ON "TrainerSalary"("gymId", "trainerId");

-- CreateIndex
CREATE INDEX "PtCommission_gymId_date_idx" ON "PtCommission"("gymId", "date" DESC);

-- CreateIndex
CREATE INDEX "PtCommission_trainerId_idx" ON "PtCommission"("trainerId");

-- CreateIndex
CREATE INDEX "Payroll_gymId_year_month_idx" ON "Payroll"("gymId", "year", "month");

-- CreateIndex
CREATE INDEX "Payroll_trainerId_idx" ON "Payroll"("trainerId");

-- CreateIndex
CREATE INDEX "Equipment_gymId_status_idx" ON "Equipment"("gymId", "status");

-- CreateIndex
CREATE INDEX "MaintenanceLog_gymId_loggedDate_idx" ON "MaintenanceLog"("gymId", "loggedDate");

-- CreateIndex
CREATE INDEX "Review_gymId_idx" ON "Review"("gymId");

-- CreateIndex
CREATE INDEX "Review_memberId_idx" ON "Review"("memberId");

-- CreateIndex
CREATE INDEX "Review_gymId_memberId_idx" ON "Review"("gymId", "memberId");

-- CreateIndex
CREATE UNIQUE INDEX "GymProfile_gymId_key" ON "GymProfile"("gymId");

-- CreateIndex
CREATE INDEX "GymProfile_city_idx" ON "GymProfile"("city");

-- CreateIndex
CREATE INDEX "GymProfile_status_idx" ON "GymProfile"("status");

-- CreateIndex
CREATE INDEX "GymProfile_gymId_idx" ON "GymProfile"("gymId");

-- CreateIndex
CREATE INDEX "GymPost_gymId_status_idx" ON "GymPost"("gymId", "status");

-- CreateIndex
CREATE INDEX "GymPost_createdAt_idx" ON "GymPost"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "StoreProduct_division_isActive_idx" ON "StoreProduct"("division", "isActive");

-- CreateIndex
CREATE INDEX "StoreOrder_memberId_createdAt_idx" ON "StoreOrder"("memberId", "createdAt");

-- CreateIndex
CREATE INDEX "StoreOrder_division_status_createdAt_idx" ON "StoreOrder"("division", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CoinSettings_division_key" ON "CoinSettings"("division");

-- CreateIndex
CREATE INDEX "GymProfileViewLog_gymId_viewedAt_idx" ON "GymProfileViewLog"("gymId", "viewedAt");

-- AddForeignKey
ALTER TABLE "GymSettings" ADD CONSTRAINT "GymSettings_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationAutomationRule" ADD CONSTRAINT "CommunicationAutomationRule_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationPreference" ADD CONSTRAINT "CommunicationPreference_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationPreference" ADD CONSTRAINT "CommunicationPreference_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationPreference" ADD CONSTRAINT "CommunicationPreference_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationMessage" ADD CONSTRAINT "CommunicationMessage_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationMessage" ADD CONSTRAINT "CommunicationMessage_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationMessage" ADD CONSTRAINT "CommunicationMessage_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunicationMessage" ADD CONSTRAINT "CommunicationMessage_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "CommunicationAutomationRule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketMessage" ADD CONSTRAINT "TicketMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GymProfile" ADD CONSTRAINT "GymProfile_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GymPost" ADD CONSTRAINT "GymPost_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;
