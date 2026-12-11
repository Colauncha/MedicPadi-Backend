export const ProfilePatterns = {
  STATUS: 'profile.status',
};

export const AdminPatterns = {
  CREATE: 'profile.admin.create',
  UPDATE: 'profile.admin.update',
  RETRIEVE: 'profile.admin.retrieve',
  FIND_ALL: 'profile.admin.findAll',
  UPDATE_SETTINGS: 'profile.admin.updateSettings',
};

export const PatientPatterns = {
  CREATE: 'profile.patient.create',
  UPDATE: 'profile.patient.update',
  RETRIEVE: 'profile.patient.retrieve',
  RETRIEVE_MANY: 'profile.patient.retrieveMany',
  FIND_ALL: 'profile.patient.findAll',
  UPDATE_SETTINGS: 'profile.patient.updateSettings',
};

export const PharmacyPatterns = {
  CREATE: 'profile.pharmacy.create',
  UPDATE: 'profile.pharmacy.update',
  RETRIEVE: 'profile.pharmacy.retrieve',
  FIND_ALL: 'profile.pharmacy.findAll',
  UPDATE_BUSINESS_HOURS: 'profile.pharmacy.updateBusinessHours',
  UPDATE_SETTINGS: 'profile.pharmacy.updateSettings',
};

export const DoctorPatterns = {
  CREATE: 'profile.doctors.create',
  UPDATE: 'profile.doctors.update',
  RETRIEVE: 'profile.doctors.retrieve',
  FIND_ALL: 'profile.doctors.findAll',
  UPDATE_BUSINESS_HOURS: 'profile.doctors.updateBusinessHours',
  UPDATE_SETTINGS: 'profile.doctors.updateSettings',
  UPDATE_EDUCATION: 'profile.doctors.updateEducation',
};

export const LaboratoryPatterns = {
  CREATE: 'profile.lab.create',
  UPDATE: 'profile.lab.update',
  RETRIEVE: 'profile.lab.retrieve',
  FIND_ALL: 'profile.laboratory.findAll',
  UPDATE_BUSINESS_HOURS: 'profile.lab.updateBusinessHours',
  UPDATE_SETTINGS: 'profile.lab.updateSettings',
};

export const ReviewPatterns = {
  CREATE: 'profile.review.create',
  UPDATE: 'profile.review.update',
  RETRIEVE: 'profile.review.retrieve',
  FIND_ALL: 'profile.review.findAll',
  REMOVE: 'profile.review.remove',
};

export const SubscriptionPatterns = {
  FIND_PLANS: 'profile.subscriptions.findPlans',
  GET_MINE: 'profile.subscriptions.getMine',
  SUBSCRIBE: 'profile.subscriptions.subscribe',
  ACTIVATE: 'profile.subscriptions.activate',
  VERIFY_PAYMENT: 'profile.subscriptions.verifyPayment',
  CANCEL: 'profile.subscriptions.cancel',
  ADMIN_UPDATE_PLAN: 'profile.subscriptions.adminUpdatePlan',
  RUN_JOB: 'profile.subscriptions.runJob',
};
