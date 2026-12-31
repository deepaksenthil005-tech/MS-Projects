export const ADMIN_TEXTS = {
  overview: {
    greeting: {
      hello: "Hello",
      goodMorning: "Good morning",
      goodAfternoon: "Good afternoon",
      goodEvening: "Good evening",
      goodNight: "Good night",
      admin: "Admin",
    },
    header: {
      // NOTE: AdminOverview.tsx currently hardcodes "Mitrah Career Labs" — align
      // whichever is correct and update the component to use this key.
      subtitle: "Here's what's happening at Mitrah Academy today.",
      addStudent: "Add student",
      addStudentTooltip: "Enroll a new student manually",
    },
    stats: {
      totalStudents: {
        label: "Total Students",
        description: "Registered learners",
      },
      pendingApprovals: {
        label: "Pending Approvals",
        description: "Needs attention",
      },
      activeCourses: {
        label: "Active Courses",
        description: "Currently running",
      },
      totalEnrollments: {
        label: "Total Enrollments",
        description: "All-time enrollments",
      },
    },
    enrollmentOverview: {
      title: "Enrollment overview",
      empty: "No enrollment data available.",
      enrollment: "enrollment",
      enrollments: "enrollments",
      vsprev: "vs prev",
      trend: "Trend",
      bars: "Bars",
      chartViewMode: "Chart view mode",
      peak: (month: string, value: string) => `Peak: ${month} (${value})`,
      totalAvgSummary: (total: string, avg: string) =>
        `${total} total · ${avg}/mo avg`,
      ariaBar: (month: string, value: number) =>
        `${month}: ${value} enrollments`,
    },
    pendingRequests: {
      title: "Pending requests",
      viewAll: "View all",
      viewAllTooltip: "View all pending requests",
      empty: "No pending requests.",
      reviewTooltip: (name: string) => `Review application for ${name}`,
    },
    popularCourses: {
      title: "Popular courses",
      viewAll: "View all",
      viewAllTooltip: "View all courses",
      empty: "No course enrollment data yet.",
      student: "student enrolled",
      students: "students enrolled",
      studentsTooltip: (count: number) =>
        `${count.toLocaleString()} students currently enrolled`,
    },
    errors: {
      loadOverview: "Failed to load overview. Please refresh.",
    },
  },

  courses: {
    header: {
      title: "Courses",
      subtitle: "Manage learning curriculums and view attached course materials.",
      refreshTooltip: "Refresh courses",
      refreshAriaLabel: "Refresh courses",
      refresh: "Refresh",
      uploadMaterial: "Upload Material",
      createCourse: "Create Course",
    },
    filters: {
      searchPlaceholder: "Search courses ...",
      clearSearch: "Clear search",
      all: "All",
      sortOptions: {
        newestCreated: "Newest created",
        oldestCreated: "Oldest created",
        titleAsc: "Title (A–Z)",
        titleDesc: "Title (Z–A)",
      },
      statusFallbacks: {
        draft: "Draft",
        published: "Published",
        archived: "Archived",
      },
    },
    table: {
      columns: {
        titleDescription: "Title & Description",
        status: "Status",
        created: "Created",
        actions: "Actions",
      },
      statusOptions: {
        published: "Published",
        draft: "Draft",
        archived: "Archived",
      },
      statusTooltip: "Click to change course status",
      noDescription: "No description provided",
      createdByFallback: "Admin",
      createdAtFallback: "Recently",
      loading: "Loading courses ...",
      error: "Failed to load courses.",
      empty: "No courses match your filter criteria.",
      retry: "Try Again",
      actions: {
        viewMaterials: "View materials for this course",
        uploadMaterial: "Upload material",
        editTitleDescription: "Edit Title & Description",
        viewCourseDetails: "View Course Details",
        materials: "Materials",
        upload: "Upload",
      },
      pagination: {
        showing: (start: number, end: number, total: number) =>
          `Showing ${start} to ${end} of ${total} courses`,
        previousPage: "Previous page",
        nextPage: "Next page",
      },
    },
    modal: {
      createTitle: "Create Course",
      editTitle: "Edit Course",
      createSubtitle: "Add a new course curriculum to the academy",
      editSubtitle: "Update course title and description",
      fields: {
        courseTitle: "Course Title",
        courseTitleHint: "Between 2 and 200 characters",
        courseTitlePlaceholder:
          "e.g. Advanced System Architecture with Microservices",
        description: "Description",
        descriptionOptional: "(optional)",
        descriptionPlaceholder:
          "Provide an overview of this course, syllabus highlights, and what students will learn...",
      },
      validation: {
        titleRequired: "Course title is required.",
        titleLength: "Course title must be between 2 and 200 characters.",
        submitError: (isEdit: boolean) =>
          `Failed to ${isEdit ? "update" : "create"} course. Please try again.`,
      },
      actions: {
        cancel: "Cancel",
        saveChanges: "Save Changes",
        createCourse: "Create Course",
        saving: "Saving...",
        creating: "Creating...",
      },
    },
    toasts: {
      updated: "Course updated successfully.",
      created: "Course created successfully.",
      statusSet: (status: string) => `Course status set to ${status}`,
      published: (title: string) => `Course "${title}" published!`,
      archived: (title: string) => `Course "${title}" archived!`,
      changedToDraft: (title: string) => `Course "${title}" changed to Draft.`,
      updateStatusFailed: "Failed to update course status.",
    },
    detail: {
      breadcrumbCourses: "Courses",
      pageTitle: "Course Detail",
      backToCourses: "Back to Courses",
      backAriaLabel: "Back to Courses",
      tabs: {
        studyMaterials: "Study Materials",
        enrolledStudents: "Enrolled Students",
        overview: "Overview",
      },
      notFound: {
        heading: "Course not found",
        description:
          "The course you are looking for does not exist or an error occurred while loading.",
        tryAgain: "Try Again",
        backToCourses: "Back to Courses",
      },
      toasts: {
        published: (title: string) =>
          `Course "${title}" published successfully.`,
        archived: (title: string) =>
          `Course "${title}" archived successfully.`,
        revertedToDraft: (title: string) =>
          `Course "${title}" reverted to Draft.`,
        detailsUpdated: "Course details updated successfully.",
        materialUploaded: "Material uploaded successfully.",
        statusChangeFailed: "Failed to change course status.",
      },
    },
    hero: {
      statusLabels: {
        published: "Published",
        draft: "Draft",
        archived: "Archived",
      },
      edit: "Edit",
      uploadMaterial: "Upload Material",
      metadata: {
        material: "material",
        materials: "materials",
        enrolledStudent: "student",
        enrolledStudents: "students",
        createdByFallback: "Admin",
        createdPrefix: "Created",
        publishedPrefix: "Published",
        byPrefix: "By",
        enrolledSuffix: "enrolled",
      },
    },
    materialsTab: {
      title: "Course Materials",
      subtitle:
        "Lecture slides, documentation, code exercises, and attachments for this course.",
      uploadMaterial: "Upload Material",
      searchPlaceholder: "Search materials...",
      clearSearch: "Clear search",
      loading: "Loading materials...",
      empty: {
        title: "No study materials uploaded yet",
        description:
          "Upload lecture notes, PDFs, code files, or presentations for enrolled students.",
        action: "Upload First Material",
      },
      emptySearch: {
        title: "No materials found",
        description: (query: string) =>
          `No materials match your search for "${query}".`,
        action: "Clear Search",
      },
      viewMode: {
        list: "List View",
        grid: "Grid View",
      },
      actions: {
        previewFile: "Preview File",
        downloadFile: "Download File",
        renameMaterial: "Rename Material",
        deleteFile: "Delete File",
        preview: "Preview",
        download: "Download",
        rename: "Rename",
        delete: "Delete",
      },
      deleteModal: {
        title: "Delete Material",
        message:
          "Are you sure you want to delete this study material? This action cannot be undone.",
        confirmText: "Delete Material",
      },
      toasts: {
        downloaded: (filename: string) => `Downloaded "${filename}".`,
        downloadFailed: "Failed to download material.",
        deleted: (title: string) => `"${title}" deleted.`,
        deleteFailed: "Failed to delete material.",
        titleUpdated: "Material title updated.",
        titleUpdateFailed: "Failed to update title.",
      },
    },
    studentsTab: {
      title: "Enrolled Students",
      subtitle:
        "Students currently enrolled or pending approval for this course.",
      searchPlaceholder: "Search name, email, status...",
      clearSearch: "Clear search",
      loading: "Loading student roster...",
      empty: {
        title: "No students enrolled yet",
        description:
          "When students enroll or request admission to this course, they will appear here.",
      },
      emptySearch: {
        title: "No students found",
        description: (query: string) =>
          `No enrolled students match your search for "${query}".`,
        action: "Clear Search",
      },
      columns: {
        student: "Student",
        enrolledDate: "Enrolled Date",
        status: "Status",
        actions: "Actions",
      },
      actions: {
        enrolment: "Enrolment",
        profile: "Profile",
      },
      studentFallback: "Student",
      statusFallback: "Pending",
    },
    overviewTab: {
      aboutTitle: "About this Course",
      aboutSubtitle: "Course summary visible to students",
      timelineTitle: "Course Timeline",
      timelineSubtitle: "Creation, publishing & update history",
      edit: "Edit",
      addDescription: "Add Description",
      noDescription: "No course description has been added yet.",
      timeline: {
        courseCreated: "Course Created",
        publishedToCatalog: "Published to Catalog",
        lastModified: "Last Modified",
        byPrefix: "by",
        createdByFallback: "Admin",
      },
    },
    renameMaterialModal: {
      title: "Edit Material Title",
      subtitle: "Update the title displayed to students and instructors.",
      fieldLabel: "Title",
      placeholder: "e.g. Chapter 1 Introduction Slides",
      validation: {
        empty: "Material title cannot be empty.",
      },
      actions: {
        cancel: "Cancel",
        saveChanges: "Save Changes",
        saving: "Saving...",
      },
    },
  },

  students: {
    header: {
      title: "Students",
      subtitle:
        "Manage student accounts, review registrations, and track approvals.",
      refreshTooltip: "Refresh list",
      refreshAriaLabel: "Refresh list",
      refresh: "Refresh",
      addStudent: "Add Student",
    },
    filters: {
      allStudents: "All Students",
      searchPlaceholder: "Search by student name, email or phone…",
      clearSearch: "Clear search",
      sortOptions: {
        newestApplication: "Newest application",
        oldestApplication: "Oldest application",
        nameAsc: "Student name (A–Z)",
        nameDesc: "Student name (Z–A)",
        emailAsc: "Email (A–Z)",
        emailDesc: "Email (Z–A)",
      },
      statusLabels: {
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
        disabled: "Disabled",
      },
    },
    list: {
      columns: {
        student: "Student",
        phone: "Phone",
        applied: "Applied",
        status: "Status",
        account: "Account",
        actions: "Actions",
      },
      loading: "Loading students…",
      error: {
        heading: "Failed to load students",
        descriptionFallback:
          "An unexpected error occurred while communicating with the server.",
        retry: "Try Again",
      },
      empty: "No students found matching your criteria.",
      appliedPrefix: "Applied: ",
      viewProfileTooltip: (name: string) =>
        `View ${name}'s profile & courses`,
      whatsappTooltip: "Open WhatsApp chat",
      actions: {
        viewProfile: "View Profile",
        approve: "Approve",
        reject: "Reject",
        actionsTooltip: "Actions",
        approvingTooltip: "Approving student...",
        studentIsTooltip: (label: string) => `Student is ${label}`,
        approveTooltip: "Approve student registration",
        rejectTooltip: "Reject student registration",
      },
      accountToggle: {
        cannotToggleTooltip:
          "Account status can only be toggled for approved or disabled students",
        activeTooltip: "Account is Active. Click to disable",
        disabledTooltip: "Account is Disabled. Click to enable",
        ariaLabel: "Toggle student account status",
        inactive: "Inactive",
        active: "Active",
        disabled: "Disabled",
      },
      pagination: {
        showing: (start: number, end: number, total: number) =>
          `Showing ${start} to ${end} of ${total} students`,
        updating: "Updating…",
        previousPage: "Previous page",
        nextPage: "Next page",
      },
    },
    rejectModal: {
      title: "Reject Student Registration",
      subtitle:
        "Provide a reason for rejecting this student registration request.",
      closeTooltip: "Close modal",
      closeAriaLabel: "Close modal",
      studentNameLabel: "Student Name",
      studentNameFallback: "Unknown Student",
      reasonLabel: "Rejection Reason",
      reasonOptional: "(optional)",
      reasonHint: "Shared with the applicant",
      reasonPlaceholder:
        "Briefly explain why this registration is being rejected…",
      actions: {
        cancel: "Cancel",
        confirmRejection: "Confirm Rejection",
      },
    },
    addStudentModal: {
      title: "Add New Student",
      subtitle:
        "All fields are mandatory. A welcome email will be sent automatically.",
      inviteFooter:
        "An invitation email with credentials will be sent to the student.",
      genderOptions: {
        male: "Male",
        female: "Female",
        preferNotToSay: "Prefer not to say",
      },
      qualificationOptions: {
        highSchool: "High School / SSC",
        higherSecondary: "Higher Secondary / HSC",
        diploma: "Diploma",
        bachelors: "Bachelor's Degree",
        masters: "Master's Degree",
        phd: "PhD / Doctorate",
        other: "Other",
      },
      fields: {
        fullName: "Full name",
        fullNamePlaceholder: "e.g. Anika Sharma",
        email: "Email address",
        emailPlaceholder: "student@example.com",
        phone: "Phone number",
        phonePlaceholder: "+919876543210",
        whatsapp: "Available on WhatsApp",
        dateOfBirth: "Date of birth",
        dateOfBirthPlaceholder: "Select date of birth",
        gender: "Gender",
        genderPlaceholder: "Select gender…",
        qualification: "Qualification",
        qualificationPlaceholder: "Select qualification…",
        address: "Address",
        addressPlaceholder: "Street, City, State, PIN",
      },
      validation: {
        fullNameRequired: "Full name is required",
        fullNameMin: "Full name must be at least 2 characters",
        fullNameMax: "Full name cannot exceed 150 characters",
        emailRequired: "Email is required",
        emailInvalid: "Enter a valid email",
        emailMax: "Email cannot exceed 255 characters",
        phoneRequired: "Phone number is required",
        phonePattern:
          "Phone number must contain only numbers (and an optional leading +)",
        phoneMin: "Phone number must be at least 7 digits",
        phoneMax: "Phone number cannot exceed 30 characters",
        dateOfBirthRequired: "Date of birth is required",
        genderRequired: "Gender is required",
        qualificationRequired: "Qualification is required",
        addressRequired: "Address is required",
        addressMin: "Address must be at least 5 characters",
        addressMax: "Address cannot exceed 500 characters",
      },
      actions: {
        cancel: "Cancel",
        addStudent: "Add Student",
      },
    },
    detail: {
      breadcrumbStudents: "Students",
      pageTitle: "Student Profile",
      backTooltip: "Back to Students list",
      backAriaLabel: "Back to Students list",
      refreshTooltip: "Refresh student details and courses",
      refreshAriaLabel: "Refresh student details and courses",
      refresh: "Refresh",
      toggleDisableTooltip: "Disable student login access",
      toggleEnableTooltip: "Enable student login access",
      disableAriaLabel: "Disable student login access",
      enableAriaLabel: "Enable student login access",
      disableAccount: "Disable Account",
      enableAccount: "Enable Account",
      approveStudent: "Approve Student",
      reject: "Reject",
      registrationTypes: {
        selfRegistered: "Self-Registered",
        adminCreated: "Admin-Created",
      },
      accountStatus: {
        activeTooltip: "Account login is active",
        disabledTooltip: "Account login is disabled",
        active: "Active",
        disabled: "Disabled",
      },
      statusBadges: {
        approved: "Approved",
        disabled: "Disabled",
        rejected: "Rejected",
        completed: "Completed",
        cancelled: "Cancelled",
        pending: "Pending",
      },
      hero: {
        coursesLabel: "Courses",
      },
      rejectionBanner: {
        heading: "Registration Rejected",
        reviewedBy: (name: string, date: string) =>
          `Reviewed by ${name} on ${date}`,
      },
      personalDetails: {
        sectionTitle: "Personal Details",
        fullName: "Full name",
        emailAddress: "Email address",
        phoneNumber: "Phone number",
        phoneFallback: "Not provided",
        whatsappLabel: "WhatsApp",
        whatsappTooltip: "Open WhatsApp chat",
        accountStatus: "Account Status",
      },
      loading: "Loading student details…",
      notFound: {
        heading: "Student Not Found",
        descriptionFallback: "Could not retrieve student information.",
        backToStudents: "Back to Students",
        tryAgain: "Try Again",
      },
      toasts: {
        approved: "Student approved successfully!",
        rejected: "Student registration rejected",
        toggled: (action: string) =>
          `Student account ${action} successfully.`,
        approveFailed: "Failed to approve student",
        rejectFailed: "Failed to reject student",
        toggleFailed: "Failed to update account status",
        onlyApprovedOrDisabled:
          "Only approved or disabled students can be enabled or disabled.",
      },
    },
  },

  enrollments: {
    header: {
      title: "Approve Enrollments",
      subtitle:
        "Review, filter, and approve or reject student course enrollment requests.",
      refreshTooltip: "Refresh requests",
      refreshAriaLabel: "Refresh requests",
      refresh: "Refresh",
    },
    filters: {
      allRequests: "All Requests",
      searchPlaceholder: "Search by student name, email or course title…",
      clearSearch: "Clear search",
      sortOptions: {
        latestRequest: "Latest request",
        oldestRequest: "Oldest request",
        studentNameAsc: "Student name (A–Z)",
        studentNameDesc: "Student name (Z–A)",
        courseTitleAsc: "Course title (A–Z)",
        courseTitleDesc: "Course title (Z–A)",
      },
      statusLabels: {
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
        cancelled: "Cancelled",
        completed: "Completed",
      },
    },
    list: {
      columns: {
        student: "Student",
        course: "Course",
        requested: "Requested",
        status: "Status",
        actions: "Actions",
      },
      requestedPrefix: "Requested: ",
      loading: "Loading enrollments…",
      error: "Failed to load enrollments. Please try again.",
      empty: "No enrollment requests match your filter criteria.",
      retry: "Try Again",
      expandedDetail: {
        student: "Student",
        course: "Course",
        status: "Status",
        requestedOn: "Requested on",
        reviewedOn: "Reviewed on",
        reviewedBy: "Reviewed by",
        rejectionReason: "Rejection Reason",
        cancellationReason: "Cancellation Reason",
        showMore: "Show more",
        showLess: "Show less",
      },
      actions: {
        actionsTooltip: "Actions",
        toggleDetailsTooltip: "Toggle details",
        toggleDetailsAriaLabel: "Toggle details",
        approveEnrollment: "Approve Enrollment",
        markAsCompleted: "Mark as Completed",
        rejectEnrollment: "Reject Enrollment",
        cancelCourse: "Cancel Course",
        deleteCourse: "Delete Course",
      },
      pagination: {
        showing: (start: number, end: number, total: number) =>
          `Showing ${start} – ${end} of ${total} enrollments`,
        previousPage: "Previous page",
        nextPage: "Next page",
      },
    },
    singleEnrolmentBanner: {
      showingFor: "Showing enrolment for",
      showingSelected: "Showing selected enrolment",
      showAll: "Show all enrolments",
    },
    rejectModal: {
      title: "Reject Enrollment",
      subtitle:
        "Provide a reason for rejecting this course enrollment request.",
      closeTooltip: "Close modal",
      closeAriaLabel: "Close modal",
      studentNameLabel: "Student Name",
      studentNameFallback: "Unknown Student",
      courseLabel: "Requested Course",
      courseFallback: "Course not specified",
      reasonLabel: "Rejection Reason",
      reasonOptional: "(optional)",
      reasonPlaceholder:
        "e.g. Prerequisites not completed, batch capacity full, or please contact administrator…",
      actions: {
        cancel: "Cancel",
        confirmReject: "Confirm Reject",
      },
    },
    deleteModal: {
      cancelTitle: "Cancel Course Enrollment",
      cancelSubtitle:
        "Revoke or cancel this student's enrollment in the course.",
      deleteTitle: "Delete Course Enrollment",
      deleteSubtitle: "Permanently delete this course enrollment record.",
      closeTooltip: "Close modal",
      closeAriaLabel: "Close modal",
      studentNameLabel: "Student Name",
      studentNameFallback: "Unknown Student",
      enrolledCourseLabel: "Enrolled Course",
      courseLabel: "Course",
      courseFallback: "Course not specified",
      cancelWarning:
        "Cancelling this enrollment will revoke the student's active access to this course and its materials.",
      deleteWarning:
        "Warning: This action cannot be undone. All records associated with this enrollment request will be permanently removed.",
      cancellationReasonLabel: "Cancellation Reason",
      cancellationReasonOptional: "(optional)",
      cancellationReasonPlaceholder:
        "e.g. Student requested cancellation, batch schedule conflict, or administrative decision…",
      actions: {
        keepEnrollment: "Keep Enrollment",
        confirmCancellation: "Confirm Cancellation",
        cancel: "Cancel",
        confirmDelete: "Confirm Delete",
      },
    },
    reasonModal: {
      rejectionTitle: "Rejection Reason",
      cancellationTitle: "Cancellation Reason",
      rejectedBadge: "Rejected",
      cancelledBadge: "Cancelled",
      rejectionSubtitle:
        "Official feedback recorded for this rejected course request",
      cancellationSubtitle:
        "Recorded note for this cancelled course enrolment",
      closeTooltip: "Close dialog",
      closeAriaLabel: "Close dialog",
      courseLabel: "Course",
      courseFallback: "Untitled Course",
      reasonForRejection: "Reason for Rejection",
      reasonForCancellation: "Reason for Cancellation",
      noReasonRecorded: "No specific reason was recorded.",
      rejectedOnLabel: "Rejected On",
      cancelledOnLabel: "Cancelled On",
      reviewedByLabel: "Reviewed By",
      close: "Close",
    },
    toasts: {
      approved: (name: string) => `Enrollment approved for ${name}.`,
      rejected: (name: string) => `Enrollment rejected for ${name}.`,
      cancelled: (name: string) => `Enrollment cancelled for ${name}.`,
      completed: (name: string) =>
        `Course marked as completed for ${name}.`,
      deleted: (name: string) => `Enrollment deleted for ${name}.`,
      studentFallback: "student",
      approveFailed: "Failed to approve enrollment.",
      rejectFailed: "Failed to reject enrollment.",
      cancelFailed: "Failed to cancel enrollment.",
      completeFailed: "Failed to mark course as completed.",
      deleteFailed: "Failed to delete enrollment.",
    },
  },
};
