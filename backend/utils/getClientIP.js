export function getClientIP(req) {
  const xForwardedFor = req.headers["x-forwarded-for"];
  const proxyClientIP = req.headers["x-real-ip"];

  const ip =
    proxyClientIP ||
    (xForwardedFor && xForwardedFor.split(",").map((ip) => ip.trim())[0]) ||
    req.socket?.remoteAddress ||
    req.connection?.remoteAddress ||
    null;

  if (ip && ip.startsWith("::ffff:")) {
    return ip.substring(7);
  }

  return ip;
}
