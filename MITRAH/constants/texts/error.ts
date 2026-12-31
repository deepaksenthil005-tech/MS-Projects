export const ErrorText = {
  ForgotPasswordPage: {
    forgotPasswordSuccess:
      "If an account with this email exists, password reset instructions have been sent.",
    somethingWentWrong: "Unable to process your request. Please try again.",
    emailValidation: "Email address is required",
    emailValidationMsg: "Please enter a valid email address",
  },
  OAuthRegistrationPage: {
    error: {
      sessionExpired: "Session expired. Please sign in again.",
      tokenMissingInResponse: "Missing registration token.",
      sessionInvalid: "Session data is invalid. Please sign in again.",
      regFailed: "Registration failed. Please try again.",
      required: "Required",
      invalidNumber: "Invalid number",
      addressRequired: "Address is required",
      addressComplete: "Enter a complete address",
      minimumAge: "Must be 10+",
    },
    success: {
      oauthRegistrationReceived:
        "Registration request received. Your account is awaiting administrator approval.",
    },
  },
  resetPassword: {
    error: {
      resetTokenMissing:
        "The reset link is missing required information. Please request a new link.",
      resetTokenExpiredOrInvalid:
        "The password reset token is invalid or has expired.",
      passwordResetInvalid:
        "Unable to reset your password. The link may have expired.",
      showPasswordAria: "Show password",
      hidePasswordAria: "Hide password",
      newPasswordRequired: "New password is required",
      newPasswordMinLength: "New password must be at least 8 characters",
      atLeast8Characters: "At least 8 characters",
      confirmPasswordLabel: "Confirm new password",
      confirmPasswordPlaceholder: "Re-enter your new password",
      showConfirmPasswordAria: "Show confirm password",
      hideConfirmPasswordAria: "Hide confirm password",
      confirmNewPasswordRequired: "Please confirm your new password",
      passwordsDoNotMatch: "Passwords do not match",
    },
    success: {
      resetPasswordSuccess: "Password has been reset successfully!",
    },
  },
  linkedInCallbackContent: {
    error: {
      linkedInNoCode: "No authorization code was returned by LinkedIn.",
      sessionInvalid: "Invalid response from authentication server.",
      linkedInAccountApprovalRequired: (status: string) =>
        `Your account is '${status}'. An administrator must approve it before you can sign in.`,
      linkedInAuthFailed: "LinkedIn authentication was cancelled or denied.",
      linkedInFailed: "LinkedIn authentication failed. Please try again",
    },
    success: {
      signedInSuccess: "Signed in successfully.",
      signedInLinkedIn: "Signed in with LinkedIn.",
    },
  },
  download: {
    error: {
      nativeBridgeUnavailable: "React Native WebView bridge is unavailable.",
      nativeAckTimeout: "Native acknowledgement timeout",
      downloadNetworkFailed:
        "Failed to download file. Please check your network connection.",
    },
  },
  preview: {
    invalidUrl: "Invalid or empty file URL provided.",
  },
  upload: {
    error: {
      sizeExceededWithSizes: (maxFormatted: string, currentFormatted: string) =>
        `File size exceeds the ${maxFormatted} limit. (Current: ${currentFormatted})`,
      extensionNotSupported: (ext: string, formats: string) =>
        `File type .${ext} is not supported. Allowed formats: ${formats}`,
      mimeTypeNotAllowed: (mimeType: string) =>
        `MIME type "${mimeType}" is not allowed.`,
    },
  },
  socialAuth: {
    error: {
      oauthProfileRequired:
        "Almost there! Please complete your profile to continue.",
      accountApprovalRequired: (status: string) =>
        `Your account status is '${status}'. An administrator must approve your account before you can log in.`,
      googleNotConfigured:
        "Google sign-in is not configured. Please try again later.",
      googleInitFailed: "Google Sign-In failed to initialise.",
      googleSignInFailed: "Google sign-in failed.",
      oauthBlocked: "Google sign-in was blocked. Please try again.",
      linkedInNotConfigured:
        "LinkedIn sign-in is not configured. Please try again later.",
      unableConnect: "Unable to connect to Google. Please try again.",
    },
    success: {
      signedInSuccess: "Signed in successfully.",
    },
  },
  fileDropzone: {
    invalidFile: "Invalid file.",
  },
  universalFileViewer: {
    error: {
      previewLoadFailed: "Failed to load file preview.",
    },
  },
  errorState: {
    defaultTitle: "Something went wrong",
    defaultMessage:
      "We encountered an issue loading this content. Please try again.",
    tryAgain: "Try again",
  },
  FormDropDown: {
    fieldRequired: (label: string) => `${label} is required`,
  },
  addStudentModal: {
    success: {
      createSuccess: "Student added successfully!",
    },
    error: {
      createFailed: "Failed to create student.",
      fullNameRequired: "Full name is required",
      fullNameMinLength: "Full name must be at least 2 characters",
      fullNameMaxLength: "Full name cannot exceed 150 characters",
      emailRequired: "Email is required",
      emailInvalid: "Enter a valid email",
      emailMaxLength: "Email cannot exceed 255 characters",
      phoneRequired: "Mobile number is required",
      phoneMinLength: "Phone number must be at least 7 digits",
      phoneMaxLength: "Phone number cannot exceed 30 characters",
      dateOfBirthRequired: "Date of birth is required",
      genderRequired: "Gender is requireds",
      qualificationRequired: "Qualification is required",
      addressRequired: "Address is required",
      addressMinLength: "Address must be at least 5 characters",
      addressMaxLength: "Address cannot exceed 500 characters",
      phoneInvalid:
        "Phone number must contain only numbers (and an optional leading +)",
      infoApprovedBanner:
        "An invitation email with credentials will be sent to the student.",
    },
  },
  courseModal: {
    error: {
      courseTitleRequired: "Course title is required.",
      courseTitleRange: "Course title must be between 2 and 200 characters.",
      updateFailed: "Failed to update course. Please try again.",
      createFailed: "Failed to create course. Please try again.",
    },
  },
  courseTable: {
    error: {
      loadFailed: "Failed to load courses.",
    },
  },
  enrollmentDelete: {
    error: {
      deleteNoticeBody:
        "Cancelling this enrollment will revoke the student&apos;s active access to this course and its materials.",
      deleteWarning:
        "This action cannot be undone. All records associated with this enrollment request will be permanently removed.",
      warningLabel: "Warning",
    },
  },
  enrollmentList: {
    loadFailed: "Failed to load enrollment requests. Please try again.",
  },
  studentList: {
    loadFailed:
      "An unexpected error occurred while communicating with the server.",
  },
  courseMaterialsTab: {
    error: {
      downloadFailed: "Failed to download file",
      deleteFailed: "Failed to delete material.",
      materialTitleEmpty: "Material title cannot be empty.",
      renamed: "Material renamed successfully!",
      renameFailed: "Failed to update title.",
    },
    success: {
      download: "Downloaded",
      deletedWithTitle: (title: string) => `"${title}" deleted.`,
      updated: "Material title updated!",
    },
  },
  adminCoursesPage: {
    success: {
      updated: "Course updated successfully.",
      created: "Course created successfully.",
      statusUpdated: (status: string) => `Course status set to ${status}`,
      published: (title: string) => `Course "${title}" published!`,
      archived: (title: string) => `Course "${title}" archived!`,
      drafted: (title: string) => `Course "${title}" changed to Draft.`,
    },
    error: {
      updateFailed: "Failed to update course status.",
    },
  },
  adminOverview: {
    loadOverviewFailed: "Failed to load overview. Please refresh.",
  },
  approveEnrollments: {
    approvedFor: (name: string) => `Enrollment approved for ${name}.`,
    studentFallback: "student",
    approveFailed: "Failed to approve enrollment.",
    rejectedFor: (name: string) => `Enrollment rejected for ${name}.`,
    rejectFailed: "Failed to reject enrollment.",
    cancelledFor: (name: string) => `Enrollment cancelled for ${name}.`,
    cancelFailed: "Failed to cancel enrollment.",
    completedFor: (name: string) => `Course marked as completed for ${name}.`,
    completeFailed: "Failed to mark enrollment as completed.",
    deletedFor: (name: string) => `Enrollment deleted for ${name}.`,
    deleteFailed: "Failed to delete enrollment.",
  },
  approveStudentsPage: {
    success: {
      approveSuccess: "Student approved successfully.",
      rejectSuccess: "Student registration rejected.",
      statusToggleSuccess: (action: string) =>
        `Student account ${action} successfully.`,
    },
    error: {
      approveFailed: "Failed to approve student.",
      rejectFailed: "Failed to reject student.",
      actionEnabled: "enabled",
      actionDisabled: "disabled",
      statusToggleFailedGeneric: "Failed to update student account status.",
      statusApproveFailedGeneric:
        "Only approved or disabled students can be enabled or disabled.",
    },
  },
  courseDetailPage: {
    success: {
      publishedSuccess: (title: string) =>
        `Course "${title}" published successfully.`,
      archivedSuccess: (title: string) =>
        `Course "${title}" archived successfully.`,
      revertedToDraft: (title: string) =>
        `Course "${title}" reverted to Draft.`,
      detailsUpdated: "Course details updated successfully.",
      uploadedPeriod: "Material uploaded successfully.",
    },
    error: {
      updateFailed: "Failed to change course status.",
      notFoundTitle: "Course not found",
      notFoundDescription:
        "The course you are looking for does not exist or an error occurred while loading.",
    },
  },
  studentDetailPage: {
    success: {
      approveSuccess: "Student approved successfully.",
      rejectSuccess: "Student registration rejected.",
      actionEnabled: "enabled",
      actionDisabled: "disabled",
      statusToggleSuccess: (action: string) =>
        `Student account ${action} successfully.`,
    },
    error: {
      approveFailed: "Failed to approve student.",
      rejectFailed: "Failed to reject student.",
      statusToggleFailedGeneric: "Failed to update student account status.",
      notFoundTitle: "Student not found",
      notFoundDescription: "Could not retrieve student information.",
    },
  },
  changePasswordView: {
    success: {
      passwordChangedSuccess: "Password updated successfully.",
    },
    error: {
      passwordChangeFailed: "Failed to change password. Please try again.",
    },
  },
  courseMaterialsModal: {
    error: {
      downloadFailed:
        "Failed to download file. Please check server connection.",
      deleteFailed: "Failed to delete material.",
      materialTitleEmpty: "Material title cannot be empty.",
      uploadFailed: "Failed to update material title.",
    },
    success: {
      deleted: "Material deleted successfully.",
      titleUpdated: "Material title updated successfully.",
    },
  },
  uploadMaterialModal: {
    error: {
      unsupportedMaterialTypes:
        "Unsupported file type. Allowed formats: PDF, DOC/DOCX, PPT/PPTX, Images, and MP4.",
      selectCourseRequired: "Please select a target course.",
      fileRequired: "Please choose or drag a file to upload.",
      materialTitleRequired: "Please provide a title for this material.",
      uploadFailed: "Failed to upload material.",
    },
    success: {
      uploadedWithTitle: (title: string) => `"${title}" uploaded successfully!`,
    },
  },
  courseLearningView: {
    unableLoad: "Unable to load course",
    detailsErrorMessage: "Failed to load course information. Please try again.",
  },
  exploreCourseView: {
    enrollmentSubmitted: "Enrolment request submitted successfully.",
    enrollmentRequestFailed:
      "Failed to submit enrollment request. Please try again.",
    catalogErrorTitle: "Couldn't load courses",
    catalogErrorMessage:
      "Something went wrong while fetching the catalog. Please try again.",
  },
  dashboardView: {
    error: {
      loadDashboardTitle: "Couldn't load your dashboard",
      loadDashboardDescription:
        "Something went wrong while fetching your learning data. Please try again.",
      loadDashboardData: "Failed to load dashboard data.",
      loadMaterial: "Failed to load material.",
      downloadMaterial: "Couldn't download this material. Please try again.",
    },
  },
  myLearning: {
    error: {
      exploreResourcesInfo:
        'Explore the Resources module to access learning materials for "{courseTitle}".',
      errorTitle: "Couldn't load your enrolments",
      errorMessage:
        "Something went wrong while fetching your enrolments. Please try again.",
    },
  },
  personalDetailsForm: {
    error: {
      fullNameRequired: "Full name is required",
      fullNameMinLength: "Full name must be at least 2 characters",
      fullNameMaxLength: "Full name cannot exceed 150 characters",
      phoneRequired: "Phone number is required",
      phoneValidation:
        "Phone number must contain only numbers (and an optional leading +)",
      phoneMaxLength: "Phone number cannot exceed 30 characters",
      dateOfBirthRequired: "Date of birth is required",
      ageMinimum: "Must be at least 10 years old",
      addressRequired: "Address is required",
      addressMaxLength: "Address cannot exceed 500 characters",
    },
  },
  profileHeader: {
    error: {
      imageTypeInvalid:
        "Please select a valid image file (.jpg, .jpeg, .png, .webp, .gif).",
      imageSizeExceeded: "Image file size must be less than 5 MB.",
    },
  },
  profileImageModal: {
    error: {
      imageTypeInvalid:
        "Please select a valid image file (.jpg, .jpeg, .png, .webp, .gif).",
      imageSizeExceeded: "Image file size must be less than 5 MB.",
    },
  },
  profileView: {
    error: {
      imageUploadSuccess: "Profile picture updated successfully!",
      imageUploadFailed: "Failed to update profile picture. Please try again.",
      updateSuccess: "Profile updated successfully!",
      updateFailed: "Failed to update profile. Please try again.",
      loadErrorTitle: "Couldn't load your profile",
      loadErrorMessage: "Something went wrong. Please try again.",
    },
  },
  courseMaterialsView: {
    error: {
      materialsErrorTitle: "Couldn't load materials",
      materialsErrorMessage:
        "Something went wrong while fetching materials for this course.",
    },
  },
  resourcesView: {
    error: {
      courseFoldersErrorTitle: "Couldn't load course folders",
      courseFoldersErrorMessage:
        "Something went wrong while fetching your enrolled courses.",
    },
  },
  signIn: {
    error: {
      invalidLoginResponse: "Invalid login response from server.",
      unableToSignIn: "Unable to sign in. Please try again.",
      emailAddressRequired: "Email address is required",
      emailInvalid: "Please enter a valid email address",
      passwordRequired: "Password is required",
      passwordMin6Length: "Password must be at least 6 characters",
      accountApprovalRequired: (status: string) =>
        `Your account status is '${status}'. An administrator must approve your account before you can log in.`,
    },
    success: {
      loginSuccess: "Login successful.",
    },
  },
  signUp: {
    error: {
      required: "Required",
      fullNameMinLength: "Min 2 characters",
      fullNameLettersOnly: "Letters only",
      emailInvalid: "Invalid email",
      phoneInvalid: "Invalid number",
      dateOfBirthRequired: "Required",
      minimumAge: "Must be 10+",
      addressRequired: "Address is required",
      addressMinLength: "Enter a complete address",
      passwordMinLength: "Min 8 characters",
      passwordsDoNotMatch: "Passwords don't match",
      termsRequired: "You must accept the terms to continue",
      unexpectedError: "Something went wrong. Please try again.",
    },
  },
  personalDetailsSchema: {
    fullNameRequired: "Full name is required",
    fullNameMinLength: "Full name must be at least 2 characters",
    fullNameMaxLength: "Full name cannot exceed 150 characters",
    phoneRequired: "Phone number is required",
    phoneValidation:
      "Phone number must contain only numbers (and an optional leading +)",
    phoneMaxLength: "Phone number cannot exceed 30 characters",
    dateOfBirthRequired: "Date of birth is required",
    addressRequired: "Address is required",
    addressMaxLength: "Address cannot exceed 500 characters",
    genderRequired: "Gender is required",
    qualificationRequired: "Qualification is required",
    currentPasswordRequired: "Current password is required",
    newPasswordMinLength: "New password must be at least 8 characters",
    confirmPasswordRequired: "Please confirm your new password",
    newPasswordsDoNotMatch: "New passwords do not match",
  },
  service: {
    error: {
      unexpectedError: "An unexpected error occurred. Please try again.",
    },
  },
  axiosInstance: {
    sessionExpired: "Session expired. Please sign in again.",
    noRefreshToken: "No refresh token available",
    refreshTokenFailed: "Failed to refresh access token",
  },
} as const;

export type ErrorTextType = typeof ErrorText;
