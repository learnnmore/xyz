export const sanitizeUserData = (user) => {
    return {
      _id: user._id,
      jobInfo: {
        employeeId: user.jobInfo?.employeeId,
        name: user.jobInfo?.name,
        email: user.jobInfo?.email,
        designation: user.jobInfo?.designation,
        department: user.jobInfo?.department,
        joiningDate: user.jobInfo?.joiningDate,
        workLocation: user.jobInfo?.workLocation,
      },
    };
  };
  