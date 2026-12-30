// Preloaded into the Node processes of a service that verify starts (ADR 0052): the stop signal ends Node before it writes its run counts.
// A server with its own handler for the signal keeps it, and this one does nothing.
process.on('SIGTERM', () => { if (process.listenerCount('SIGTERM') === 1) process.exit(143); });
