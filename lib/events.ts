import { EventEmitter } from "events";

// Module-level singleton — survives across requests in the same Node.js process.
// For multi-instance deployments you would replace this with Redis pub/sub.
const emitter = new EventEmitter();
emitter.setMaxListeners(200);

export function emitLeadUpdate() {
  emitter.emit("lead-update");
}

export function onLeadUpdate(handler: () => void) {
  emitter.on("lead-update", handler);
  return () => emitter.off("lead-update", handler);
}
