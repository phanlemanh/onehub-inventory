import "server-only";

// Server API of the identity module.
export {
  APP_ROLE,
  SET_CONTEXT_SQL,
  SET_ROLE_SQL,
  createPool,
  withCompany,
  type CompanyContext,
  type DbClient,
  type DbPool,
} from "./with-company";
export {
  assertProductionConfig,
  assertStartupConfig,
  AuthConfigError,
  PRODUCTION_VARS,
  STARTUP_VARS,
} from "./config";
export {
  authHandlers,
  currentSession,
  handoverHandlers,
  membersHandlers,
  type CurrentSession,
} from "./runtime";
export {
  actionDoor,
  actionDoorForAnyTab,
  databaseConfigured,
  serverPool,
  sessionDoor,
} from "./runtime";
export { isDoorError, openDoor, type DoorError, type OpenedDoor } from "./action-door";
export {
  captureInviteSender,
  inviteEmail,
  type InviteSender,
  type SentInvite,
} from "./invite-mail";
export { createMembersHandlers, type MembersHandlers } from "./members-http";
export { createHandoverHandlers, type HandoverHandlers } from "./handover-http";
export type {
  HandoverDeps,
  HandoverRow,
  HandOverInput,
  HandOverResult,
  LastHandover,
  Recipient,
  UndoResult,
} from "./handover";
export {
  sessionCompanyName,
  sessionMemberName,
  type LockResult,
  type MemberRow,
  type MembersDeps,
  type RemoveResult,
  type UnlockResult,
} from "./members";
export { requireAction } from "./require-action";
export { createAuthHandlers, type AuthHandlers } from "./http";
export { sessionContext, type CompanyRef, type Session } from "./login";
export { captureSender, codeEmail, type CodeSender, type SentMail } from "./sender";
export { healthOf, type Health, type HealthDeps } from "./health";
export { liveHealth } from "./runtime";
export {
  createAdminLogHandlers,
  readAdminLog,
  type AdminLogBody,
  type AdminLogDeps,
  type AdminLogHandlers,
  type UnitCodes,
} from "./admin-log-http";
export {
  createPermissionsHandlers,
  type PermissionsBody,
  type PermissionsDeps,
  type PermissionsHandlers,
} from "./permission-page-http";
