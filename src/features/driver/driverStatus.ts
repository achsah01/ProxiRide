// These local flags are placeholders until the backend has a real document-review workflow.
export const driverStatus = {
  licenceApproved: false,
  vehicleApproved: false,
};

// Permit clearly labelled test rides in debug builds so the end-to-end
// create/search/book/approve/trip lifecycle can be exercised.
// Release builds remain locked until server-side licence and vehicle verification exists.
export const canPublishRides = __DEV__;
