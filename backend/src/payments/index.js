import cod from "./cod.js";
import khalti from "./khalti.js";
import esewa from "./esewa.js";

// A provider is available only when it has no enabled() check (COD)
// or its credentials are present in .env.
const all = [cod, khalti, esewa];
const active = () => all.filter((p) => (p.enabled ? p.enabled() : true));

export const getProvider = (id) => active().find((p) => p.id === id);

export const listMethods = () =>
  active().map(({ id, label, description }) => ({ id, label, description }));
