-- DropIndex
DROP INDEX "Booking_rideId_passengerId_key";

-- CreateIndex
CREATE INDEX "Booking_rideId_passengerId_status_idx" ON "Booking"("rideId", "passengerId", "status");
