export type CamFail = "denied" | "unavailable" | "busy" | "unknown";
export type CamPermission = "granted" | "denied" | "prompt" | "unknown";

export function canUseCamera() {
  return typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function";
}

export function cameraConstraints(facing: "user" | "environment"): MediaStreamConstraints {
  return {
    audio: false,
    video: {
      facingMode: { ideal: facing },
      width: { min: 640, ideal: 1080, max: 1920 },
      height: { min: 640, ideal: 1920, max: 2560 },
      frameRate: { ideal: 30 },
    },
  };
}

export async function openUserMedia(facing: "user" | "environment") {
  if (!canUseCamera()) {
    throw new Error("camera-unavailable");
  }
  return navigator.mediaDevices.getUserMedia(cameraConstraints(facing));
}

export function classifyCameraError(err: unknown): CamFail {
  if (err instanceof Error && err.message === "camera-unavailable") return "unavailable";
  const name = err && typeof err === "object" && "name" in err ? String((err as { name: string }).name) : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") return "denied";
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") return "unavailable";
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
  return "unknown";
}

/** Permissions API is patchy on iOS — treat failures as unknown and still require a gesture. */
export async function queryCameraPermission(): Promise<CamPermission> {
  try {
    const permissions = navigator.permissions;
    if (!permissions?.query) return "unknown";
    const status = await permissions.query({ name: "camera" as PermissionName });
    if (status.state === "granted" || status.state === "denied" || status.state === "prompt") return status.state;
    return "unknown";
  } catch {
    return "unknown";
  }
}
