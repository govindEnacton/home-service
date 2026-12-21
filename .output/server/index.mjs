globalThis.__nitro_main__ = import.meta.url;
import { H3Core, HTTPError, NodeResponse, composeMiddleware, createMatcherFromFind, defineHandler, defineLazyEventHandler, headers, memoizeRouteRulesMatcher, serve, toEventHandler } from "./_libs/h3+rou3+srvx.mjs";
import { promises } from "node:fs";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
// node_modules/nitro/dist/runtime/internal/polyfills/fast-response.mjs
if (globalThis.Response !== NodeResponse) globalThis.Response = NodeResponse;
// node_modules/nitro/dist/runtime/_libs/hookable.mjs
function e$2(t, n, r, i) {
	for (let a = r; a < t.length; a += 1) try {
		let r = i ? i.run(() => t[a](...n)) : t[a](...n);
		if (r && typeof r.then == `function`) return Promise.resolve(r).then(() => e$2(t, n, a + 1, i));
	} catch (e) {
		return Promise.reject(e);
	}
}
var t$1 = class {
	_hooks;
	constructor() {
		this._hooks = {};
	}
	hook(e, t) {
		return !e || typeof t != `function` ? () => {} : (this._hooks[e] = this._hooks[e] || [], this._hooks[e].push(t), () => {
			t &&= (this.removeHook(e, t), void 0);
		});
	}
	removeHook(e, t) {
		let n = this._hooks[e];
		if (n) {
			let r = n.indexOf(t);
			r !== -1 && n.splice(r, 1), n.length === 0 && (this._hooks[e] = void 0);
		}
	}
	callHook(t, ...n) {
		let r = this._hooks[t];
		if (r && r.length !== 0) return e$2(r.slice(), n, 0);
	}
};
// node_modules/nitro/dist/runtime/_libs/ufo.mjs
String.fromCharCode;
var e$1 = /%2f/gi;
function t(e = ``) {
	try {
		return decodeURIComponent(`` + e);
	} catch {
		return `` + e;
	}
}
function n(n) {
	return t(n.replace(e$1, `%252F`));
}
var r = /\/$|\/\?|\/#/;
function a(e = ``, t) {
	return t ? r.test(e) : e.endsWith(`/`);
}
function o(e = ``, t) {
	if (!t) return (a(e) ? e.slice(0, -1) : e) || `/`;
	if (!a(e, !0)) return e || `/`;
	let n = e, r = ``, i = e.indexOf(`#`);
	i !== -1 && (n = e.slice(0, i), r = e.slice(i));
	let [o, ...s] = n.split(`?`);
	return ((o.endsWith(`/`) ? o.slice(0, -1) : o) || `/`) + (s.length > 0 ? `?${s.join(`?`)}` : ``) + r;
}
function c(e = ``) {
	return e.startsWith(`/`);
}
function l(e = ``) {
	return c(e) ? e : `/` + e;
}
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/assets/_id-CSdy63HR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c~Jnw-CqCp0Zq_EXDdrp2pg-TUeMLitqNDyq0efLwtNTU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 76,
		"path": "../public/assets/_id-CSdy63HR.js"
	},
	"/assets/_id-DdXwNxl8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9ab~brTnh7ip8oarx53rB9uCnbUkvIAdjRnzHfxW8Gnnv-g\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 9547,
		"path": "../public/assets/_id-DdXwNxl8.js"
	},
	"/assets/_slug-C9rQiYVx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7ek~gw-YhjMo1sH6nXKW_x8r4D8zRqwwkISmkh4SeLr51vc\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 7636,
		"path": "../public/assets/_slug-C9rQiYVx.js"
	},
	"/assets/_slug-CSdy63HR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c~Jnw-CqCp0Zq_EXDdrp2pg-TUeMLitqNDyq0efLwtNTU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 76,
		"path": "../public/assets/_slug-CSdy63HR.js"
	},
	"/assets/_slug-DErldZvS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"37i~NVjARq2Nhqe_9FZORiJhuQHYm0QweLKsEV_2ei9xhm4\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 3314,
		"path": "../public/assets/_slug-DErldZvS.js"
	},
	"/assets/_view-BG0uFyqY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cfr~Fw0GudSujYlMmOB4TqFPvjehdejq4_DPxTgx36_a6W0\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 45563,
		"path": "../public/assets/_view-BG0uFyqY.js"
	},
	"/assets/_view-CSdy63HR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c~Jnw-CqCp0Zq_EXDdrp2pg-TUeMLitqNDyq0efLwtNTU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 76,
		"path": "../public/assets/_view-CSdy63HR.js"
	},
	"/assets/arrow-left-CGzOOvSD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"62~KeF9NUQsbKJPKqW22HvATEM0ac7jLUe4jnp2UhLWucM\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 194,
		"path": "../public/assets/arrow-left-CGzOOvSD.js"
	},
	"/assets/arrow-right-D-EV5Vj8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"62~ZHerdfG05m4H0DofifvBEkO-fhafGhw1UQbhcRThuAU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 194,
		"path": "../public/assets/arrow-right-D-EV5Vj8.js"
	},
	"/assets/auth-brand-panel-BRJOIyuZ.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"e5~QdnudFqxDDI8l7FfmG8T1y1R_nu3YhtM7fHakHtED00\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 453,
		"path": "../public/assets/auth-brand-panel-BRJOIyuZ.css"
	},
	"/assets/auth-brand-panel-CTpN9M8R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"768~c7DPMtg42saRWJsi_PYfIG7g_XkI8uM0hKrHJ4yB0-I\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 7368,
		"path": "../public/assets/auth-brand-panel-CTpN9M8R.js"
	},
	"/assets/auth-client-LkneMdd6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ut9~yyPSQY1rcPPX_TGp9rq1kOlgBoO5WwzhMnH1xC0W3m8\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 31657,
		"path": "../public/assets/auth-client-LkneMdd6.js"
	},
	"/assets/auth-form-DjmB784_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f5~kfehlRS3o6RGOhH2vzgn9p414dnn8lOCwH--vZCnZGI\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 3557,
		"path": "../public/assets/auth-form-DjmB784_.js"
	},
	"/assets/auth-routes-DrLAxuDe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"61~ClOeW127Vt-AgwYrGX40UPsgjxWryJkfycXIDNnsgrA\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 193,
		"path": "../public/assets/auth-routes-DrLAxuDe.js"
	},
	"/assets/bookings-CSdy63HR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c~Jnw-CqCp0Zq_EXDdrp2pg-TUeMLitqNDyq0efLwtNTU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 76,
		"path": "../public/assets/bookings-CSdy63HR.js"
	},
	"/assets/bookings-Dg6aUGQN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"45f~zkXgfTwBCN7KWzxlhtRH6Gb1xihqvp5Vns9INVN79JA\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 4271,
		"path": "../public/assets/bookings-Dg6aUGQN.js"
	},
	"/assets/check-DS1JeqLJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4p~QDc6FzAGFZikoC_yo_78lTSnI1x8XVIsWlg_HlaMgDw\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 153,
		"path": "../public/assets/check-DS1JeqLJ.js"
	},
	"/assets/chevron-left-B6fmv6YM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4v~75NotPwWpmhwkqAvmGHU0Lq5WO4QQS-i1ZqEu5W5Ni0\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 159,
		"path": "../public/assets/chevron-left-B6fmv6YM.js"
	},
	"/assets/chevron-right-XzRIeWzI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4v~NgEMvlcpS3tHJmHJEyFFzHsHSUsr8O-IsG34Okw08bw\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 159,
		"path": "../public/assets/chevron-right-XzRIeWzI.js"
	},
	"/assets/clock-3-B6agZqNl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"66~fLBzMg3KUcagUQwgrpjouOWa0zuAYzjMeY4ucEGoO3E\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 198,
		"path": "../public/assets/clock-3-B6agZqNl.js"
	},
	"/assets/customer-account-nav-86Eae-UQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"q91~yPTNZfpDg2SHfjsWd9zzPhX9opnEoNADFi7YYmSXAZw\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 26913,
		"path": "../public/assets/customer-account-nav-86Eae-UQ.js"
	},
	"/assets/customer-sign-in-mkbiSoBj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5f9~1YsvKEsZGPUiA0O3LYqe2YaSeG2lNv6TPGLNOKure7M\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 5609,
		"path": "../public/assets/customer-sign-in-mkbiSoBj.js"
	},
	"/assets/dashboard-CSdy63HR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c~Jnw-CqCp0Zq_EXDdrp2pg-TUeMLitqNDyq0efLwtNTU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 76,
		"path": "../public/assets/dashboard-CSdy63HR.js"
	},
	"/assets/dashboard-common-Bu7bj40t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"i5t~OWIGlkHUjwODK3Y54xoZaOHpv5FEFjBmvmQO2irmDvg\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 18621,
		"path": "../public/assets/dashboard-common-Bu7bj40t.js"
	},
	"/assets/dashboard-common-vh-t_kPv.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"enn~htPQk_rZeeHRhcipMlj18STYY_0TyolMC59Qu2i2aZc\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 15095,
		"path": "../public/assets/dashboard-common-vh-t_kPv.css"
	},
	"/assets/dashboard-shell-BXk_eEgV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1k2n~pNHh_LUDlV3IkZii0gutRv7Kwt912yYKl3gUcM40zHQ\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 53335,
		"path": "../public/assets/dashboard-shell-BXk_eEgV.js"
	},
	"/assets/dashboard-wwq9ug9v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"gr9~1gNYPCCnvR0HaVvN01tTBh3XeHPMROgKx-nCVMUVOCU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 17257,
		"path": "../public/assets/dashboard-wwq9ug9v.js"
	},
	"/assets/droplet-4VSc_Y7I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79~-poajYmZ-GxwztjNGR0tWHzv5qWNwykFifrKgjgnILQ\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 233,
		"path": "../public/assets/droplet-4VSc_Y7I.js"
	},
	"/assets/house-DRQbKFl6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7~OnTPntg4A9EJXPgI4SbFUa9_lCCAKXJ9dmAyb0gQw-U\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 327,
		"path": "../public/assets/house-DRQbKFl6.js"
	},
	"/assets/index-BRclnY3I.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"53a~UbQIeaJNXe5meHekRTfInvZolQe3PyoswJEsQxceQU4\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 5226,
		"path": "../public/assets/index-BRclnY3I.css"
	},
	"/assets/index-D8b09jGI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eukn~e_ygBa_hmD6XL6x9tAY7PocO7cgZUHtCgKW7LzA5fJs\"",
		"mtime": "2026-12-21T09:34:52.427Z",
		"size": 490135,
		"path": "../public/assets/index-D8b09jGI.js"
	},
	"/assets/input-CXnSPuTq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8u3~W0eOWzBYjmInRnXoWZG6Qs-XqUDdOi_E9TYcAy1c4Js\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 9155,
		"path": "../public/assets/input-CXnSPuTq.js"
	},
	"/assets/leaflet-src-B37prbkY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4gvl~nkKADTC3BZCSmC5PMWOvaa2QDaULePC6elpsWHLM7Ks\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 148469,
		"path": "../public/assets/leaflet-src-B37prbkY.js"
	},
	"/assets/login-C-H5dz1k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"gn~4bbiCN5spv_TWzNwUq_mqEaBkbj8FoiQtd9KjtWRdNI\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 535,
		"path": "../public/assets/login-C-H5dz1k.js"
	},
	"/assets/login-Ct878QD1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4o~4nmuPIqnoUDLO2yhiY15nDIHqpQPbomsvF7EG2Kecqs\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 152,
		"path": "../public/assets/login-Ct878QD1.js"
	},
	"/assets/login-D3rZRgKV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79~i3ckg2auWBfIvHHsi-QDLCsGfvqgdJJW7lgeKf7MW1w\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 233,
		"path": "../public/assets/login-D3rZRgKV.js"
	},
	"/assets/page-CzN2uELo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a~hTmqCCYh4d1sC7I3VhaJwayLfLOlHSHCa3EiJCHApw4\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 138,
		"path": "../public/assets/page-CzN2uELo.js"
	},
	"/assets/profile-CSdy63HR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c~Jnw-CqCp0Zq_EXDdrp2pg-TUeMLitqNDyq0efLwtNTU\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 76,
		"path": "../public/assets/profile-CSdy63HR.js"
	},
	"/assets/profile-EN8hDwUG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ue~7-l2An6jl6W2dMJZWNdCE2idg6I9pZGO1P9n_vhrEFo\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 974,
		"path": "../public/assets/profile-EN8hDwUG.js"
	},
	"/assets/request-list-Bd-n5neb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bsu~6obMY9l3kNIVJgTooWvCHSXmI65YA9lf7Y94wMP-GbI\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 12190,
		"path": "../public/assets/request-list-Bd-n5neb.js"
	},
	"/assets/routes-CL1cZJcZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eat~RhXUnkr3zNBf1cXFhKQA55h-_h3HRoAipiG_dqzR9Zs\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 14685,
		"path": "../public/assets/routes-CL1cZJcZ.js"
	},
	"/assets/search-Da8B-fPP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6b~yMv-rJqTWBxbALRDAAcLd4iMzggteFQGzuq-JdIYk2Y\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 203,
		"path": "../public/assets/search-Da8B-fPP.js"
	},
	"/assets/signup-BJJirxeb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7a~hgummK_No7gYMR-RmzSYEKyhUynEGrzcfctLGH3u2ac\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 234,
		"path": "../public/assets/signup-BJJirxeb.js"
	},
	"/assets/signup-DK_FRoXU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"55~F0lK6Z5VVmpZ_88jy5gtZPh7J9GA7VYg2GdT59DgijY\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 165,
		"path": "../public/assets/signup-DK_FRoXU.js"
	},
	"/assets/slot-booking-status-Q_-XLIxF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9o~Z8pCrLMVGzdkx5Y5EF0nfUZPl61pnPMcdkoNER3Hphk\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 312,
		"path": "../public/assets/slot-booking-status-Q_-XLIxF.js"
	},
	"/assets/storefront-location-DP2fEXyn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33c~B3kEWnj4Yf3l3Qz6eCO3BZ1X9jwbXOxPz3TXqOgx9wQ\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 3180,
		"path": "../public/assets/storefront-location-DP2fEXyn.js"
	},
	"/assets/styles-CjY6jknS.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"3546~sQtpdhwbMkhHw83hp98ZSNoIy8HoDUgW9K-WZ8wbOCQ\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 103558,
		"path": "../public/assets/styles-CjY6jknS.css"
	},
	"/assets/textarea-CFU9YTE6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"mn~y3yxJm9KOlan55XGSNCw0HDFvuuLT5iI9Dxlg6ha5hc\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 727,
		"path": "../public/assets/textarea-CFU9YTE6.js"
	},
	"/assets/useLocation-vqOm6q3w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43~VZG4khWURyj8hqiFW21ayqL4JsDMezRyqGZjnOn978A\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 131,
		"path": "../public/assets/useLocation-vqOm6q3w.js"
	},
	"/assets/wrench-B0Im9lfz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ac~HFP4P_BSGjsfHgzh2_6tCmKPAX_6Zg--y2uv5_CQ7v0\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 332,
		"path": "../public/assets/wrench-B0Im9lfz.js"
	},
	"/assets/x-D4N6Nh2O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1350~6Xtsg8rjWnlcTIdEvPpc2vwP-vobdb0gLzg6cf7X56k\"",
		"mtime": "2026-12-21T09:34:52.428Z",
		"size": 36e3,
		"path": "../public/assets/x-D4N6Nh2O.js"
	},
	"/catalog/bathroom-cleaning.svg": {
		"type": "image/svg+xml",
		"etag": "\"j1~qi8Zhy8R3znbXIkESFWah23YErWFEAtyo_YziyRAtUk\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 609,
		"path": "../public/catalog/bathroom-cleaning.svg"
	},
	"/catalog/cabinet-hinge-repair.svg": {
		"type": "image/svg+xml",
		"etag": "\"hi~DTUGXrlBRbpuTCm8qcoQgGiYyi0JPaT07KVB-wmdXh0\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 562,
		"path": "../public/catalog/cabinet-hinge-repair.svg"
	},
	"/catalog/carpentry-inspection.svg": {
		"type": "image/svg+xml",
		"etag": "\"hr~39ABwkCIjvn8NjRbTU5UcCZiAPBl6LKBSJxVobditbo\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 571,
		"path": "../public/catalog/carpentry-inspection.svg"
	},
	"/catalog/general.svg": {
		"type": "image/svg+xml",
		"etag": "\"fp~YE48DGBMhdAghRHx0gxd3JNUxI6BrEURc2AmiHj8EuY\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 505,
		"path": "../public/catalog/general.svg"
	},
	"/catalog/kitchen-surface-cleaning.svg": {
		"type": "image/svg+xml",
		"etag": "\"ib~osxsdSXbePD2mHHsfa90nHSCmJ1I4aUo2PYI5O6jGJ4\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 587,
		"path": "../public/catalog/kitchen-surface-cleaning.svg"
	},
	"/catalog/plumbing-inspection.svg": {
		"type": "image/svg+xml",
		"etag": "\"hf~0ikUzCDP_hFKbk0DJvjDUqn9B5NYThGvIgrB0-Ba2oY\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 559,
		"path": "../public/catalog/plumbing-inspection.svg"
	},
	"/catalog/refrigerator-repair.svg": {
		"type": "image/svg+xml",
		"etag": "\"k1~AFeC-VI6pdyQwrGY__N2TI5fOyfHjxG32x2MFCqSs6A\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 641,
		"path": "../public/catalog/refrigerator-repair.svg"
	},
	"/catalog/sofa-cleaning.svg": {
		"type": "image/svg+xml",
		"etag": "\"lt~9vHdAslZFx_Dw9wy4N7KMJ2hOxct9-G4OYlDLuMbHqQ\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 701,
		"path": "../public/catalog/sofa-cleaning.svg"
	},
	"/catalog/tap-repair.svg": {
		"type": "image/svg+xml",
		"etag": "\"j8~N9WoRYCv1aSHEdIi5vFKiI1DeAUq15BDJGUcI88WLZg\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 616,
		"path": "../public/catalog/tap-repair.svg"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"4fe~REqSK94mTNQRrdC6nANQpItNyaXxVrU4zH08-fs2O08\"",
		"mtime": "2026-12-21T09:34:53.000Z",
		"size": 4590,
		"path": "../public/favicon.ico"
	},
	"/file.svg": {
		"type": "image/svg+xml",
		"etag": "\"c7~K2eBLDJcGZoCU2zb7qDFk6cvcH0yO3LuPgjbqwZ1O9Q\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 391,
		"path": "../public/file.svg"
	},
	"/fonts/plus-jakarta-sans-LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"4dm~4H_RFnwqqqb7ll3Wbh5zsTyclbdrLWSLbpOHgPMLN68\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 4534,
		"path": "../public/fonts/plus-jakarta-sans-LICENSE.txt"
	},
	"/fonts/plus-jakarta-sans.woff2": {
		"type": "font/woff2",
		"etag": "\"qmk~FT_IW3Api-6x1hpfcjMxZJ5_I7t3MCpm5hyz4vvbXnk\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 27348,
		"path": "../public/fonts/plus-jakarta-sans.woff2"
	},
	"/globe.svg": {
		"type": "image/svg+xml",
		"etag": "\"10b~thS5vxg5JZV2YayFFJj-HYAp_UOmL7_thvniYkpX588\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 1035,
		"path": "../public/globe.svg"
	},
	"/next.svg": {
		"type": "image/svg+xml",
		"etag": "\"1av~VZld-tbstJRaHoVt3KA8XhaqW_E_0htN9qdK55NXvPw\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 1375,
		"path": "../public/next.svg"
	},
	"/vercel.svg": {
		"type": "image/svg+xml",
		"etag": "\"40~8IEzey_uY1tFW2MnVAaj5_OdagFOJa2Q2rWmfmKhKsQ\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 128,
		"path": "../public/vercel.svg"
	},
	"/window.svg": {
		"type": "image/svg+xml",
		"etag": "\"c1~ZEdoxKrrR2e84pM0TusMEl-4BKlNgBRAQkByIC2F46E\"",
		"mtime": "2026-12-21T09:34:52.991Z",
		"size": 385,
		"path": "../public/window.svg"
	}
};
// #nitro/virtual/public-assets-node
var MAX_BUFFERED_SIZE = 2 ** 30;
function readAsset(id, range) {
	const path = resolve(dirname(fileURLToPath(globalThis.__nitro_main__)), public_assets_data_default[id].path);
	return (range || public_assets_data_default[id].size > MAX_BUFFERED_SIZE ? readStream(path, range) : promises.readFile(path)).catch((error) => {
		if (error?.code !== "ENOENT") throw error;
	});
}
async function readStream(path, range) {
	const handle = await promises.open(path);
	return Readable.toWeb(handle.createReadStream(range && {
		start: range.start,
		end: range.end
	}));
}
// #nitro/virtual/public-assets
var publicAssetBases = { "/assets/": { "maxAge": 31536e3 } };
function isPublicAssetURL(id = "") {
	return !!public_assets_data_default[id] || isPublicAssetBaseURL(id) || !!id && !!public_assets_data_default[(id.endsWith("/") ? id : id + "/") + "index.html"];
}
function isPublicAssetBaseURL(id = "") {
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
var _exts = [
	"",
	".br",
	".gz",
	".zst"
];
var _INDEX = _exts.length;
var _servable;
function _getServable() {
	if (!_servable) {
		const servable = /* @__PURE__ */ new Map();
		for (const assetId in public_assets_data_default) {
			const plainId = assetId.replace(/\.(gz|br|zst)$/, "");
			const ext = _exts.indexOf(assetId.slice(plainId.length));
			_flag(servable, assetId, 1);
			if (ext) _flag(servable, plainId, 1 << ext);
			if (plainId.endsWith("/index.html")) {
				const dir = plainId.slice(0, -10);
				_flag(servable, dir, 1 << _INDEX + ext);
				if (dir !== "/") _flag(servable, dir.slice(0, -1), 1 << _INDEX + ext);
			}
		}
		_servable = servable;
	}
	return _servable;
}
function _flag(servable, id, flag) {
	servable.set(id, (servable.get(id) || 0) | flag);
}
function hasAsset(id = "") {
	return _getServable().has(id);
}
var _ENCODED = (1 << _INDEX) - 1 & -2;
var _ENCODED_MASK = _ENCODED | _ENCODED << _INDEX;
function hasEncodedVariants(id = "") {
	return !!((_getServable().get(id) || 0) & _ENCODED_MASK);
}
function resolveAsset(id, encodings) {
	const flags = _getServable().get(id);
	if (flags) for (const encoding of encodings) {
		const ext = _exts.indexOf(encoding);
		if (ext < 0) continue;
		if (flags & 1 << ext) return id + encoding;
		if (flags & 1 << _INDEX + ext) return (id.endsWith("/") ? id : id + "/") + "index.html" + encoding;
	}
}
// node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var Encodings = {
	br: ".br",
	gzip: ".gz",
	zstd: ".zst",
	identity: ""
};
var encodingsCache = /* @__PURE__ */ new Map();
var noCacheHeaders = { "cache-control": "no-store" };
var RANGE_RE = /^bytes=(\d*)-(\d*)$/i;
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	const path = l(o(event.url.pathname));
	let id = path.includes("%") ? n(path) : path;
	if (!hasAsset(id) && !isPublicAssetBaseURL(id)) return;
	const encodings = getEncodings(event.req.headers.get("accept-encoding") || "");
	const assetId = resolveAsset(id, encodings);
	const asset = assetId ? getAsset(assetId) : void 0;
	if (hasEncodedVariants(id)) {
		event.res.headers.append("Vary", "Accept-Encoding");
		event.res.errHeaders.append("Vary", "Accept-Encoding");
	}
	if (!asset) {
		if (isPublicAssetURL(id)) throw new HTTPError({
			status: 404,
			headers: noCacheHeaders
		});
		return;
	}
	id = assetId;
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", asset._lastModified ??= new Date(asset.mtime).toUTCString());
	const precondition = evaluatePreconditions(event.req.headers, asset);
	if (precondition === 412) throw new HTTPError({
		status: 412,
		headers: noCacheHeaders
	});
	if (precondition === 304) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	let range;
	if (!asset.encoding && asset.size > 0) {
		event.res.headers.set("Accept-Ranges", "bytes");
		const ifRange = event.req.headers.get("if-range");
		if (event.req.method === "GET" && (!ifRange || ifRange === asset.etag && !ifRange.startsWith("W/"))) range = parseRange(event.req.headers.get("range") || "", asset.size);
	}
	if (range === "unsatisfiable") throw new HTTPError({
		status: 416,
		headers: {
			...noCacheHeaders,
			"Content-Range": `bytes */${asset.size}`
		}
	});
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	const toBody = (data) => {
		assertAssetData(data);
		if (event.req.method === "HEAD" && data instanceof ReadableStream) data.cancel().catch(() => {});
		if (!range) return data;
		const length = range.end - range.start + 1;
		event.res.status = 206;
		event.res.headers.set("Content-Range", `bytes ${range.start}-${range.end}/${asset.size}`);
		event.res.headers.set("Content-Length", length.toString());
		return data instanceof Uint8Array && data.byteLength > length ? data.subarray(range.start, range.end + 1) : data;
	};
	const data = range ? readAsset(id, range) : readAsset(id);
	return typeof data?.then === "function" ? data.then(toBody) : toBody(data);
});
function assertAssetData(data) {
	if (data === null || data === void 0) throw new HTTPError({
		status: 404,
		headers: noCacheHeaders
	});
	return data;
}
function evaluatePreconditions(headers, asset) {
	const ifMatch = headers.get("if-match");
	if (ifMatch === null ? isModifiedSince(asset.mtime, headers.get("if-unmodified-since")) : !matchesETag(ifMatch, asset.etag, true)) return 412;
	const ifNoneMatch = headers.get("if-none-match");
	if (ifNoneMatch === null ? isModifiedSince(asset.mtime, headers.get("if-modified-since")) === false : matchesETag(ifNoneMatch, asset.etag, false)) return 304;
}
function matchesETag(header, etag, strong) {
	if (header.trim() === "*") return true;
	if (!etag || strong && etag.startsWith("W/")) return false;
	const opaque = etag.replace(/^W\//, "");
	return header.split(",").some((candidate) => {
		candidate = candidate.trim();
		return strong ? candidate === etag : candidate.replace(/^W\//, "") === opaque;
	});
}
function isModifiedSince(mtime, header) {
	if (!header) return;
	const since = Date.parse(header);
	const modified = Date.parse(mtime);
	if (Number.isNaN(since) || Number.isNaN(modified)) return;
	return Math.floor(modified / 1e3) * 1e3 > since;
}
function getEncodings(header) {
	let encodings = encodingsCache.get(header);
	if (!encodings) {
		encodings = parseAcceptEncoding(header);
		if (header.length > 256) return encodings;
		if (encodingsCache.size >= 64) encodingsCache.delete(encodingsCache.keys().next().value);
		encodingsCache.set(header, encodings);
	}
	return encodings;
}
function parseAcceptEncoding(header) {
	const weights = /* @__PURE__ */ new Map();
	for (const entry of header.split(",")) {
		const [name, ...parameters] = entry.split(";");
		const quality = parameters.map((parameter) => parameter.trim().split("=")).find(([key]) => key.trim().toLowerCase() === "q")?.[1];
		const weight = quality === void 0 ? 1 : Number.parseFloat(quality);
		const token = name.trim().toLowerCase();
		weights.set(token, Math.max(weights.get(token) ?? 0, Number.isNaN(weight) ? 1 : weight));
	}
	const encodings = Object.entries(Encodings).map(([name, ext]) => ({
		ext,
		weight: weights.get(name) ?? weights.get("*") ?? 0
	})).filter((entry) => entry.weight > 0).sort((a, b) => b.weight - a.weight).map((entry) => entry.ext);
	return encodings.includes("") ? encodings : [...encodings, ""];
}
function parseRange(header, size) {
	const match = RANGE_RE.exec(header);
	if (!match || size === 0) return;
	const [, startStr, endStr] = match;
	if (!startStr) {
		if (!endStr) return;
		const suffix = Number(endStr);
		if (suffix === 0) return "unsatisfiable";
		return {
			start: Math.max(size - suffix, 0),
			end: size - 1
		};
	}
	const start = Number(startStr);
	if (endStr && Number(endStr) < start) return;
	if (start >= size) return "unsatisfiable";
	return {
		start,
		end: endStr ? Math.min(Number(endStr), size - 1) : size - 1
	};
}
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = {
		route: "/assets/**",
		rank: 0,
		rules: [{
			name: "headers",
			route: "/assets/**",
			handler: headers,
			options: { "cache-control": "public, max-age=31536000, immutable" }
		}]
	};
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		let s = p.split("/");
		let l = s.length;
		let _w;
		if (l > 1) {
			if (s[1] === "assets") r.push(l > 2 ? {
				data: $0,
				params: {
					"0": _w = p.slice(8),
					_: _w
				}
			} : {
				data: $0,
				params: {}
			});
		}
		return r.reverse();
	};
})();
var _lazy_6324776452065e01 = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_6324776452065e01
	};
	return ((_m, p) => {
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		const w = p.slice(1);
		return {
			data,
			params: w ? {
				"0": w,
				_: w
			} : {}
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
// node_modules/nitro/dist/runtime/internal/error/utils.mjs
function createErrorHeaders(error, event, unhandled) {
	const headers = new Headers(unhandled ? {} : error.headers);
	const errHeaders = event.res?.errHeaders;
	if (errHeaders) for (const [name, value] of errHeaders) if (name === "set-cookie") headers.append(name, value);
	else headers.set(name, value);
	return headers;
}
// node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
			const path = url.pathname === baseURL.slice(0, -1) ? "" : url.pathname.slice(1);
			return {
				status: 302,
				headers: new Headers({ location: `${baseURL}${path}${url.search}` })
			};
		}
	}
	const headers = createErrorHeaders(error, event, unhandled);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => {
		event.context.routeRules = getRouteRules(event.req.method, event.url.pathname).routeRules;
		return findRoute(event.req.method, event.url.pathname);
	};
	h3App["~middleware"].push(createRouteRulesMiddleware());
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~middleware"].push(createCacheRuleMiddleware());
	return h3App;
}
// node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new t$1();
}
function getRouteRules(method, pathname) {
	return matchRouteRules(method, pathname);
}
function createRouteRulesMiddleware() {
	const middleware = (event, next) => {
		const { rules, cache } = resolveRouteRuleChains(event.req.method, event.url.pathname);
		if (cache) event[kCacheRule] = cache;
		return rules ? rules(event, next) : next();
	};
	return markUntraced(middleware);
}
function createCacheRuleMiddleware() {
	const middleware = (event, next) => {
		const cache = event[kCacheRule];
		return cache ? cache(event, next) : next();
	};
	return markUntraced(middleware);
}
var _matchRouteRules;
function matchRouteRules(method, pathname) {
	return (_matchRouteRules ??= memoizeRouteRulesMatcher(createMatcherFromFind(findRouteRules)))(method, pathname);
}
var kCacheRule = /* @__PURE__ */ Symbol("nitro.cacheRule");
var _routeRuleChains = /* @__PURE__ */ new WeakMap();
function resolveRouteRuleChains(method, pathname) {
	const { matchedRules, routeRuleMiddleware } = matchRouteRules(method, pathname);
	if (routeRuleMiddleware.length === 0) return {};
	let chains = _routeRuleChains.get(routeRuleMiddleware);
	if (!chains) {
		const hasCache = !!matchedRules.cache?.handler;
		const rules = hasCache ? routeRuleMiddleware.slice(0, -1) : routeRuleMiddleware;
		chains = {
			rules: rules.length > 0 ? composeMiddleware(rules) : void 0,
			cache: hasCache ? routeRuleMiddleware.at(-1) : void 0
		};
		_routeRuleChains.set(routeRuleMiddleware, chains);
	}
	return chains;
}
function markUntraced(middleware) {
	middleware.__traced__ = true;
	return middleware;
}
// node_modules/nitro/dist/runtime/_libs/croner.mjs
function e(e, t, n, r = 0, i = 0, a = 0, o = 0) {
	let s = e >= 0 && e < 100, c = Date.UTC(s ? e + 400 : e, t, n, r, i, a, o);
	return s ? c - 126227808e5 : c;
}
e(1, 0, 1);
var D = (e) => (e < 10 ? `0` : ``) + e;
({
	everyMinute: `Every minute`,
	everySecond: `Every second`,
	everyXMinutes: (e) => `every ${e} minutes`,
	everyXSeconds: (e) => `every ${e} seconds`,
	everyXHours: (e) => `of every ${e} hours`,
	everyXMonths: (e) => `every ${e} months`,
	everyXYears: (e) => `every ${e} years`,
	timeOfDay: (e, t, n) => `${D(e)}:${D(t)}` + (n === void 0 ? `` : `:${D(n)}`),
	atTime: (e) => `At ${e}`,
	atTimeAndEveryXSeconds: (e, t) => `At ${e}, every ${t} seconds`,
	atTimeAtSecond: (e, t) => `At ${e}, at second ${t}`,
	atPhrase: (e) => `At ${e}`,
	onPhrase: (e) => `on ${e}`,
	inPhrase: (e) => `in ${e}`,
	secondPhrase: (e) => `second ${e}`,
	minutePhrase: (e) => `minute ${e}`,
	minutePastEveryHourPhrase: (e) => `${e} past every hour`,
	hourPhrase: (e) => `of hour ${e}`,
	everyPastPhrase: (e, t) => `${e} past ${t}`,
	pastHourPhrase: (e) => `hour ${e}`,
	yearPhrase: (e) => `year ${e}`,
	dayPhrase: (e) => `day ${e}`,
	lastDayOfMonth: `the last day of the month`,
	lastWeekdayOfMonth: `the last weekday of the month`,
	weekdayNearestDay: (e) => `the weekday nearest day ${e}`,
	lastDayOfWeekOfMonth: (e) => `the last ${e} of the month`,
	nthDayOfWeekOfMonth: (e, t) => `the ${e}${[
		`st`,
		`nd`,
		`rd`
	][e - 1] ?? `th`} ${t} of the month`,
	ifAlso: (e) => `(if it is also ${e})`,
	ifAlsoOneOf: (e) => `(if it is also one of: ${e})`,
	and: `and`,
	serialAnd: `, and`,
	or: `or`,
	dayNames: [
		`Sunday`,
		`Monday`,
		`Tuesday`,
		`Wednesday`,
		`Thursday`,
		`Friday`,
		`Saturday`
	],
	monthNames: [
		`January`,
		`February`,
		`March`,
		`April`,
		`May`,
		`June`,
		`July`,
		`August`,
		`September`,
		`October`,
		`November`,
		`December`
	]
}).timeOfDay;
// node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
// #nitro/virtual/server-entry
var serverEntryOptions = {};
// #nitro/virtual/tracing
var tracingSrvxPlugins = [];
// node_modules/nitro/dist/runtime/internal/serve.mjs
function resolveServeOptions(opts) {
	const { port, hostname, tls, ...entryOptions } = serverEntryOptions;
	const env = globalThis.process?.env || {};
	const _parsedPort = Number.parseInt(env.NITRO_PORT || env.PORT || "");
	const cert = env.NITRO_SSL_CERT;
	const key = env.NITRO_SSL_KEY;
	const socketPath = env.NITRO_UNIX_SOCKET;
	const resolved = {
		...entryOptions,
		port: Number.isNaN(_parsedPort) ? port ?? 3e3 : _parsedPort,
		hostname: env.NITRO_HOST || env.HOST || hostname,
		tls: cert && key ? {
			cert,
			key
		} : tls,
		...opts,
		plugins: [...tracingSrvxPlugins, ...opts.plugins || []]
	};
	for (const runtime of [
		"node",
		"bun",
		"deno"
	]) if (entryOptions[runtime] && opts[runtime]) resolved[runtime] = {
		...entryOptions[runtime],
		...opts[runtime]
	};
	if (socketPath) {
		resolved.node = {
			...resolved.node,
			path: socketPath
		};
		resolved.bun = {
			...resolved.bun,
			unix: socketPath
		};
		resolved.deno = {
			...resolved.deno,
			path: socketPath
		};
	}
	return resolved;
}
// node_modules/nitro/dist/runtime/internal/shutdown.mjs
function setupCloseHooks(server) {
	const closeServer = server.close.bind(server);
	let shutdown;
	let closeHooks;
	server.close = (closeActiveConnections) => {
		const closing = closeServer(closeActiveConnections);
		shutdown ??= callShutdownHooks({
			timeout: resolveShutdownTimeout(server),
			closing
		});
		return closing.finally(() => closeHooks ??= shutdown.then(callCloseHooks));
	};
}
async function callCloseHooks() {
	try {
		await useNitroHooks().callHook("close");
	} catch (error) {
		console.error("[nitro] Error while calling `close` hooks:", error);
	}
}
async function callShutdownHooks({ timeout, closing }) {
	const controller = new AbortController();
	let pending = 0;
	let timer;
	await new Promise((resolve) => {
		timer = setTimeout(() => {
			console.warn(`[nitro] Shutdown did not finish within ${timeout}ms.`);
			controller.abort();
			resolve();
		}, timeout);
		const waitUntil = (promise) => {
			pending++;
			Promise.resolve(promise).catch((error) => console.error("[nitro] Error while shutting down:", error)).finally(() => --pending || resolve());
		};
		waitUntil(closing.catch(() => {}));
		waitUntil(Promise.resolve(useNitroHooks().callHook("shutdown", {
			waitUntil,
			signal: controller.signal
		})));
	});
	clearTimeout(timer);
}
function resolveShutdownTimeout(server) {
	const config = server.options?.gracefulShutdown;
	return (typeof config === "object" && config.gracefulTimeout || Number.parseInt(globalThis.process?.env?.SERVER_SHUTDOWN_TIMEOUT || "") || 5) * 1e3;
}
// node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var nitroApp = useNitroApp();
var server = serve(resolveServeOptions({ fetch: nitroApp.fetch }));
server.ready().catch((error) => {
	console.error("[nitro] Failed to start server:", error);
	process.exit(1);
});
setupCloseHooks(server);
trapUnhandledErrors();
var node_server_default = {};
export { node_server_default as default };
