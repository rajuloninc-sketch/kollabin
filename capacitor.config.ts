// Capacitor configuration (optional alternative to Bubblewrap TWA if you want native Android plugins)
// Usage:
//   npm i @capacitor/core @capacitor/cli @capacitor/android
//   npx cap sync android && npx cap open android

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://kollabin.vercel.app";

const config = {
  appId: "app.kollabin.android",
  appName: "Kollabin",
  webDir: "public",
  server: {
    url: appUrl,
    cleartext: false,
  },
  android: {
    backgroundColor: "#0F3D2E",
    allowMixedContent: false,
  },
};

export default config;
