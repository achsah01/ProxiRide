// Demo status only. Real approval will come from the backend.
export const driverStatus = {
  licenceApproved: false,
  vehicleApproved: false,
};

export const canPublishRides =
  driverStatus.licenceApproved && driverStatus.vehicleApproved;