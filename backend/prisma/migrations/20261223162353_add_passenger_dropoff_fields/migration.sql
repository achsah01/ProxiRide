-- CreateEnum
CREATE TYPE "DropoffApprovalStatus" AS ENUM ('NOT_REQUESTED', 'PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "approvedDropoff" TEXT,
ADD COLUMN     "dropoffApprovalStatus" "DropoffApprovalStatus" NOT NULL DEFAULT 'NOT_REQUESTED',
ADD COLUMN     "passengerDistanceMeters" INTEGER,
ADD COLUMN     "passengerFare" INTEGER,
ADD COLUMN     "passengerPickup" TEXT,
ADD COLUMN     "proposedDropoff" TEXT,
ADD COLUMN     "proposedDropoffLat" DOUBLE PRECISION,
ADD COLUMN     "proposedDropoffLng" DOUBLE PRECISION,
ADD COLUMN     "requestedDrop" TEXT;
