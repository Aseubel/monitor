import axios from "@/utils/request";

export const fetchAreas = async () => {
  try {
    return await axios.get("/commInterface");
  } catch (error) {
    console.error("Error fetching areas:", error);
    throw error;
  }
};
