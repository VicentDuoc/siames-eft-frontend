module.exports = (config) =>
  config.set({
    hostname: "127.0.0.1",
    frameworks: ["jasmine"],
    proxies: { "/gato.webp": "/base/public/gato.webp" },
    files: [
      ".karma/tests.js",
      { pattern: "public/gato.webp", included: false },
    ],
    browsers: [process.env.KARMA_CONTAINER ? "Container" : "ChromeHeadless"],
    customLaunchers: {
      Container: {
        base: "ChromeHeadless",
        flags: ["--no-sandbox", "--disable-gpu"],
      },
    },
    singleRun: true,
  });
