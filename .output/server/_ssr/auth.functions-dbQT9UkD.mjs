import { createServerRpc } from "./createServerRpc-cwhBdcVU.mjs";
import { createServerFn, getRequestHeaders } from "./ssr.mjs";
import { redirect } from "../_libs/@tanstack/react-router+[...].mjs";
import { auth, emailCustomerAuth, googleCustomerAuth } from "./auth-BJwOL7LG.mjs";
// node_modules/.nitro/vite/services/ssr/assets/auth.functions-dbQT9UkD.js
async function requireGuest() {
	const session = await auth.api.getSession({ headers: getRequestHeaders() });
	if (session?.user.role === "provider") throw redirect({
		to: "/provider/$view",
		params: { view: "overview" },
		replace: true
	});
	if (session?.user.role === "customer") throw redirect({
		to: "/",
		replace: true
	});
	if (session) throw redirect({
		to: "/dashboard",
		replace: true
	});
}
var redirectSignedIn_createServerFn_handler = createServerRpc({
	id: "5d5ed70cbbdf90473a3d488bb4a6a1366e6605918943482ec1100c2358b6140a",
	name: "redirectSignedIn",
	filename: "src/auth.functions.ts"
}, (opts) => redirectSignedIn.__executeServer(opts));
var redirectSignedIn = createServerFn({ method: "GET" }).handler(redirectSignedIn_createServerFn_handler, requireGuest);
var getCustomerSignIn_createServerFn_handler = createServerRpc({
	id: "18b1573759675124a3f53d27d0c4b33d5718fb1c313a289e8b09ea29ced9dd7f",
	name: "getCustomerSignIn",
	filename: "src/auth.functions.ts"
}, (opts) => getCustomerSignIn.__executeServer(opts));
var getCustomerSignIn = createServerFn({ method: "GET" }).handler(getCustomerSignIn_createServerFn_handler, async () => {
	await requireGuest();
	return {
		google: Boolean(googleCustomerAuth),
		email: emailCustomerAuth
	};
});
export { getCustomerSignIn_createServerFn_handler, redirectSignedIn_createServerFn_handler };
