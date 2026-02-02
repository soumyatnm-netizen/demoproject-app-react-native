'use strict';
export interface loginArgs {
  email?: string;
  password?: string;
  username?: string;
}

export interface changePasswordArgs {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface updateProfileArgs {
  username?: string;
  email?: string;
  profilePicture?: string | null;
}

// export interface updatePersonalDetailArgs {
//   name?: string;
//   profile_picture?: string | null;
// }
// export interface postDisputeArgs {
//   subject?: string;
//   message?: string;
//   attachments?: string[] | string;
//   booking_id?: string;
// }

// export interface constantsProfileArgs {
//   name?: string;
//   experience_year?: string;
//   bio?: string;
//   profile_picture?: string|null;
//   expertise?: string;
//   services?: string;
//   expertises?: string;
// }
