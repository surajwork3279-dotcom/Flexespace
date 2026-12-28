// Central Store Facade — PostgreSQL 18 primary store with local JSON dev fallback

export {
  BUNDLED_UPLOADS_DIR,
  DATA_DIR,
  UPLOADS_DIR,
  ensureUploadsDir,
  getDatabaseUrl,
} from "./db/connection";

export {
  createBlog,
  createInquiry,
  deleteBlogById,
  getBlogById,
  getBlogBySlug,
  getBlogs,
  getProperties,
  getPropertyById,
  hydrateBlogDefaults,
  isBlogPubliclyVisible,
  sanitizeBlogSlug,
  updateBlogById,
  updateProperty,
} from "./db/core-entities";

export {
  authenticateUser,
  createUser,
  createUserSession,
  deleteUserById,
  findUserByUsernameOrEmail,
  listAuditLogs,
  listUsers,
  recordAuditLog,
  resolveUserBySessionToken,
  revokeSessionToken,
  ROLE_PERMISSIONS,
  toPublicUser,
  updateUserById,
} from "./db/users";

export {
  checkSlugAvailability,
  createPage,
  deletePageById,
  duplicatePageById,
  getPageById,
  getPageBySlug,
  isReservedSlug,
  listPages,
  normalizePageSlug,
  updatePageById,
} from "./db/pages";

export {
  deleteMediaAssetById,
  getMediaById,
  listMediaAssets,
  registerMediaAsset,
  updateMediaAssetById,
} from "./db/media";

export {
  createRedirect,
  deleteNotFoundLog,
  deleteRedirectById,
  getRedirectById,
  incrementRedirectHit,
  listNotFoundLogs,
  listRedirects,
  normalizeRedirectPath,
  recordNotFoundHit,
  shouldRecord404Path,
  updateNotFoundLog,
  updateRedirectById,
} from "./db/technical-seo";

export {
  createBlogTaxonomy,
  deleteBlogTaxonomy,
  getAllSettings,
  getSetting,
  listBlogTaxonomies,
  listInquiries,
  setSetting,
  type AllSettingsBundle,
  type SettingKey,
} from "./db/settings";

export {
  buildCurrentBackupPayload,
  createBackup,
  createRevision,
  deleteBackupById,
  getBackupById,
  getRevisionById,
  listBackups,
  listRevisions,
  restoreBackupPayload,
  restoreRevisionById,
  validateBackupPayload,
} from "./db/revisions";
