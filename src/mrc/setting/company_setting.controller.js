import CompanySettings from "./company_setting.model.js";


// export const updateCompanySettingsByScreen = async (req, res) => {
//   try {
//     const { screenName, data } = req.body;
//     const updatedBy = req.user?.userId;
//     console.log(req.body);
//     if (!screenName || !data) {
//       return res.status(400).json({
//         message: "screenName and data are required",
//       });
//     }

//     let settings = await CompanySettings.findOne();

//     if (!settings) {
//       settings = new CompanySettings({});
//     }

//     switch (screenName) {
//       case "companyDetails":
//         settings.companyDetails = { ...settings.companyDetails, ...data };
//         break;

//       case "workingHours":
//         console.log("inside working hours");
//         settings.workingHours = { ...settings.workingHours, ...data };
//         break;

//       case "leavePolicy":
//         settings.leavePolicy = { ...settings.leavePolicy, ...data };
//         break;

//       case "attendancePolicy":
//         settings.attendancePolicy = { ...settings.attendancePolicy, ...data };
//         break;

//       case "loanPolicy":
//         settings.loanPolicy = { ...settings.loanPolicy, ...data };
//         break;

//       case "notificationSettings":
//         settings.notificationSettings = {
//           ...settings.notificationSettings,
//           ...data,
//         };
//         break;

//       case "systemSettings":
//         settings.systemSettings = { ...settings.systemSettings, ...data };
//         break;

//       default:
//         return res.status(400).json({
//           success: false,
//           message: `Invalid screenName: ${screenName}`,
//         });
//     }

//     settings.updatedBy = updatedBy;

//     const updatedSettings = await CompanySettings.findOneAndUpdate(
//       {},
//       settings.toObject(),
//       { new: true, upsert: true, setDefaultsOnInsert: true }
//     );

//     res.status(200).json({
//       message: `${screenName} updated successfully`,
//       data: updatedSettings,
//     });
//   } catch (error) {
//     console.error("Settings Update Error:", error);
//     res.status(500).json({
//       error: error.message,
//     });
//   }
// };

export const createCompanySettings = async (req, res) => {
  try {
    const updatedBy = req.user.userId;
    console.log(updatedBy, "updated by");

    const settings = await CompanySettings.create({
      ...req.body,
      updatedBy,
    });

    res.status(201).json({
      message: "Company settings created successfully",
      data: settings,
    });
  } catch (error) {
    console.error("Settings Create Error:", error);
    res.status(500).json({
      error: error.message,
    });
  }
};

export const getCompanySettings = async (req, res) => {
  try {
    const settings = await CompanySettings.findOne();

    if (!settings) {
      return res.status(404).json({
        message: "Company settings not found",
      });
    }

    res.status(200).json({
      message: "Company settings fetched successfully",
      data: settings,
    });
  } catch (error) {
    console.error("Get Settings Error:", error);
    res.status(500).json({
      error: error.message,
    });
  }
};


export const updateCompanySettingsByScreen = async (req, res) => {
  try {
    const { screenName, data } = req.body;
    const updatedBy = req.user?.userId;

    if (!screenName || !data) {
      return res.status(400).json({
        message: "screenName and data are required",
      });
    }

    let settings = await CompanySettings.findOne();

    if (!settings) {
      settings = new CompanySettings({});
    }

    switch (screenName) {
      case "companyDetails":
        settings.companyDetails = { ...settings.companyDetails, ...data };
        break;

      case "workingHours":
        settings.workingHours = { ...settings.workingHours, ...data };
        break;

      case "leavePolicy":
        settings.leavePolicy = { ...settings.leavePolicy, ...data };
        const sick = settings.leavePolicy.sickLeave || 0;
        const casual = settings.leavePolicy.casualLeave || 0;
        settings.companyDetails.yearlyLeaves = sick + casual;
        break;

      case "attendancePolicy":
        settings.attendancePolicy = { ...settings.attendancePolicy, ...data };
        break;

      case "loanPolicy":
        settings.loanPolicy = { ...settings.loanPolicy, ...data };
        break;

      case "notificationSettings":
        settings.notificationSettings = {
          ...settings.notificationSettings,
          ...data,
        };
        break;

      case "systemSettings":
        settings.systemSettings = { ...settings.systemSettings, ...data };
        break;

      default:
        return res.status(400).json({
          success: false,
          message: `Invalid screenName: ${screenName}`,
        });
    }

    settings.updatedBy = updatedBy;

    const updatedSettings = await CompanySettings.findOneAndUpdate(
      {},
      settings.toObject(),
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      message: `${screenName} updated successfully`,
      data: updatedSettings,
    });
  } catch (error) {
    console.error("Settings Update Error:", error);
    res.status(500).json({
      error: error.message,
    });
  }
};
