import { ZodISODateTime, _isoDateTime } from "./zod.mjs";
// node_modules/zod/v4/classic/iso.js
function datetime(params) {
	return _isoDateTime(ZodISODateTime, params);
}
export { datetime };
