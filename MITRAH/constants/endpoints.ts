export interface EndpointBuilder {
  (...params: (string | number)[]): string;
  url: string;
  withParams: (params: Record<string, string | number>) => string;
}

export interface QueryEndpointBuilder {
  readonly url: string;
  withQuery: (
    params: Record<string, string | number | boolean | undefined | null>,
  ) => string;
  withParams: (...pathParams: (string | number)[]) => {
    readonly url: string;
    withQuery: (
      params: Record<string, string | number | boolean | undefined | null>,
    ) => string;
  };
  withNamedParams: (params: Record<string, string | number>) => {
    readonly url: string;
    withQuery: (
      queryParams: Record<string, string | number | boolean | undefined | null>,
    ) => string;
  };
}

export const createEndpoint = (path: string): EndpointBuilder => {
  const builder = (...params: (string | number)[]): string => {
    let builtPath = path;

    // Replace path parameters like {userId} or :userId with actual values
    const bracketMatches = path.match(/\{([^}]{1,100})\}/g);
    const colonMatches = path.match(/:([a-zA-Z_][a-zA-Z0-9_]{0,99})/g);

    // Handle {param} syntax
    if (bracketMatches && params.length > 0) {
      bracketMatches.forEach((match, index) => {
        if (params[index] !== undefined) {
          builtPath = builtPath.replace(match, String(params[index]));
        }
      });
    }

    // Handle :param syntax
    if (colonMatches && params.length > 0) {
      colonMatches.forEach((match, index) => {
        if (params[index] !== undefined) {
          builtPath = builtPath.replace(match, String(params[index]));
        }
      });
    }

    return builtPath;
  };

  // Named parameters method for better readability with multiple params
  builder.withParams = (params: Record<string, string | number>): string => {
    let builtPath = path;

    // Replace {paramName} and :paramName syntax
    Object.entries(params).forEach(([key, value]) => {
      builtPath = builtPath.replace(
        new RegExp(`\\{${key}\\}`, "g"),
        String(value),
      );
      builtPath = builtPath.replace(
        new RegExp(`:${key}\\b`, "g"),
        String(value),
      );
    });

    return builtPath;
  };

  builder.url = path;
  return builder;
};

export const createQueryEndpoint = (path: string): QueryEndpointBuilder => {
  return {
    get url() {
      return path;
    },

    withQuery: (
      params: Record<string, string | number | boolean | undefined | null>,
    ): string => {
      const queryString = Object.entries(params)
        .filter(
          ([, value]) => value !== undefined && value !== null && value !== "",
        )
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
        )
        .join("&");

      return queryString ? `${path}?${queryString}` : path;
    },

    withParams: (...pathParams: (string | number)[]) => {
      let builtPath = path;
      const bracketMatches = path.match(/\{([^}]{1,100})\}/g);
      const colonMatches = path.match(/:([a-zA-Z_][a-zA-Z0-9_]{0,99})/g);

      // Handle {param} syntax
      if (bracketMatches && pathParams.length > 0) {
        bracketMatches.forEach((match, index) => {
          if (pathParams[index] !== undefined) {
            builtPath = builtPath.replace(match, String(pathParams[index]));
          }
        });
      }

      // Handle :param syntax
      if (colonMatches && pathParams.length > 0) {
        colonMatches.forEach((match, index) => {
          if (pathParams[index] !== undefined) {
            builtPath = builtPath.replace(match, String(pathParams[index]));
          }
        });
      }

      return {
        get url() {
          return builtPath;
        },
        withQuery: (
          params: Record<string, string | number | boolean | undefined | null>,
        ): string => {
          const queryString = Object.entries(params)
            .filter(
              ([, value]) =>
                value !== undefined && value !== null && value !== "",
            )
            .map(
              ([key, value]) =>
                `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
            )
            .join("&");

          return queryString ? `${builtPath}?${queryString}` : builtPath;
        },
      };
    },

    withNamedParams: (params: Record<string, string | number>) => {
      let builtPath = path;

      // Replace both {paramName} and :paramName syntax
      Object.entries(params).forEach(([key, value]) => {
        builtPath = builtPath.replace(
          new RegExp(`\\{${key}\\}`, "g"),
          String(value),
        );
        builtPath = builtPath.replace(
          new RegExp(`:${key}\\b`, "g"),
          String(value),
        );
      });

      return {
        get url() {
          return builtPath;
        },
        withQuery: (
          queryParams: Record<
            string,
            string | number | boolean | undefined | null
          >,
        ): string => {
          const queryString = Object.entries(queryParams)
            .filter(
              ([, value]) =>
                value !== undefined && value !== null && value !== "",
            )
            .map(
              ([key, value]) =>
                `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
            )
            .join("&");

          return queryString ? `${builtPath}?${queryString}` : builtPath;
        },
      };
    },
  };
};

export const ApiEndpoints = {
  Auth: {
    register: createEndpoint("/Auth/register"),
    login: createEndpoint("/Auth/login"),
    logout: createEndpoint("/Auth/logout"),
    forgotPassword: createEndpoint("/Auth/forgot-password"),
    resetPassword: createEndpoint("/Auth/reset-password"),
    changePassword: createEndpoint("/Auth/update-password"),
    validateResetToken: createQueryEndpoint("/Auth/validate-reset-token"),
  },

  Course: {
    getCourses: createQueryEndpoint("/Course"),
    getCourseStatuses: createEndpoint("/Course/course-statuses"),
    createCourse: createEndpoint("/Course"),
    getCourseById: createEndpoint("/Course/{id}"),
    updateCourse: createEndpoint("/Course/{id}"),
    publishCourse: createEndpoint("/Course/publish/{id}"),
    archiveCourse: createEndpoint("/Course/archive/{id}"),
  },

  Dashboard: {
    getMe: createQueryEndpoint("/Dashboard/me"),
    updateMe: createEndpoint("/Dashboard/me"),
    getStatus: createQueryEndpoint("/Dashboard/me/status"),
    adminOverview: createEndpoint("/Dashboard/admin/overview"),
    studentOverview: createEndpoint("/Dashboard/student/overview"),
    superadminOverview: createEndpoint("/Dashboard/superadmin/overview"),
    mentorOverview: createQueryEndpoint("/Dashboard/mentor/overview"),
  },

  Enrolment: {
    getMyEnrolments: createQueryEndpoint("/Enrolment/me"),
    getEnrolmentStatuses: createEndpoint("/Enrolment/enrolment-statuses"),
    getEnrolmentById: createEndpoint("/Enrolment/{id}"),
    updateEnrolment: createEndpoint("/Enrolment/{id}"),
    deleteEnrolment: createEndpoint("/Enrolment/{id}"),
    getEnrolments: createQueryEndpoint("/Enrolment"),
    createEnrolment: createEndpoint("/Enrolment"),
    getStudentEnrolments: createQueryEndpoint("/Enrolment/students"),
  },

  Material: {
    getMaterials: createQueryEndpoint("/Material"),
    createMaterial: createEndpoint("/Material"),
    getMaterialById: createEndpoint("/Material/{id}"),
    updateMaterial: createEndpoint("/Material/{id}"),
    deleteMaterial: createEndpoint("/Material/{id}"),
    getByCourseId: createEndpoint("/Material/Course/{id}"),
    download: createEndpoint("/Material/download/{id}"),
    stream: createEndpoint("/Material/stream/{id}"),
  },

  Student: {
    getStudents: createQueryEndpoint("/Student"),
    getApprovalStatuses: createEndpoint("/Student/approval-statuses"),
    createStudent: createEndpoint("/Student"),
    getStudentById: createEndpoint("/Student/{id}"),
    approveStudent: createEndpoint("/Student/approve/{id}"),
    rejectStudent: createEndpoint("/Student/reject/{id}"),
    toggleStatus: createEndpoint("/Student/toggle-status/{id}"),
    getEnrolledCourses: createEndpoint("/Student/enrolled-courses/{id}"),
  },

  Mentor: {
    getMentors: createQueryEndpoint("/Mentor"),
    getMentorsByLocation: createQueryEndpoint("/Mentor/by-location"),
    createMentor: createEndpoint("/Mentor"),
    getMentorById: createEndpoint("/Mentor/{id}"),
    updateMentor: createEndpoint("/Mentor/{id}"),
    deleteMentor: createEndpoint("/Mentor/{id}"),
    toggleStatus: createEndpoint("/Mentor/toggle-status/{id}"),
  },

  Administrator: {
    getAdministrators: createQueryEndpoint("/Administrator"),
    createAdministrator: createEndpoint("/Administrator"),
  },

  Tenant: {
    getTenants: createQueryEndpoint("/Tenant"),
    createTenant: createEndpoint("/Tenant"),
    getTenantById: createEndpoint("/Tenant/{id}"),
    getPublicTenantBySlug: createEndpoint("/Tenant/public/{slug}"),
    updateTenant: createEndpoint("/Tenant/{id}"),
    deleteTenant: createEndpoint("/Tenant/{id}"),
    toggleStatus: createQueryEndpoint("/Tenant/toggle-status/{id}"),
  },

  Lookup: {
    getCountries: createQueryEndpoint("/Lookup/countries"),
    getStates: createEndpoint("/Lookup/states/{countryId}"),
    getCities: createEndpoint("/Lookup/cities/{stateId}"),
  },

  ClassLocation: {
    getClassLocations: createQueryEndpoint("/ClassLocation"),
    getPublicClassLocations: createQueryEndpoint("/ClassLocation/public"),
    createClassLocation: createEndpoint("/ClassLocation"),
    getClassLocationById: createEndpoint("/ClassLocation/{id}"),
    updateClassLocation: createEndpoint("/ClassLocation/{id}"),
    deleteClassLocation: createEndpoint("/ClassLocation/{id}"),
    toggleStatus: createEndpoint("/ClassLocation/toggle-status/{id}"),
  },

  ScheduledClass: {
    getScheduledClasses: createQueryEndpoint("/ScheduledClass"),
    createScheduledClass: createEndpoint("/ScheduledClass"),
    getScheduledClassById: createEndpoint("/ScheduledClass/{id}"),
    updateScheduledClass: createEndpoint("/ScheduledClass/{id}"),
    updateMyMode: createEndpoint("/ScheduledClass/{id}/my-mode"),
    deleteScheduledClass: createEndpoint("/ScheduledClass/{id}"),
    getStatuses: createEndpoint("/ScheduledClass/statuses"),
    createGoogleMeet: createEndpoint("/ScheduledClass/google-meet"),
  },

  Batch: {
    getBatches: createQueryEndpoint("/Batch"),
    createBatch: createQueryEndpoint("/Batch"),
    getBatchById: createQueryEndpoint("/Batch/{id}"),
    updateBatch: createQueryEndpoint("/Batch/{id}"),
    deleteBatch: createQueryEndpoint("/Batch/{id}"),
    getBatchStatuses: createEndpoint("/Batch/batch-statuses"),
    getBatchStudents: createQueryEndpoint("/Batch/{id}/students"),
    assignBatchStudent: createQueryEndpoint("/Batch/{id}/students"),
    removeBatchStudent: createQueryEndpoint("/Batch/{id}/students/{studentId}"),
  },

  CourseSyllabus: {
    getAll: createQueryEndpoint("/CourseSyllabus"),
    getById: createQueryEndpoint("/CourseSyllabus/{id}"),
    create: createQueryEndpoint("/CourseSyllabus"),
    update: createQueryEndpoint("/CourseSyllabus/{id}"),
    updateCompletion: createQueryEndpoint("/CourseSyllabus/complete"),
    delete: createQueryEndpoint("/CourseSyllabus/{id}"),
    toggleStatus: createQueryEndpoint("/CourseSyllabus/toggle-status/{id}"),
  },

  Attendance: {
    getStatuses: createEndpoint("/Attendance/statuses"),
    getClassSheet: createQueryEndpoint(
      "/Attendance/scheduled-classes/{scheduledClassId}",
    ),
    markClassAttendance: createQueryEndpoint(
      "/Attendance/scheduled-classes/{scheduledClassId}",
    ),
    updateRecord: createQueryEndpoint("/Attendance/{attendanceId}"),
    getBatchClasses: createQueryEndpoint("/Attendance/batch/{batchId}/classes"),
    getBatchSummary: createQueryEndpoint("/Attendance/batch/{batchId}/summary"),
    getMyAttendance: createQueryEndpoint("/Attendance/me"),
  },

  Notification: {
    getTypes: createEndpoint("/Notification/types"),
    getAllTenantsAccess: createQueryEndpoint("/Notification/tenants/access"),
    getTenantAccess: createEndpoint("/Notification/tenants/{tenantId}/access"),
    updateTenantAccess: createEndpoint("/Notification/tenants/{tenantId}/access"),
    getMyAccess: createEndpoint("/Notification/access/me"),
    sendBroadcast: createEndpoint("/Notification/broadcast"),
    sendAnnouncement: createEndpoint("/Notification/send"),
    getLogs: createQueryEndpoint("/Notification/logs"),
    getMy: createQueryEndpoint("/Notification/my"),
    getUnreadCount: createEndpoint("/Notification/my/unread-count"),
    markAsRead: createEndpoint("/Notification/{recipientId}/read"),
    markAllAsRead: createEndpoint("/Notification/read-all"),
  },
} as const;

export type ApiEndpointType = typeof ApiEndpoints;
