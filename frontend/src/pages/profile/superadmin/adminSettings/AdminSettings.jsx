import { useState } from "react";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";
import { HiOutlineCheck } from "react-icons/hi";

const SettingsSection = ({ title, children }) => {
  return (
    <div className="card mb-6 fluffy-border">
      <h3 className="text-xl font-bold mb-4 pb-2 border-b border-gray-700">
        {title}
      </h3>
      {children}
    </div>
  );
};

const FormGroup = ({ label, id, children }) => {
  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="block mb-2 text-sm font-medium text-gray-300"
      >
        {label}
      </label>
      {children}
    </div>
  );
};

const ToggleSwitch = ({ id, checked, onChange, label }) => {
  return (
    <label htmlFor={id} className="flex items-center cursor-pointer">
      <div className="relative">
        <input
          id={id}
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={onChange}
        />
        <div
          className={`block w-14 h-8 rounded-full ${
            checked ? "bg-secondary" : "bg-gray-700"
          }`}
        ></div>
        <div
          className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
            checked ? "transform translate-x-full" : ""
          }`}
        ></div>
      </div>
      <div className="ml-3 text-gray-300">{label}</div>
    </label>
  );
};

const AdminSettings = () => {
  const [platformSettings, setPlatformSettings] = useState({
    enableRegistration: true,
    requireEmailVerification: true,
    allowMultipleManagers: true,
    enableApiAccess: false,
    maintenanceMode: false,
  });

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    newCompanyRegistration: true,
    systemUpdates: true,
    securityAlerts: true,
    dailyReportSummary: false,
    employeeActivityAlerts: false,
  });

  // Theme Settings
  const [themeColor, setThemeColor] = useState("dark");

  // Password Policy Settings
  const [passwordPolicy, setPasswordPolicy] = useState({
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    expiryDays: 90,
  });

  // Admin Profile
  const [adminProfile, setAdminProfile] = useState({
    name: "John Administrator",
    email: "admin@hrmsplatform.com",
    phone: "+1 (555) 123-4567",
  });

  // API Keys
  const [apiKeys, setApiKeys] = useState([
    {
      id: 1,
      name: "Production API Key",
      key: "sk_prod_2023_********************3fa8",
      created: "2023-01-15T10:30:00",
      lastUsed: "2023-05-18T14:22:00",
      status: "active",
    },
    {
      id: 2,
      name: "Development API Key",
      key: "sk_dev_2023_********************7bc4",
      created: "2023-02-10T09:15:00",
      lastUsed: "2023-05-17T11:10:00",
      status: "active",
    },
  ]);

  // Handle toggle changes
  const handlePlatformToggle = (setting) => {
    setPlatformSettings({
      ...platformSettings,
      [setting]: !platformSettings[setting],
    });
  };

  const handleNotificationToggle = (setting) => {
    setNotificationSettings({
      ...notificationSettings,
      [setting]: !notificationSettings[setting],
    });
  };

  const handlePasswordPolicyChange = (setting, value) => {
    setPasswordPolicy({
      ...passwordPolicy,
      [setting]: value,
    });
  };

  // Show success message on save
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const handleSaveSettings = () => {
    // In a real app, you would save settings to backend here
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 3000);
  };
  return (
    <SidebarLayoutAdmin>
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">
            Super Admin Settings
          </h1>

          <div>
            <button onClick={handleSaveSettings} className="btn btn-primary">
              Save Settings
            </button>
          </div>
        </div>

        {showSuccessMessage && (
          <div className="bg-green-800 border border-green-700 text-green-100 px-4 py-3 rounded-lg mb-6 flex items-center">
            <HiOutlineCheck className="text-green-400 mr-2" size={20} />
            <span>Settings saved successfully!</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SettingsSection title="Platform Settings">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <ToggleSwitch
                    id="enableRegistration"
                    checked={platformSettings.enableRegistration}
                    onChange={() => handlePlatformToggle("enableRegistration")}
                    label="Enable Company Registration"
                  />
                  <p className="text-xs text-gray-400 mt-1 ml-16">
                    Allow new companies to register on the platform
                  </p>
                </div>

                <div>
                  <ToggleSwitch
                    id="requireEmailVerification"
                    checked={platformSettings.requireEmailVerification}
                    onChange={() =>
                      handlePlatformToggle("requireEmailVerification")
                    }
                    label="Require Email Verification"
                  />
                  <p className="text-xs text-gray-400 mt-1 ml-16">
                    Users must verify email before account activation
                  </p>
                </div>

                <div>
                  <ToggleSwitch
                    id="allowMultipleManagers"
                    checked={platformSettings.allowMultipleManagers}
                    onChange={() =>
                      handlePlatformToggle("allowMultipleManagers")
                    }
                    label="Allow Multiple Managers"
                  />
                  <p className="text-xs text-gray-400 mt-1 ml-16">
                    Companies can have multiple manager accounts
                  </p>
                </div>

                <div>
                  <ToggleSwitch
                    id="enableApiAccess"
                    checked={platformSettings.enableApiAccess}
                    onChange={() => handlePlatformToggle("enableApiAccess")}
                    label="Enable API Access"
                  />
                  <p className="text-xs text-gray-400 mt-1 ml-16">
                    Allow API access for integration with other systems
                  </p>
                </div>

                <div>
                  <ToggleSwitch
                    id="maintenanceMode"
                    checked={platformSettings.maintenanceMode}
                    onChange={() => handlePlatformToggle("maintenanceMode")}
                    label="Maintenance Mode"
                  />
                  <p className="text-xs text-gray-400 mt-1 ml-16">
                    Put platform in maintenance mode (users will see message)
                  </p>
                </div>
              </div>
            </SettingsSection>

            <SettingsSection title="Password Policy">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormGroup label="Minimum Password Length" id="minLength">
                  <input
                    type="number"
                    id="minLength"
                    className="input w-full"
                    value={passwordPolicy.minLength}
                    onChange={(e) =>
                      handlePasswordPolicyChange(
                        "minLength",
                        parseInt(e.target.value)
                      )
                    }
                    min="6"
                    max="20"
                  />
                </FormGroup>

                <FormGroup label="Password Expiry (Days)" id="expiryDays">
                  <input
                    type="number"
                    id="expiryDays"
                    className="input w-full"
                    value={passwordPolicy.expiryDays}
                    onChange={(e) =>
                      handlePasswordPolicyChange(
                        "expiryDays",
                        parseInt(e.target.value)
                      )
                    }
                    min="0"
                    max="365"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Set to 0 for no expiration
                  </p>
                </FormGroup>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <ToggleSwitch
                    id="requireUppercase"
                    checked={passwordPolicy.requireUppercase}
                    onChange={() =>
                      handlePasswordPolicyChange(
                        "requireUppercase",
                        !passwordPolicy.requireUppercase
                      )
                    }
                    label="Require Uppercase Letters"
                  />
                </div>

                <div>
                  <ToggleSwitch
                    id="requireLowercase"
                    checked={passwordPolicy.requireLowercase}
                    onChange={() =>
                      handlePasswordPolicyChange(
                        "requireLowercase",
                        !passwordPolicy.requireLowercase
                      )
                    }
                    label="Require Lowercase Letters"
                  />
                </div>

                <div>
                  <ToggleSwitch
                    id="requireNumbers"
                    checked={passwordPolicy.requireNumbers}
                    onChange={() =>
                      handlePasswordPolicyChange(
                        "requireNumbers",
                        !passwordPolicy.requireNumbers
                      )
                    }
                    label="Require Numbers"
                  />
                </div>

                <div>
                  <ToggleSwitch
                    id="requireSpecialChars"
                    checked={passwordPolicy.requireSpecialChars}
                    onChange={() =>
                      handlePasswordPolicyChange(
                        "requireSpecialChars",
                        !passwordPolicy.requireSpecialChars
                      )
                    }
                    label="Require Special Characters"
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection title="API Keys">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="pb-3">API Key Name</th>
                      <th className="pb-3">Key</th>
                      <th className="pb-3">Created</th>
                      <th className="pb-3">Last Used</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {apiKeys.map((apiKey) => (
                      <tr key={apiKey.id} className="hover:bg-primary-light">
                        <td className="py-3 font-medium">{apiKey.name}</td>
                        <td className="py-3 font-mono text-sm">{apiKey.key}</td>
                        <td className="py-3">
                          {new Date(apiKey.created).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          {new Date(apiKey.lastUsed).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          <span
                            className={`badge ${
                              apiKey.status === "active"
                                ? "badge-active"
                                : "badge-inactive"
                            }`}
                          >
                            {apiKey.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button className="btn bg-primary-light hover:bg-primary text-gray-300 hover:text-white text-sm px-3 py-1">
                            Revoke
                          </button>
                          <button className="btn bg-primary-light hover:bg-primary text-gray-300 hover:text-white text-sm px-3 py-1">
                            Copy
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="btn bg-primary-light hover:bg-primary text-white mt-4">
                Generate New API Key
              </button>
            </SettingsSection>
          </div>

          <div className="lg:col-span-1">
            <SettingsSection title="Admin Profile">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mr-4">
                  <span className="text-xl font-bold text-white">JA</span>
                </div>
                <div>
                  <h4 className="text-lg font-bold">{adminProfile.name}</h4>
                  <p className="text-secondary">Super Admin</p>
                </div>
              </div>

              <FormGroup label="Name" id="adminName">
                <input
                  type="text"
                  id="adminName"
                  className="input w-full"
                  value={adminProfile.name}
                  onChange={(e) =>
                    setAdminProfile({ ...adminProfile, name: e.target.value })
                  }
                />
              </FormGroup>

              <FormGroup label="Email Address" id="adminEmail">
                <input
                  type="email"
                  id="adminEmail"
                  className="input w-full"
                  value={adminProfile.email}
                  onChange={(e) =>
                    setAdminProfile({ ...adminProfile, email: e.target.value })
                  }
                />
              </FormGroup>

              <FormGroup label="Phone Number" id="adminPhone">
                <input
                  type="tel"
                  id="adminPhone"
                  className="input w-full"
                  value={adminProfile.phone}
                  onChange={(e) =>
                    setAdminProfile({ ...adminProfile, phone: e.target.value })
                  }
                />
              </FormGroup>

              <div className="flex justify-between mt-6">
                <button className="btn bg-primary-light hover:bg-primary text-white">
                  Change Password
                </button>
                <button className="btn btn-primary">Update Profile</button>
              </div>
            </SettingsSection>

            <SettingsSection title="Notification Settings">
              <div className="space-y-4">
                <ToggleSwitch
                  id="newCompanyRegistration"
                  checked={notificationSettings.newCompanyRegistration}
                  onChange={() =>
                    handleNotificationToggle("newCompanyRegistration")
                  }
                  label="New Company Registration"
                />

                <ToggleSwitch
                  id="systemUpdates"
                  checked={notificationSettings.systemUpdates}
                  onChange={() => handleNotificationToggle("systemUpdates")}
                  label="System Updates"
                />

                <ToggleSwitch
                  id="securityAlerts"
                  checked={notificationSettings.securityAlerts}
                  onChange={() => handleNotificationToggle("securityAlerts")}
                  label="Security Alerts"
                />

                <ToggleSwitch
                  id="dailyReportSummary"
                  checked={notificationSettings.dailyReportSummary}
                  onChange={() =>
                    handleNotificationToggle("dailyReportSummary")
                  }
                  label="Daily Report Summary"
                />

                <ToggleSwitch
                  id="employeeActivityAlerts"
                  checked={notificationSettings.employeeActivityAlerts}
                  onChange={() =>
                    handleNotificationToggle("employeeActivityAlerts")
                  }
                  label="Employee Activity Alerts"
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Theme Settings">
              <FormGroup label="Color Theme" id="colorTheme">
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`bg-primary-dark border-2 ${
                      themeColor === "dark"
                        ? "border-secondary"
                        : "border-transparent"
                    } p-4 rounded-lg cursor-pointer`}
                    onClick={() => setThemeColor("dark")}
                  >
                    <div className="h-10 rounded-md bg-primary mb-2"></div>
                    <div className="text-sm font-medium text-center">Dark</div>
                  </div>

                  <div
                    className={`bg-white border-2 ${
                      themeColor === "light"
                        ? "border-secondary"
                        : "border-transparent"
                    } p-4 rounded-lg cursor-pointer`}
                    onClick={() => setThemeColor("light")}
                  >
                    <div className="h-10 rounded-md bg-gray-100 mb-2"></div>
                    <div className="text-sm font-medium text-center text-gray-800">
                      Light
                    </div>
                  </div>
                </div>
              </FormGroup>
            </SettingsSection>
          </div>
        </div>
      </div>
    </SidebarLayoutAdmin>
  );
};

export default AdminSettings;
