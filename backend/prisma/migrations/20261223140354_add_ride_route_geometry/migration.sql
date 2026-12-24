-- AlterTable
ALTER TABLE "Ride" ADD COLUMN     "routeDistanceMeters" INTEGER,
ADD COLUMN     "routeDurationSeconds" INTEGER,
ADD COLUMN     "routePolyline" TEXT,
ADD COLUMN     "routeProvider" TEXT;
