export const APP_CONFIG = Object.freeze({
  apiEnabled: true,
  apiBaseUrl: "./api",
  adminWhatsApp: "6282350125251",
  endpoints: Object.freeze({
    pools: "pools.php",
    logs: "logs.php",
    poolRequests: "pool-requests.php",
    announcements: "announcements.php",
    login: "auth.php"
  }),
  storageKeys: Object.freeze({
    pools: "sijaga-tambak-pools-v1",
    logs: "sijaga-tambak-logs-v1",
    poolRequests: "sijaga-tambak-pool-requests-v1",
    announcements: "sijaga-tambak-announcements-v1",
    role: "sijaga-role",
    userName: "sijaga-user-name"
  })
});