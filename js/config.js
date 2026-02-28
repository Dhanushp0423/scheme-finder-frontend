
const CONFIG = {

  API_BASE_URL: (() => {
    // Check if a production API URL is stored (set after Render deploy)
    const stored = localStorage.getItem("_api_base");
    if (stored) return stored;
    // Auto-detect: if running on localhost, use local backend
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:8080";
    }
    // Production: your Render backend URL
    // ⚠️ REPLACE THIS with your actual Render URL after deploying backend
    return "https://scheme-finder-backend.onrender.com";
  })(),

  TOKEN_KEY:         "sf_access_token",
  REFRESH_TOKEN_KEY: "sf_refresh_token",
  USER_KEY:          "sf_user",
  HOME_URL:          "/index.html",
};

// ── CATEGORY_ICONS — defined once here ────────────────────────
const CATEGORY_ICONS = {
  "Education":   "🎓",
  "Health":      "🏥",
  "Agriculture": "🌾",
  "Housing":     "🏠",
  "Employment":  "💼",
  "Women":       "👩",
  "Children":    "👶",
  "Youth":       "🧑",
  "Social":      "🤝",
  "Finance":     "💰",
  "Sports":      "🏅",
  "Science":     "🔬",
  "Skill":       "🛠️",
  "Banking":     "🏦",
  "Agriculture, Rural & Environment":        "🌾",
  "Banking, Financial Services and Insurance": "🏦",
  "Business & Entrepreneurship":             "💼",
  "Education & Learning":                    "🎓",
  "Health & Wellness":                       "🏥",
  "Housing & Shelter":                       "🏠",
  "Public Safety, Law & Justice":            "⚖️",
  "Science, IT & Communications":            "🔬",
  "Skills & Employment":                     "🛠️",
  "Social Welfare & Empowerment":            "🤝",
  "Sports & Culture":                        "🏅",
  "Transport & Infrastructure":              "🚌",
  "Travel & Tourism":                        "✈️",
  "Utility & Sanitation":                    "🚰",
  "Women and Child":                         "👩",
  "Armed & Defence forces":                  "🎖️",
  "Default":                                 "📋",
};


// const CONFIG = {
//   API_BASE_URL: "http://localhost:8080",
//   TOKEN_KEY: "sf_access_token",
//   REFRESH_TOKEN_KEY: "sf_refresh_token",
//   USER_KEY: "sf_user",
//   HOME_URL: "/index.html",
// };

// const CATEGORY_ICONS = {
//   // Short names (used in SQL inserts)
//   "Education":   "🎓",
//   "Health":      "🏥",
//   "Agriculture": "🌾",
//   "Housing":     "🏠",
//   "Employment":  "💼",
//   "Women":       "👩",
//   "Children":    "👶",
//   "Youth":       "🧑",
//   "Social":      "🤝",
//   "Finance":     "💰",
//   "Sports":      "🏅",
//   "Science":     "🔬",
//   "Skill":       "🛠️",
//   "Banking":     "🏦",
//   // Full DB names (from your categories table)
//   "Agriculture, Rural & Environment":       "🌾",
//   "Banking, Financial Services and Insurance": "🏦",
//   "Business & Entrepreneurship":            "💼",
//   "Education & Learning":                   "🎓",
//   "Health & Wellness":                      "🏥",
//   "Housing & Shelter":                      "🏠",
//   "Public Safety, Law & Justice":           "⚖️",
//   "Science, IT & Communications":           "🔬",
//   "Skills & Employment":                    "🛠️",
//   "Social Welfare & Empowerment":           "🤝",
//   "Sports & Culture":                       "🏅",
//   "Transport & Infrastructure":             "🚌",
//   "Travel & Tourism":                       "✈️",
//   "Utility & Sanitation":                   "🚰",
//   "Women and Child":                        "👩",
//   "Armed & Defence forces":                 "🎖️",
//   "Default":                                "📋",
// };