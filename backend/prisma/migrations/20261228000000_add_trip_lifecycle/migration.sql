-- AlterEnum
ALTER TYPE "BookingStatus" ADD VALUE 'IN_PROGRESS';

-- CreateEnum
CREATE TYPE "ActorRole" AS ENUM ('RIDER', 'DRIVER', 'SYSTEM');

-- CreateEnum
CREATE TYPE "TimelineEventType" AS ENUM ('CHAT_MESSAGE', 'QUICK_STATUS', 'STATE_CHANGE');

-- AlterTable
ALTER TABLE "Ride" ADD COLUMN     "startedAt" TIMESTAMP(3),
ADD COLUMN     "completedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "matchScore" DOUBLE PRECISION,
ADD COLUMN     "rideDistanceMeters" INTEGER,
ADD COLUMN     "passengerPhone" TEXT,
ADD COLUMN     "otp" TEXT,
ADD COLUMN     "otpAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "acceptedAt" TIMESTAMP(3),
ADD COLUMN     "startedAt" TIMESTAMP(3),
ADD COLUMN     "endedAt" TIMESTAMP(3),
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cancelledBy" "ActorRole",
ADD COLUMN     "cancelReason" TEXT,
ADD COLUMN     "paymentAcknowledgedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "BookingEvent" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "senderRole" "ActorRole" NOT NULL,
    "senderId" TEXT,
    "type" "TimelineEventType" NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BookingEvent_bookingId_createdAt_idx" ON "BookingEvent"("bookingId", "createdAt");

-- AddForeignKey
ALTER TABLE "BookingEvent" ADD CONSTRAINT "BookingEvent_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
