
// Demo verification status only.
// Real approval must eventually come from a secure backend review.
export const driverStatus = {
  licenceApproved: false,
  vehicleApproved: false,
};

// Allow ride publishing only in development builds for testing.
// This does NOT mean the driver's identity, licence, or vehicle is verified.
export const canPublishRides = __DEV__;
