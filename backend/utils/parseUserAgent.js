import { UAParser } from "ua-parser-js";

export const getDeviceInfo = (req) => {
  const userAgent = req.headers["user-agent"];
  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  return {
    browser: `${result.browser.name} ${result.browser.version}`,
    os: `${result.os.name} ${result.os.version}`,
    device: result.device.type || "Desktop",
  };
};
