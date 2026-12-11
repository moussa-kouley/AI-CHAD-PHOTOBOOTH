import "server-only";

/**
 * Thin re-exports so print-settings can read/update guest session JSON
 * without importing the full AI transform path (circular deps).
 */
export {
  readEventSession,
  updateEventSessionPrints,
  type EventSessionRecord,
} from "./event-session-store";
