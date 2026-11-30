import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Onboarding from "../models/onboardingModal.js";
import ErrorHandler from "../utils/ErrorHandler.js";
// import { createNotification } from "./notifiy.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import fs from "fs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import PayrollRecord from "../models/payrollRecordModal.js";
import { decryptData } from "../utils/encrypt.js";
import { BirthdayWish } from "../utils/birthdayWish.js";

dotenv.config();

// employee onborading

// step 1 -- done...

export const employeeRefreshAccessToken = CatchAsyncError(
  async (req, res, next) => {
    const incomingRefreshToken = req.cookies.refreshToken;

    if (!incomingRefreshToken) {
      return next(new ErrorHandler("UnAuthorized Request!", 401));
    }

    try {
      const decodedToken = jwt.verify(
        incomingRefreshToken,
        process.env.REFRESH_TOKEN_SECRET
      );
      const user = await Onboarding.findById(decodedToken._id);

      if (!user) {
        return next(new ErrorHandler("Invalid Token!", 404));
      }

      if (incomingRefreshToken !== user.refreshToken) {
        return next(new ErrorHandler("UnAuthorized Token is Expired!", 401));
      }

      const { accessToken, refreshToken: newRefreshToken } =
        await generateAccessAndRefreshToken(user._id);

      user.refreshToken = newRefreshToken;
      await user.save({ validateBeforeSave: false });

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 2 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        message: "Token Refreshed Successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  }
);

export const employeePersonalInfo = CatchAsyncError(async (req, res, next) => {
  const { token } = req.params;

  const { birthDate, gender, phoneNumber } = req.body;

  if (!birthDate || isNaN(Date.parse(birthDate))) {
    return next(new ErrorHandler("A valid date of birth is required", 400));
  }

  if (!gender || !["Male", "Female", "Other"].includes(gender)) {
    return next(new ErrorHandler("Gender must be Male, Female or Other", 400));
  }

  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
    return next(
      new ErrorHandler("A valid 10-digit phone number is required", 400)
    );
  }

  const onboarding = await Onboarding.findOne({ uniqueToken: token });
  if (!onboarding) {
    return next(new ErrorHandler("Invalid or expired link", 400));
  }

  onboarding.personalInfo = {
    birthDate: new Date(birthDate),
    gender,
    phoneNumber: phoneNumber.trim(),
  };

  onboarding.stepsCompleted = 1;

  await onboarding.save();

  res.status(200).json({ success: true, message: "Step 1 done" });
});

// step 2 -- done...

export const employeeAddress = CatchAsyncError(async (req, res, next) => {
  const { token } = req.params;
  const { streetAddress, city, state, pincode } = req.body;

  if (
    !streetAddress ||
    typeof streetAddress !== "string" ||
    streetAddress.trim().length === 0
  ) {
    return next(
      new ErrorHandler(
        "Street address is required and must be a valid string",
        400
      )
    );
  }

  if (!city || typeof city !== "string" || city.trim().length === 0) {
    return next(
      new ErrorHandler("City is required and must be a valid string", 400)
    );
  }

  if (!state || typeof state !== "string" || state.trim().length === 0) {
    return next(
      new ErrorHandler("State is required and must be a valid string", 400)
    );
  }

  if (!pincode || !/^\d{6}$/.test(pincode)) {
    return next(
      new ErrorHandler("Pincode must be a valid 6-digit number", 400)
    );
  }

  const onboarding = await Onboarding.findOne({ uniqueToken: token });
  if (!onboarding) {
    return next(new ErrorHandler("Invalid or expired link", 400));
  }

  onboarding.addressInfo = {
    streetAddress,
    city,
    state,
    pincode,
  };

  onboarding.stepsCompleted = 2;
  await onboarding.save();

  res.status(200).json({ success: true, message: "Step 2 done" });
});

// step 3 -- done...

export const employeeEmergencyInfo = CatchAsyncError(async (req, res, next) => {
  const { token } = req.params;
  const { name, phone } = req.body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return next(
      new ErrorHandler(
        "Emergency contact name is required and must be a valid string",
        400
      )
    );
  }

  const phoneRegex = /^[0-9]{10}$/;
  if (!phone || typeof phone !== "string" || !phoneRegex.test(phone)) {
    return next(
      new ErrorHandler(
        "Emergency contact phone must be a valid 10 digit phone number",
        400
      )
    );
  }

  const onboarding = await Onboarding.findOne({ uniqueToken: token });
  if (!onboarding) {
    return next(new ErrorHandler("Invalid or expired link", 400));
  }

  onboarding.emergencyContact = {
    name,
    phone,
  };
  onboarding.stepsCompleted = 3;

  await onboarding.save();

  res.status(200).json({ message: "Step 3 saved" });
});

// step 4  -- done...

export const securityAndPassword = CatchAsyncError(async (req, res, next) => {
  const { token } = req.params;
  const { password, confirmPassword, securityQuestion, securityAnswer } =
    req.body;

  if (!password || !confirmPassword || !securityQuestion || !securityAnswer) {
    return next(
      new ErrorHandler(
        "Password, confirm password, security question, and answer are required",
        400
      )
    );
  }

  if (password !== confirmPassword) {
    return next(
      new ErrorHandler("Password and confirm password must match", 400)
    );
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

  if (!passwordRegex.test(password)) {
    return next(
      new ErrorHandler(
        "Password must be at least 8 characters long and contain at least one letter and one number",
        400
      )
    );
  }

  const onboarding = await Onboarding.findOne({ uniqueToken: token });
  if (!onboarding) {
    return next(new ErrorHandler("Invalid or expired link", 400));
  }

  onboarding.auth = {
    password,
    securityQuestion,
    securityAnswer,
  };
  onboarding.stepsCompleted = 4;

  await onboarding.save();

  res.status(200).json({
    message: "Step 4 done: Password and Security Question saved successfully",
  });
});

// step 4.5 -- done
export const workingData = CatchAsyncError(async (req, res, next) => {
  const { token } = req.params;

  try {
    const onboarding = await Onboarding.findOne({ uniqueToken: token });

    if (!onboarding) {
      return next(new ErrorHandler("Invalid or expired link", 400));
    }

    res.status(200).json(onboarding);
  } catch (error) {
    console.log(error);
  }
});

// Step 5  -- done

const ALLOWED_FORMATS = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

const isDocument = (mimetype) =>
  mimetype === "application/pdf" ||
  mimetype === "application/msword" ||
  mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const uploadToCloudinary = async (file, folderName, filesToDelete) => {
  filesToDelete.push(file.path);

  const uploadOptions = {
    folder: folderName,
    resource_type: isDocument(file.mimetype) ? "raw" : "auto",
    access_mode: "public",
    use_filename: true,
    unique_filename: false,
    overwrite: true,
  };

  return await cloudinary.uploader.upload(file.path, uploadOptions);
};

export const employeeDocuments = CatchAsyncError(async (req, res, next) => {
  const { token } = req.params;

  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Documents are required", 400));
  }

  const uploadedUrls = {
    govtId: null,
    resume: null,
    offerLetter: null,
    certificates: [],
  };

  const invalidFiles = [];
  const filesToDelete = [];

  const processFile = async (field, folder, isMultiple = false) => {
    const files = req.files[field];
    if (!files) return;

    const fileArray = isMultiple ? files : [files[0]];

    for (const file of fileArray) {
      if (!ALLOWED_FORMATS.has(file.mimetype)) {
        invalidFiles.push(file.originalname);
        continue;
      }

      const uploaded = await uploadToCloudinary(file, folder, filesToDelete);

      if (field === "certificates") {
        uploadedUrls.certificates.push(uploaded.secure_url);
      } else {
        uploadedUrls[field] = uploaded.secure_url;
      }
    }
  };

  try {
    await Promise.all([
      processFile("govtId", "employeeDocs/govtId"),
      processFile("resume", "employeeDocs/resume"),
      processFile("offerLetter", "employeeDocs/offerLetter"),
      processFile("certificates", "employeeDocs/certificates", true),
    ]);

    if (invalidFiles.length > 0) {
      return next(
        new ErrorHandler(`Invalid file types: ${invalidFiles.join(", ")}`, 400)
      );
    }

    const onboarding = await Onboarding.findOne({ uniqueToken: token });
    if (!onboarding) {
      return next(new ErrorHandler("Invalid or expired link", 400));
    }

    onboarding.documents = {
      ...onboarding.documents,
      ...uploadedUrls,
    };

    onboarding.employeeFormCompleted = true;
    onboarding.status = "completed_from_employee";
    onboarding.stepsCompleted = 5;

    await onboarding.save();

    return res.status(200).json({
      message: "Final step completed and form submitted",
      uploadedUrls,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  } finally {
    for (const filePath of filesToDelete) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error(`❌ Failed to delete file ${filePath}:`, err.message);
      }
    }
  }
});

// login After Onboarding ?

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await Onboarding.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.error("Error in generateAccessAndRefreshToken:", error.message);
    throw new Error("Failed to generate tokens");
  }
};

export const employeeLogin = CatchAsyncError(async (req, res, next) => {
  try {
    const { employeeId, email, password } = req.body;
    const loginId = employeeId || email;

    if (!loginId || !password) {
      return next(
        new ErrorHandler("Please Enter Employee ID or Email and Password", 400)
      );
    }
    const user = await Onboarding.findOne({
      $or: [{ "jobInfo.employeeId": loginId }, { "jobInfo.email": loginId }]
    });

    if (!user) {
      return next(new ErrorHandler("Invalid Employee ID or Email!", 400));
    }

    const isPasswordMatch = await user.isPasswordCorrect(password);

    if (!isPasswordMatch) {
      return next(new ErrorHandler("Invalid Employee ID or Password", 400));
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    const loggedInUser = await Onboarding.findById(user._id).select(
      "-auth.password -refreshToken"
    );

    // const message = `${user.personalInfo.name} just logged in.`;

    // await createNotification(user.jobInfo.companyId, message);

    // io.to(user.jobInfo.companyId.toString()).emit("newNotification", { message });

    return res.status(200).json({
      message: "User LoggedIn Successfully",
      success: true,
      user: loggedInUser,
      accessToken,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

export const employeeLogout = async (req, res) => {
  try {
    const user = await Onboarding.findById(req.user._id);

    if (user) {
      user.refreshToken = undefined;
      await user.save({ validateBeforeSave: false });

      res.cookie("accessToken", "", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        expires: new Date(0),
      });

      res.cookie("refreshToken", "", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        expires: new Date(0),
      });

      res.status(200).json({
        success: true,
        message: "Logged Out Successfully",
      });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const verifyEmployee = CatchAsyncError(async (req, res, next) => {
  // The user is already verified by the isEitherAuthenticated middleware
  // We just need to return the user data
  const user = req.user;

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  res.status(200).json({
    success: true,
    user,
  });
});


export const getEmployeeProfile = CatchAsyncError(async (req, res, next) => {
  const employeeId = req.user._id;

  const user = await Onboarding.findById(employeeId)
    .select(
      "jobInfo.employeeId jobInfo.email jobInfo.name jobInfo.department  " +
        "personalInfo.gender personalInfo.phoneNumber jobInfo.joiningDate " +
        "personalInfo.birthDate addressInfo.streetAddress addressInfo.city" +
        "addressInfo.state addressInfo.pincode emergencyContact.name" +
        "emergencyContact.phone profileImage.url"
    )
    .populate("managerId")
    .populate({
      path: "companyId",
      select: "image.url companyName",
    })

    .populate({
      path: "reportingTo",
      select: "jobInfo.name jobInfo.email profileImage.url _id",
    })
    .populate({
      path: "reportingBy",
      select: "jobInfo.name jobInfo.email profileImage.url _id",
    });

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }
  console.log(user);

  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: {
      employeeId: user.jobInfo.employeeId,
      email: user.jobInfo.email,
      name: user.jobInfo.name,
      department: user.jobInfo.department,
      joiningDate: user.jobInfo.joiningDate,
      gender: user.personalInfo.gender,
      dateOfBirth: user.personalInfo.birthDate,
      phoneNumber: user.personalInfo.phoneNumber,
      id: user._id,

      address: {
        street: user.addressInfo.streetAddress,
        city: user.addressInfo.city,
        state: user.addressInfo.state,
        pincode: user.addressInfo.pincode,
      },
      emergencyContact: user.emergencyContact,
      profileImage: user.profileImage?.url || null,
      managerName: user.managerId?.name || null,
      managerPic: user.managerId?.managerProfile?.url || null,
      managerEmail: user.managerId?.email || null,
      managerId: user.managerId?.managerId || null,
      companyId: user.managerId?.companyId || null,
      companyImage: user.companyId?.image?.url || null,
      companyName: user?.companyId?.companyName || null,
      managerId2: user.managerId?._id || null,
      reportingTo: user.reportingTo
        ? {
            name: user.reportingTo.jobInfo?.name || null,
            email: user.reportingTo.jobInfo?.email || null,
            profileImage: user.reportingTo.profileImage?.url || null,
            id: user.reportingTo._id,
          }
        : null,
      reportingBy:
        user.reportingBy?.map((emp) => ({
          name: emp.jobInfo?.name || null,
          email: emp.jobInfo?.email || null,
          id: emp?._id,
          profileImage: emp.profileImage?.url || null,
        })) || [],
    },
  });
});

// for photo need to update
export const updateEmployeeProfile = CatchAsyncError(async (req, res, next) => {
  const employeeId = req.user._id;
  const { name, email, phoneNumber, address } = req.body;
  let imagePath;

  if (!name && !email && !phoneNumber && !address?.street && !req.file) {
    return next(
      new ErrorHandler(
        "Provide at least one field or profile image to update",
        400
      )
    );
  }

  const employee = await Onboarding.findById(employeeId);
  if (!employee) {
    if (req.file) fs.unlinkSync(req.file.path);
    return next(new ErrorHandler("Employee not found", 404));
  }

  try {
    if (req.file) {
      imagePath = req.file.path;
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "employee_profiles",
        width: 300,
        crop: "scale",
      });
      employee.profileImage = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    let parsedAddress = address ? JSON.parse(address) : {};

    if (name) employee.jobInfo.name = name.trim();
    if (email) employee.jobInfo.email = email.trim().toLowerCase();
    if (phoneNumber) employee.personalInfo.phoneNumber = phoneNumber.trim();
    if (parsedAddress?.street)
      employee.addressInfo.streetAddress = parsedAddress.street.trim();
    if (parsedAddress?.city)
      employee.addressInfo.city = parsedAddress.city.trim();
    if (parsedAddress?.state)
      employee.addressInfo.state = parsedAddress.state.trim();
    if (parsedAddress?.pincode)
      employee.addressInfo.pincode = parsedAddress.pincode.trim();

    await employee.save();

    const responseData = {
      name: employee.jobInfo.name,
      email: employee.jobInfo.email,
      phoneNumber: employee.personalInfo.phoneNumber,
      dateOfBirth: employee.personalInfo.birthDate,
      address: {
        street: employee.addressInfo.streetAddress,
        city: employee.addressInfo.city,
        state: employee.addressInfo.state,
        pincode: employee.addressInfo.pincode,
      },
      emergencyContact: employee.emergencyContact,
      profileImage: employee.profileImage,
    };

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: responseData,
    });
  } catch (err) {
    return next(new ErrorHandler(err.message || "Something went wrong", 500));
  } finally {
    if (imagePath) {
      fs.unlink(
        imagePath,
        (e) => e && console.error("Temp file delete error:", e.message)
      );
    }
  }
});

export const getPayrollsByEmployee = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  const employee = await Onboarding.findById(user._id);

  if (!employee) {
    return next(new ErrorHandler("Employee not found", 404));
  }

  const records = await PayrollRecord.find({ employeeId: user._id })
    .populate({
      path: "employeeId",
      select: "jobInfo.employeeId jobInfo.name",
    })
    .populate({
      path: "managerId",
      select: "name",
    })
    .sort({ createdAt: -1 });

  const decryptedData = records.map((record) => {
    let payrollDetails = {};

    try {
      const decrypted = decryptData(record.data);

      payrollDetails =
        typeof decrypted === "string" ? JSON.parse(decrypted) : decrypted;
    } catch (error) {
      console.error("Error decrypting payroll data:", error.message);
    }

    let finalSalary = "";
    try {
      finalSalary = decryptData(record.finalSalary);
    } catch (error) {
      console.error("Error decrypting finalSalary:", error.message);
    }

    return {
      id: record._id,
      managerName: record.managerId?.name || "N/A",
      employeeId: record.employeeId?.jobInfo?.employeeId || "N/A",
      employeeName: record.employeeId?.jobInfo?.name || "N/A",
      country: record.country,
      finalSalary,
      payrollDetails,
    };
  });

  res.status(200).json({
    message: `Payrolls for employee: ${employee.jobInfo.name}`,
    total: decryptedData.length,
    data: decryptedData,
  });
});

export const changePasswordEmployee = CatchAsyncError(
  async (req, res, next) => {
    const employeeId = req.user._id;
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return next(new ErrorHandler("All fields are required", 400));
    }

    if (newPassword !== confirmNewPassword) {
      return next(new ErrorHandler("New passwords do not match", 400));
    }

    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

    if (!strongPasswordRegex.test(newPassword)) {
      return next(
        new ErrorHandler(
          "Password must be strong: at least 8 characters, including uppercase, lowercase, number, and special character",
          400
        )
      );
    }

    const employee = await Onboarding.findById(employeeId);
    if (!employee) {
      return next(new ErrorHandler("Employee not found", 404));
    }

    const isPasswordCorrect = await employee.isPasswordCorrect(currentPassword);
    if (!isPasswordCorrect) {
      return next(new ErrorHandler("Current password is incorrect", 401));
    }

    employee.auth.password = newPassword;
    await employee.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  }
);

export const getLeaves = CatchAsyncError(async (req, res, next) => {
  const employeeId = req.user._id;

  const employee = await Onboarding.findById(employeeId);

  if (!employee) {
    return next(new ErrorHandler("Employee not found", 404));
  }

  const { leaveBalances, leaveTaken } = employee;

  const remainingLeaves = {
    sick: leaveBalances.sick - leaveTaken.sick,
    casual: leaveBalances.casual - leaveTaken.casual,
    personal: leaveBalances.personal - leaveTaken.personal,
  };

  res.status(200).json({
    success: true,
    remainingLeaves,
  });
});

// work anniverssary

export const workAnniversary = CatchAsyncError(async (req, res, next) => {
  try {
    const myId = req.user._id;
    console.log("req received for work anniversaries");
    const employees = await Onboarding.find({ companyId: req.user.companyId });

    if (!employees || employees.length === 0) {
      return res
        .status(404)
        .json({ message: "No employees found for this company." });
    }

    const today = new Date();
    const anniversariesToday = [];

    for (const employee of employees) {
      if (employee._id.toString() === myId.toString()) continue;
      const joiningDate = new Date(employee.jobInfo.joiningDate);

      if (
        joiningDate &&
        today.getDate() === joiningDate.getDate() &&
        today.getMonth() === joiningDate.getMonth()
      ) {
        const yearsCompleted = today.getFullYear() - joiningDate.getFullYear();
        anniversariesToday.push({
          employeeId: employee.jobInfo.employeeId,
          name: employee.jobInfo.name,
          yearsCompleted,
          email: employee.jobInfo.email,
          profileImage: employee.profileImage?.url || null,
          wish: "true",
          _id: employee._id,
        });
      }
    }

    if (anniversariesToday.length > 0) {
      return res.status(200).json({
        message: " Work anniversaries today",
        employees: anniversariesToday,
      });
    } else {
      return res.status(200).json({
        message: "No work anniversaries today for this company.",
      });
    }
  } catch (error) {
    console.error("Error in workAnniversary:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

export const getRecentHires = async (req, res, next) => {
  try {
    const myId = req.user._id;
    const today = new Date();
    const fifteenDaysAgo = new Date(today);
    fifteenDaysAgo.setDate(today.getDate() - 15);

    const recentHires = await Onboarding.find({
      companyId: req.user.companyId,
      "jobInfo.joiningDate": {
        $gte: fifteenDaysAgo,
        $lte: today,
      },
    }).select(
      "jobInfo.name jobInfo.employeeId jobInfo.email jobInfo.department profileImage.url"
    );

    // Filter out the logged-in user
    const filteredHires = recentHires.filter(
      (emp) => emp._id.toString() !== myId.toString()
    );

    if (filteredHires.length === 0) {
      return res.status(200).json({ message: "NO new hires" });
    }

    res.status(200).json({
      message: "recentHires",
      employee: filteredHires.map((emp) => ({
        employeeId: emp.jobInfo.employeeId,
        name: emp.jobInfo.name,
        department: emp.jobInfo.department,
        email: emp.jobInfo.email,
        image: emp?.profileImage?.url || null,
        wish: "true",
        _id: emp._id,
      })),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getTodayBirthdays = async (req, res, next) => {
  try {
    const myId = req.user._id;
    const employees = await BirthdayWish(req.user.companyId);

    if (!employees || employees.length === 0) {
      return res.status(200).json({
        message: "No birthdays today",
        employees: [],
      });
    }

    // Filter out the logged-in user's own birthday
    const filteredEmployees = employees.filter(
      (emp) => emp._id.toString() !== myId.toString()
    );

    if (filteredEmployees.length === 0) {
      return res.status(200).json({
        message: "No birthdays today (excluding your own).",
        employees: [],
      });
    }

    res.status(200).json({
      message: "Today's Birthdays",
      employees: filteredEmployees,
    });
  } catch (error) {
    console.error("Error fetching birthdays:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
