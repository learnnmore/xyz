import maxmind from "maxmind";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let cityLookup;

export async function initGeoIP() {
  const dbPath = path.join(__dirname, "GeoLite2-City.mmdb");
  cityLookup = await maxmind.open(dbPath);
}

export function getLocationFromIP(ip) {
  if (!cityLookup) return { city: "Unknown", country: "Unknown" };
  const result = cityLookup.get(ip);
  return {
    city: result?.city?.names?.en || "Unknown",
    country: result?.country?.names?.en || "Unknown",
  };
}
