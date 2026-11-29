import axios from "axios";

export const getReverseGeocode = async (req, res) => {
  const { lat, lon } = req.query;

  const latNum = parseFloat(lat);
  const lonNum = parseFloat(lon);

  if (isNaN(latNum) || isNaN(lonNum)) {
    return res.status(400).json({
      success: false,
      error: "Latitude and longitude must be valid numbers",
    });
  }

  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/reverse",
      {
        params: {
          format: "jsonv2",
          lat: latNum,
          lon: lonNum,
          zoom: 18,
        },
        headers: {
          "User-Agent": "TrackMyTeam/1.0 (admin@trackmyteam.com)",
        },
      }
    );

    res.status(200).json({
      success: true,
      address: response.data.display_name || "Unknown location",
      raw: response.data,
    });
  } catch (error) {
    if (error.response) {
      const { status, statusText, data } = error.response;
      console.error("Reverse geocoding Error", {
        url: error.config.url,
        params: error.config.params,
        status,
        statusText,
        responseData: data,
      });

      return res.status(status).json({
        success: false,
        error: `Geocoding failed with status ${status} (${statusText})`,
        details: data,
      });
    }

    if (error.request) {
      console.error("No response", {
        requestConfig: error.config,
      });

      return res.status(504).json({
        success: false,
        error: "No response from OpenStreetMap server",
      });
    }

    console.error("Something went wrong", error.message);
    res.status(500).json({
      success: false,
      error: "An unexpected error occurred during geocoding",
    });
  }
};
