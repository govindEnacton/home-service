import { Column, Columns, IndexedColumn, Param, PgColumn, PgColumnBuilder, SQL, Schema, Subquery, Table, View, ViewBaseConfig, WithSubquery, and, applyMixins, asc, between, desc, entityKind, eq, exists, fillPlaceholders, getColumnNameAndConfig, getTableColumns, getTableLikeName, getTableName, getTableUniqueName, gt, gte, haveSameKeys, ilike, inArray, is, isConfig, isNotNull, isNull, like, lt, lte, mapResultRow, mapUpdateSet, ne, not, notBetween, notExists, notIlike, notInArray, notLike, or, orderSelectedFields, sql, tracer } from "./drizzle-orm.mjs";
import util from "util";
import crypto$1 from "crypto";
import Stream from "stream";
import fs from "fs";
import os from "os";
import dc from "diagnostics_channel";
import net from "net";
import tls from "tls";
// node_modules/drizzle-orm/alias.js
var ColumnAliasProxyHandler = class {
	constructor(table) {
		this.table = table;
	}
	static [entityKind] = "ColumnAliasProxyHandler";
	get(columnObj, prop) {
		if (prop === "table") return this.table;
		return columnObj[prop];
	}
};
var TableAliasProxyHandler = class {
	constructor(alias, replaceOriginalName) {
		this.alias = alias;
		this.replaceOriginalName = replaceOriginalName;
	}
	static [entityKind] = "TableAliasProxyHandler";
	get(target, prop) {
		if (prop === Table.Symbol.IsAlias) return true;
		if (prop === Table.Symbol.Name) return this.alias;
		if (this.replaceOriginalName && prop === Table.Symbol.OriginalName) return this.alias;
		if (prop === ViewBaseConfig) return {
			...target[ViewBaseConfig],
			name: this.alias,
			isAlias: true
		};
		if (prop === Table.Symbol.Columns) {
			const columns = target[Table.Symbol.Columns];
			if (!columns) return columns;
			const proxiedColumns = {};
			Object.keys(columns).map((key) => {
				proxiedColumns[key] = new Proxy(columns[key], new ColumnAliasProxyHandler(new Proxy(target, this)));
			});
			return proxiedColumns;
		}
		const value = target[prop];
		if (is(value, Column)) return new Proxy(value, new ColumnAliasProxyHandler(new Proxy(target, this)));
		return value;
	}
};
function aliasedTable(table, tableAlias) {
	return new Proxy(table, new TableAliasProxyHandler(tableAlias, false));
}
function aliasedTableColumn(column, tableAlias) {
	return new Proxy(column, new ColumnAliasProxyHandler(new Proxy(column.table, new TableAliasProxyHandler(tableAlias, false))));
}
function mapColumnsInAliasedSQLToAlias(query, alias) {
	return new SQL.Aliased(mapColumnsInSQLToAlias(query.sql, alias), query.fieldAlias);
}
function mapColumnsInSQLToAlias(query, alias) {
	return sql.join(query.queryChunks.map((c) => {
		if (is(c, Column)) return aliasedTableColumn(c, alias);
		if (is(c, SQL)) return mapColumnsInSQLToAlias(c, alias);
		if (is(c, SQL.Aliased)) return mapColumnsInAliasedSQLToAlias(c, alias);
		return c;
	}));
}
// node_modules/drizzle-orm/errors.js
var DrizzleError = class extends Error {
	static [entityKind] = "DrizzleError";
	constructor({ message, cause }) {
		super(message);
		this.name = "DrizzleError";
		this.cause = cause;
	}
};
var DrizzleQueryError = class DrizzleQueryError extends Error {
	constructor(query, params, cause) {
		super(`Failed query: ${query}
params: ${params}`);
		this.query = query;
		this.params = params;
		this.cause = cause;
		Error.captureStackTrace(this, DrizzleQueryError);
		if (cause) this.cause = cause;
	}
};
var TransactionRollbackError = class extends DrizzleError {
	static [entityKind] = "TransactionRollbackError";
	constructor() {
		super({ message: "Rollback" });
	}
};
// node_modules/drizzle-orm/logger.js
var ConsoleLogWriter = class {
	static [entityKind] = "ConsoleLogWriter";
	write(message) {
		console.log(message);
	}
};
var DefaultLogger = class {
	static [entityKind] = "DefaultLogger";
	writer;
	constructor(config) {
		this.writer = config?.writer ?? new ConsoleLogWriter();
	}
	logQuery(query, params) {
		const stringifiedParams = params.map((p) => {
			try {
				return JSON.stringify(p);
			} catch {
				return String(p);
			}
		});
		const paramsStr = stringifiedParams.length ? ` -- params: [${stringifiedParams.join(", ")}]` : "";
		this.writer.write(`Query: ${query}${paramsStr}`);
	}
};
var NoopLogger = class {
	static [entityKind] = "NoopLogger";
	logQuery() {}
};
// node_modules/drizzle-orm/query-promise.js
var QueryPromise = class {
	static [entityKind] = "QueryPromise";
	[Symbol.toStringTag] = "QueryPromise";
	catch(onRejected) {
		return this.then(void 0, onRejected);
	}
	finally(onFinally) {
		return this.then((value) => {
			onFinally?.();
			return value;
		}, (reason) => {
			onFinally?.();
			throw reason;
		});
	}
	then(onFulfilled, onRejected) {
		return this.execute().then(onFulfilled, onRejected);
	}
};
// node_modules/drizzle-orm/pg-core/columns/int.common.js
var PgIntColumnBaseBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgIntColumnBaseBuilder";
	generatedAlwaysAsIdentity(sequence) {
		if (sequence) {
			const { name, ...options } = sequence;
			this.config.generatedIdentity = {
				type: "always",
				sequenceName: name,
				sequenceOptions: options
			};
		} else this.config.generatedIdentity = { type: "always" };
		this.config.hasDefault = true;
		this.config.notNull = true;
		return this;
	}
	generatedByDefaultAsIdentity(sequence) {
		if (sequence) {
			const { name, ...options } = sequence;
			this.config.generatedIdentity = {
				type: "byDefault",
				sequenceName: name,
				sequenceOptions: options
			};
		} else this.config.generatedIdentity = { type: "byDefault" };
		this.config.hasDefault = true;
		this.config.notNull = true;
		return this;
	}
};
// node_modules/drizzle-orm/pg-core/columns/bigint.js
var PgBigInt53Builder = class extends PgIntColumnBaseBuilder {
	static [entityKind] = "PgBigInt53Builder";
	constructor(name) {
		super(name, "number", "PgBigInt53");
	}
	/** @internal */
	build(table) {
		return new PgBigInt53(table, this.config);
	}
};
var PgBigInt53 = class extends PgColumn {
	static [entityKind] = "PgBigInt53";
	getSQLType() {
		return "bigint";
	}
	mapFromDriverValue(value) {
		if (typeof value === "number") return value;
		return Number(value);
	}
};
var PgBigInt64Builder = class extends PgIntColumnBaseBuilder {
	static [entityKind] = "PgBigInt64Builder";
	constructor(name) {
		super(name, "bigint", "PgBigInt64");
	}
	/** @internal */
	build(table) {
		return new PgBigInt64(table, this.config);
	}
};
var PgBigInt64 = class extends PgColumn {
	static [entityKind] = "PgBigInt64";
	getSQLType() {
		return "bigint";
	}
	mapFromDriverValue(value) {
		return BigInt(value);
	}
};
function bigint(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (config.mode === "number") return new PgBigInt53Builder(name);
	return new PgBigInt64Builder(name);
}
// node_modules/drizzle-orm/pg-core/columns/bigserial.js
var PgBigSerial53Builder = class extends PgColumnBuilder {
	static [entityKind] = "PgBigSerial53Builder";
	constructor(name) {
		super(name, "number", "PgBigSerial53");
		this.config.hasDefault = true;
		this.config.notNull = true;
	}
	/** @internal */
	build(table) {
		return new PgBigSerial53(table, this.config);
	}
};
var PgBigSerial53 = class extends PgColumn {
	static [entityKind] = "PgBigSerial53";
	getSQLType() {
		return "bigserial";
	}
	mapFromDriverValue(value) {
		if (typeof value === "number") return value;
		return Number(value);
	}
};
var PgBigSerial64Builder = class extends PgColumnBuilder {
	static [entityKind] = "PgBigSerial64Builder";
	constructor(name) {
		super(name, "bigint", "PgBigSerial64");
		this.config.hasDefault = true;
	}
	/** @internal */
	build(table) {
		return new PgBigSerial64(table, this.config);
	}
};
var PgBigSerial64 = class extends PgColumn {
	static [entityKind] = "PgBigSerial64";
	getSQLType() {
		return "bigserial";
	}
	mapFromDriverValue(value) {
		return BigInt(value);
	}
};
function bigserial(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (config.mode === "number") return new PgBigSerial53Builder(name);
	return new PgBigSerial64Builder(name);
}
// node_modules/drizzle-orm/pg-core/columns/boolean.js
var PgBooleanBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgBooleanBuilder";
	constructor(name) {
		super(name, "boolean", "PgBoolean");
	}
	/** @internal */
	build(table) {
		return new PgBoolean(table, this.config);
	}
};
var PgBoolean = class extends PgColumn {
	static [entityKind] = "PgBoolean";
	getSQLType() {
		return "boolean";
	}
};
function boolean$1(name) {
	return new PgBooleanBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/char.js
var PgCharBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgCharBuilder";
	constructor(name, config) {
		super(name, "string", "PgChar");
		this.config.length = config.length;
		this.config.enumValues = config.enum;
	}
	/** @internal */
	build(table) {
		return new PgChar(table, this.config);
	}
};
var PgChar = class extends PgColumn {
	static [entityKind] = "PgChar";
	length = this.config.length;
	enumValues = this.config.enumValues;
	getSQLType() {
		return this.length === void 0 ? `char` : `char(${this.length})`;
	}
};
function char(a, b = {}) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgCharBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/cidr.js
var PgCidrBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgCidrBuilder";
	constructor(name) {
		super(name, "string", "PgCidr");
	}
	/** @internal */
	build(table) {
		return new PgCidr(table, this.config);
	}
};
var PgCidr = class extends PgColumn {
	static [entityKind] = "PgCidr";
	getSQLType() {
		return "cidr";
	}
};
function cidr(name) {
	return new PgCidrBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/custom.js
var PgCustomColumnBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgCustomColumnBuilder";
	constructor(name, fieldConfig, customTypeParams) {
		super(name, "custom", "PgCustomColumn");
		this.config.fieldConfig = fieldConfig;
		this.config.customTypeParams = customTypeParams;
	}
	/** @internal */
	build(table) {
		return new PgCustomColumn(table, this.config);
	}
};
var PgCustomColumn = class extends PgColumn {
	static [entityKind] = "PgCustomColumn";
	sqlName;
	mapTo;
	mapFrom;
	constructor(table, config) {
		super(table, config);
		this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
		this.mapTo = config.customTypeParams.toDriver;
		this.mapFrom = config.customTypeParams.fromDriver;
	}
	getSQLType() {
		return this.sqlName;
	}
	mapFromDriverValue(value) {
		return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
	}
	mapToDriverValue(value) {
		return typeof this.mapTo === "function" ? this.mapTo(value) : value;
	}
};
function customType(customTypeParams) {
	return (a, b) => {
		const { name, config } = getColumnNameAndConfig(a, b);
		return new PgCustomColumnBuilder(name, config, customTypeParams);
	};
}
// node_modules/drizzle-orm/pg-core/columns/date.common.js
var PgDateColumnBaseBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgDateColumnBaseBuilder";
	defaultNow() {
		return this.default(sql`now()`);
	}
};
// node_modules/drizzle-orm/pg-core/columns/date.js
var PgDateBuilder = class extends PgDateColumnBaseBuilder {
	static [entityKind] = "PgDateBuilder";
	constructor(name) {
		super(name, "date", "PgDate");
	}
	/** @internal */
	build(table) {
		return new PgDate(table, this.config);
	}
};
var PgDate = class extends PgColumn {
	static [entityKind] = "PgDate";
	getSQLType() {
		return "date";
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return new Date(value);
		return value;
	}
	mapToDriverValue(value) {
		return value.toISOString();
	}
};
var PgDateStringBuilder = class extends PgDateColumnBaseBuilder {
	static [entityKind] = "PgDateStringBuilder";
	constructor(name) {
		super(name, "string", "PgDateString");
	}
	/** @internal */
	build(table) {
		return new PgDateString(table, this.config);
	}
};
var PgDateString = class extends PgColumn {
	static [entityKind] = "PgDateString";
	getSQLType() {
		return "date";
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return value;
		return value.toISOString().slice(0, -14);
	}
};
function date(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (config?.mode === "date") return new PgDateBuilder(name);
	return new PgDateStringBuilder(name);
}
// node_modules/drizzle-orm/pg-core/columns/double-precision.js
var PgDoublePrecisionBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgDoublePrecisionBuilder";
	constructor(name) {
		super(name, "number", "PgDoublePrecision");
	}
	/** @internal */
	build(table) {
		return new PgDoublePrecision(table, this.config);
	}
};
var PgDoublePrecision = class extends PgColumn {
	static [entityKind] = "PgDoublePrecision";
	getSQLType() {
		return "double precision";
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return Number.parseFloat(value);
		return value;
	}
};
function doublePrecision(name) {
	return new PgDoublePrecisionBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/inet.js
var PgInetBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgInetBuilder";
	constructor(name) {
		super(name, "string", "PgInet");
	}
	/** @internal */
	build(table) {
		return new PgInet(table, this.config);
	}
};
var PgInet = class extends PgColumn {
	static [entityKind] = "PgInet";
	getSQLType() {
		return "inet";
	}
};
function inet(name) {
	return new PgInetBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/integer.js
var PgIntegerBuilder = class extends PgIntColumnBaseBuilder {
	static [entityKind] = "PgIntegerBuilder";
	constructor(name) {
		super(name, "number", "PgInteger");
	}
	/** @internal */
	build(table) {
		return new PgInteger(table, this.config);
	}
};
var PgInteger = class extends PgColumn {
	static [entityKind] = "PgInteger";
	getSQLType() {
		return "integer";
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return Number.parseInt(value);
		return value;
	}
};
function integer$1(name) {
	return new PgIntegerBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/interval.js
var PgIntervalBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgIntervalBuilder";
	constructor(name, intervalConfig) {
		super(name, "string", "PgInterval");
		this.config.intervalConfig = intervalConfig;
	}
	/** @internal */
	build(table) {
		return new PgInterval(table, this.config);
	}
};
var PgInterval = class extends PgColumn {
	static [entityKind] = "PgInterval";
	fields = this.config.intervalConfig.fields;
	precision = this.config.intervalConfig.precision;
	getSQLType() {
		return `interval${this.fields ? ` ${this.fields}` : ""}${this.precision ? `(${this.precision})` : ""}`;
	}
};
function interval(a, b = {}) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgIntervalBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/json.js
var PgJsonBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgJsonBuilder";
	constructor(name) {
		super(name, "json", "PgJson");
	}
	/** @internal */
	build(table) {
		return new PgJson(table, this.config);
	}
};
var PgJson = class extends PgColumn {
	static [entityKind] = "PgJson";
	constructor(table, config) {
		super(table, config);
	}
	getSQLType() {
		return "json";
	}
	mapToDriverValue(value) {
		return JSON.stringify(value);
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") try {
			return JSON.parse(value);
		} catch {
			return value;
		}
		return value;
	}
};
function json$1(name) {
	return new PgJsonBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/jsonb.js
var PgJsonbBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgJsonbBuilder";
	constructor(name) {
		super(name, "json", "PgJsonb");
	}
	/** @internal */
	build(table) {
		return new PgJsonb(table, this.config);
	}
};
var PgJsonb = class extends PgColumn {
	static [entityKind] = "PgJsonb";
	constructor(table, config) {
		super(table, config);
	}
	getSQLType() {
		return "jsonb";
	}
	mapToDriverValue(value) {
		return JSON.stringify(value);
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") try {
			return JSON.parse(value);
		} catch {
			return value;
		}
		return value;
	}
};
function jsonb(name) {
	return new PgJsonbBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/line.js
var PgLineBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgLineBuilder";
	constructor(name) {
		super(name, "array", "PgLine");
	}
	/** @internal */
	build(table) {
		return new PgLineTuple(table, this.config);
	}
};
var PgLineTuple = class extends PgColumn {
	static [entityKind] = "PgLine";
	getSQLType() {
		return "line";
	}
	mapFromDriverValue(value) {
		const [a, b, c] = value.slice(1, -1).split(",");
		return [
			Number.parseFloat(a),
			Number.parseFloat(b),
			Number.parseFloat(c)
		];
	}
	mapToDriverValue(value) {
		return `{${value[0]},${value[1]},${value[2]}}`;
	}
};
var PgLineABCBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgLineABCBuilder";
	constructor(name) {
		super(name, "json", "PgLineABC");
	}
	/** @internal */
	build(table) {
		return new PgLineABC(table, this.config);
	}
};
var PgLineABC = class extends PgColumn {
	static [entityKind] = "PgLineABC";
	getSQLType() {
		return "line";
	}
	mapFromDriverValue(value) {
		const [a, b, c] = value.slice(1, -1).split(",");
		return {
			a: Number.parseFloat(a),
			b: Number.parseFloat(b),
			c: Number.parseFloat(c)
		};
	}
	mapToDriverValue(value) {
		return `{${value.a},${value.b},${value.c}}`;
	}
};
function line(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (!config?.mode || config.mode === "tuple") return new PgLineBuilder(name);
	return new PgLineABCBuilder(name);
}
// node_modules/drizzle-orm/pg-core/columns/macaddr.js
var PgMacaddrBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgMacaddrBuilder";
	constructor(name) {
		super(name, "string", "PgMacaddr");
	}
	/** @internal */
	build(table) {
		return new PgMacaddr(table, this.config);
	}
};
var PgMacaddr = class extends PgColumn {
	static [entityKind] = "PgMacaddr";
	getSQLType() {
		return "macaddr";
	}
};
function macaddr(name) {
	return new PgMacaddrBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/macaddr8.js
var PgMacaddr8Builder = class extends PgColumnBuilder {
	static [entityKind] = "PgMacaddr8Builder";
	constructor(name) {
		super(name, "string", "PgMacaddr8");
	}
	/** @internal */
	build(table) {
		return new PgMacaddr8(table, this.config);
	}
};
var PgMacaddr8 = class extends PgColumn {
	static [entityKind] = "PgMacaddr8";
	getSQLType() {
		return "macaddr8";
	}
};
function macaddr8(name) {
	return new PgMacaddr8Builder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/numeric.js
var PgNumericBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgNumericBuilder";
	constructor(name, precision, scale) {
		super(name, "string", "PgNumeric");
		this.config.precision = precision;
		this.config.scale = scale;
	}
	/** @internal */
	build(table) {
		return new PgNumeric(table, this.config);
	}
};
var PgNumeric = class extends PgColumn {
	static [entityKind] = "PgNumeric";
	precision;
	scale;
	constructor(table, config) {
		super(table, config);
		this.precision = config.precision;
		this.scale = config.scale;
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return value;
		return String(value);
	}
	getSQLType() {
		if (this.precision !== void 0 && this.scale !== void 0) return `numeric(${this.precision}, ${this.scale})`;
		else if (this.precision === void 0) return "numeric";
		else return `numeric(${this.precision})`;
	}
};
var PgNumericNumberBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgNumericNumberBuilder";
	constructor(name, precision, scale) {
		super(name, "number", "PgNumericNumber");
		this.config.precision = precision;
		this.config.scale = scale;
	}
	/** @internal */
	build(table) {
		return new PgNumericNumber(table, this.config);
	}
};
var PgNumericNumber = class extends PgColumn {
	static [entityKind] = "PgNumericNumber";
	precision;
	scale;
	constructor(table, config) {
		super(table, config);
		this.precision = config.precision;
		this.scale = config.scale;
	}
	mapFromDriverValue(value) {
		if (typeof value === "number") return value;
		return Number(value);
	}
	mapToDriverValue = String;
	getSQLType() {
		if (this.precision !== void 0 && this.scale !== void 0) return `numeric(${this.precision}, ${this.scale})`;
		else if (this.precision === void 0) return "numeric";
		else return `numeric(${this.precision})`;
	}
};
var PgNumericBigIntBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgNumericBigIntBuilder";
	constructor(name, precision, scale) {
		super(name, "bigint", "PgNumericBigInt");
		this.config.precision = precision;
		this.config.scale = scale;
	}
	/** @internal */
	build(table) {
		return new PgNumericBigInt(table, this.config);
	}
};
var PgNumericBigInt = class extends PgColumn {
	static [entityKind] = "PgNumericBigInt";
	precision;
	scale;
	constructor(table, config) {
		super(table, config);
		this.precision = config.precision;
		this.scale = config.scale;
	}
	mapFromDriverValue = BigInt;
	mapToDriverValue = String;
	getSQLType() {
		if (this.precision !== void 0 && this.scale !== void 0) return `numeric(${this.precision}, ${this.scale})`;
		else if (this.precision === void 0) return "numeric";
		else return `numeric(${this.precision})`;
	}
};
function numeric(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	const mode = config?.mode;
	return mode === "number" ? new PgNumericNumberBuilder(name, config?.precision, config?.scale) : mode === "bigint" ? new PgNumericBigIntBuilder(name, config?.precision, config?.scale) : new PgNumericBuilder(name, config?.precision, config?.scale);
}
// node_modules/drizzle-orm/pg-core/columns/point.js
var PgPointTupleBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgPointTupleBuilder";
	constructor(name) {
		super(name, "array", "PgPointTuple");
	}
	/** @internal */
	build(table) {
		return new PgPointTuple(table, this.config);
	}
};
var PgPointTuple = class extends PgColumn {
	static [entityKind] = "PgPointTuple";
	getSQLType() {
		return "point";
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") {
			const [x, y] = value.slice(1, -1).split(",");
			return [Number.parseFloat(x), Number.parseFloat(y)];
		}
		return [value.x, value.y];
	}
	mapToDriverValue(value) {
		return `(${value[0]},${value[1]})`;
	}
};
var PgPointObjectBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgPointObjectBuilder";
	constructor(name) {
		super(name, "json", "PgPointObject");
	}
	/** @internal */
	build(table) {
		return new PgPointObject(table, this.config);
	}
};
var PgPointObject = class extends PgColumn {
	static [entityKind] = "PgPointObject";
	getSQLType() {
		return "point";
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") {
			const [x, y] = value.slice(1, -1).split(",");
			return {
				x: Number.parseFloat(x),
				y: Number.parseFloat(y)
			};
		}
		return value;
	}
	mapToDriverValue(value) {
		return `(${value.x},${value.y})`;
	}
};
function point(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (!config?.mode || config.mode === "tuple") return new PgPointTupleBuilder(name);
	return new PgPointObjectBuilder(name);
}
// node_modules/drizzle-orm/pg-core/columns/postgis_extension/utils.js
function hexToBytes(hex) {
	const bytes = [];
	for (let c = 0; c < hex.length; c += 2) bytes.push(Number.parseInt(hex.slice(c, c + 2), 16));
	return new Uint8Array(bytes);
}
function bytesToFloat64(bytes, offset) {
	const view = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(8));
	for (let i = 0; i < 8; i++) view.setUint8(i, bytes[offset + i]);
	return view.getFloat64(0, true);
}
function parseEWKB(hex) {
	const bytes = hexToBytes(hex);
	let offset = 0;
	const byteOrder = bytes[offset];
	offset += 1;
	const view = new DataView(bytes.buffer);
	const geomType = view.getUint32(offset, byteOrder === 1);
	offset += 4;
	if (geomType & 536870912) {
		view.getUint32(offset, byteOrder === 1);
		offset += 4;
	}
	if ((geomType & 65535) === 1) {
		const x = bytesToFloat64(bytes, offset);
		offset += 8;
		const y = bytesToFloat64(bytes, offset);
		offset += 8;
		return [x, y];
	}
	throw new Error("Unsupported geometry type");
}
// node_modules/drizzle-orm/pg-core/columns/postgis_extension/geometry.js
var PgGeometryBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgGeometryBuilder";
	constructor(name) {
		super(name, "array", "PgGeometry");
	}
	/** @internal */
	build(table) {
		return new PgGeometry(table, this.config);
	}
};
var PgGeometry = class extends PgColumn {
	static [entityKind] = "PgGeometry";
	getSQLType() {
		return "geometry(point)";
	}
	mapFromDriverValue(value) {
		return parseEWKB(value);
	}
	mapToDriverValue(value) {
		return `point(${value[0]} ${value[1]})`;
	}
};
var PgGeometryObjectBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgGeometryObjectBuilder";
	constructor(name) {
		super(name, "json", "PgGeometryObject");
	}
	/** @internal */
	build(table) {
		return new PgGeometryObject(table, this.config);
	}
};
var PgGeometryObject = class extends PgColumn {
	static [entityKind] = "PgGeometryObject";
	getSQLType() {
		return "geometry(point)";
	}
	mapFromDriverValue(value) {
		const parsed = parseEWKB(value);
		return {
			x: parsed[0],
			y: parsed[1]
		};
	}
	mapToDriverValue(value) {
		return `point(${value.x} ${value.y})`;
	}
};
function geometry(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (!config?.mode || config.mode === "tuple") return new PgGeometryBuilder(name);
	return new PgGeometryObjectBuilder(name);
}
// node_modules/drizzle-orm/pg-core/columns/real.js
var PgRealBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgRealBuilder";
	constructor(name, length) {
		super(name, "number", "PgReal");
		this.config.length = length;
	}
	/** @internal */
	build(table) {
		return new PgReal(table, this.config);
	}
};
var PgReal = class extends PgColumn {
	static [entityKind] = "PgReal";
	constructor(table, config) {
		super(table, config);
	}
	getSQLType() {
		return "real";
	}
	mapFromDriverValue = (value) => {
		if (typeof value === "string") return Number.parseFloat(value);
		return value;
	};
};
function real(name) {
	return new PgRealBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/serial.js
var PgSerialBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgSerialBuilder";
	constructor(name) {
		super(name, "number", "PgSerial");
		this.config.hasDefault = true;
		this.config.notNull = true;
	}
	/** @internal */
	build(table) {
		return new PgSerial(table, this.config);
	}
};
var PgSerial = class extends PgColumn {
	static [entityKind] = "PgSerial";
	getSQLType() {
		return "serial";
	}
};
function serial(name) {
	return new PgSerialBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/smallint.js
var PgSmallIntBuilder = class extends PgIntColumnBaseBuilder {
	static [entityKind] = "PgSmallIntBuilder";
	constructor(name) {
		super(name, "number", "PgSmallInt");
	}
	/** @internal */
	build(table) {
		return new PgSmallInt(table, this.config);
	}
};
var PgSmallInt = class extends PgColumn {
	static [entityKind] = "PgSmallInt";
	getSQLType() {
		return "smallint";
	}
	mapFromDriverValue = (value) => {
		if (typeof value === "string") return Number(value);
		return value;
	};
};
function smallint(name) {
	return new PgSmallIntBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/smallserial.js
var PgSmallSerialBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgSmallSerialBuilder";
	constructor(name) {
		super(name, "number", "PgSmallSerial");
		this.config.hasDefault = true;
		this.config.notNull = true;
	}
	/** @internal */
	build(table) {
		return new PgSmallSerial(table, this.config);
	}
};
var PgSmallSerial = class extends PgColumn {
	static [entityKind] = "PgSmallSerial";
	getSQLType() {
		return "smallserial";
	}
};
function smallserial(name) {
	return new PgSmallSerialBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/text.js
var PgTextBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgTextBuilder";
	constructor(name, config) {
		super(name, "string", "PgText");
		this.config.enumValues = config.enum;
	}
	/** @internal */
	build(table) {
		return new PgText(table, this.config);
	}
};
var PgText = class extends PgColumn {
	static [entityKind] = "PgText";
	enumValues = this.config.enumValues;
	getSQLType() {
		return "text";
	}
};
function text$2(a, b = {}) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgTextBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/time.js
var PgTimeBuilder = class extends PgDateColumnBaseBuilder {
	constructor(name, withTimezone, precision) {
		super(name, "string", "PgTime");
		this.withTimezone = withTimezone;
		this.precision = precision;
		this.config.withTimezone = withTimezone;
		this.config.precision = precision;
	}
	static [entityKind] = "PgTimeBuilder";
	/** @internal */
	build(table) {
		return new PgTime(table, this.config);
	}
};
var PgTime = class extends PgColumn {
	static [entityKind] = "PgTime";
	withTimezone;
	precision;
	constructor(table, config) {
		super(table, config);
		this.withTimezone = config.withTimezone;
		this.precision = config.precision;
	}
	getSQLType() {
		return `time${this.precision === void 0 ? "" : `(${this.precision})`}${this.withTimezone ? " with time zone" : ""}`;
	}
};
function time(a, b = {}) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgTimeBuilder(name, config.withTimezone ?? false, config.precision);
}
// node_modules/drizzle-orm/pg-core/columns/timestamp.js
var PgTimestampBuilder = class extends PgDateColumnBaseBuilder {
	static [entityKind] = "PgTimestampBuilder";
	constructor(name, withTimezone, precision) {
		super(name, "date", "PgTimestamp");
		this.config.withTimezone = withTimezone;
		this.config.precision = precision;
	}
	/** @internal */
	build(table) {
		return new PgTimestamp(table, this.config);
	}
};
var PgTimestamp = class extends PgColumn {
	static [entityKind] = "PgTimestamp";
	withTimezone;
	precision;
	constructor(table, config) {
		super(table, config);
		this.withTimezone = config.withTimezone;
		this.precision = config.precision;
	}
	getSQLType() {
		return `timestamp${this.precision === void 0 ? "" : ` (${this.precision})`}${this.withTimezone ? " with time zone" : ""}`;
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return new Date(this.withTimezone ? value : value + "+0000");
		return value;
	}
	mapToDriverValue = (value) => {
		return value.toISOString();
	};
};
var PgTimestampStringBuilder = class extends PgDateColumnBaseBuilder {
	static [entityKind] = "PgTimestampStringBuilder";
	constructor(name, withTimezone, precision) {
		super(name, "string", "PgTimestampString");
		this.config.withTimezone = withTimezone;
		this.config.precision = precision;
	}
	/** @internal */
	build(table) {
		return new PgTimestampString(table, this.config);
	}
};
var PgTimestampString = class extends PgColumn {
	static [entityKind] = "PgTimestampString";
	withTimezone;
	precision;
	constructor(table, config) {
		super(table, config);
		this.withTimezone = config.withTimezone;
		this.precision = config.precision;
	}
	getSQLType() {
		return `timestamp${this.precision === void 0 ? "" : `(${this.precision})`}${this.withTimezone ? " with time zone" : ""}`;
	}
	mapFromDriverValue(value) {
		if (typeof value === "string") return value;
		const shortened = value.toISOString().slice(0, -1).replace("T", " ");
		if (this.withTimezone) {
			const offset = value.getTimezoneOffset();
			return `${shortened}${offset <= 0 ? "+" : "-"}${Math.floor(Math.abs(offset) / 60).toString().padStart(2, "0")}`;
		}
		return shortened;
	}
};
function timestamp$1(a, b = {}) {
	const { name, config } = getColumnNameAndConfig(a, b);
	if (config?.mode === "string") return new PgTimestampStringBuilder(name, config.withTimezone ?? false, config.precision);
	return new PgTimestampBuilder(name, config?.withTimezone ?? false, config?.precision);
}
// node_modules/drizzle-orm/pg-core/columns/uuid.js
var PgUUIDBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgUUIDBuilder";
	constructor(name) {
		super(name, "string", "PgUUID");
	}
	/**
	* Adds `default gen_random_uuid()` to the column definition.
	*/
	defaultRandom() {
		return this.default(sql`gen_random_uuid()`);
	}
	/** @internal */
	build(table) {
		return new PgUUID(table, this.config);
	}
};
var PgUUID = class extends PgColumn {
	static [entityKind] = "PgUUID";
	getSQLType() {
		return "uuid";
	}
};
function uuid(name) {
	return new PgUUIDBuilder(name ?? "");
}
// node_modules/drizzle-orm/pg-core/columns/varchar.js
var PgVarcharBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgVarcharBuilder";
	constructor(name, config) {
		super(name, "string", "PgVarchar");
		this.config.length = config.length;
		this.config.enumValues = config.enum;
	}
	/** @internal */
	build(table) {
		return new PgVarchar(table, this.config);
	}
};
var PgVarchar = class extends PgColumn {
	static [entityKind] = "PgVarchar";
	length = this.config.length;
	enumValues = this.config.enumValues;
	getSQLType() {
		return this.length === void 0 ? `varchar` : `varchar(${this.length})`;
	}
};
function varchar(a, b = {}) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgVarcharBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/vector_extension/bit.js
var PgBinaryVectorBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgBinaryVectorBuilder";
	constructor(name, config) {
		super(name, "string", "PgBinaryVector");
		this.config.dimensions = config.dimensions;
	}
	/** @internal */
	build(table) {
		return new PgBinaryVector(table, this.config);
	}
};
var PgBinaryVector = class extends PgColumn {
	static [entityKind] = "PgBinaryVector";
	dimensions = this.config.dimensions;
	getSQLType() {
		return `bit(${this.dimensions})`;
	}
};
function bit(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgBinaryVectorBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/vector_extension/halfvec.js
var PgHalfVectorBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgHalfVectorBuilder";
	constructor(name, config) {
		super(name, "array", "PgHalfVector");
		this.config.dimensions = config.dimensions;
	}
	/** @internal */
	build(table) {
		return new PgHalfVector(table, this.config);
	}
};
var PgHalfVector = class extends PgColumn {
	static [entityKind] = "PgHalfVector";
	dimensions = this.config.dimensions;
	getSQLType() {
		return `halfvec(${this.dimensions})`;
	}
	mapToDriverValue(value) {
		return JSON.stringify(value);
	}
	mapFromDriverValue(value) {
		return value.slice(1, -1).split(",").map((v) => Number.parseFloat(v));
	}
};
function halfvec(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgHalfVectorBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/vector_extension/sparsevec.js
var PgSparseVectorBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgSparseVectorBuilder";
	constructor(name, config) {
		super(name, "string", "PgSparseVector");
		this.config.dimensions = config.dimensions;
	}
	/** @internal */
	build(table) {
		return new PgSparseVector(table, this.config);
	}
};
var PgSparseVector = class extends PgColumn {
	static [entityKind] = "PgSparseVector";
	dimensions = this.config.dimensions;
	getSQLType() {
		return `sparsevec(${this.dimensions})`;
	}
};
function sparsevec(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgSparseVectorBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/vector_extension/vector.js
var PgVectorBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgVectorBuilder";
	constructor(name, config) {
		super(name, "array", "PgVector");
		this.config.dimensions = config.dimensions;
	}
	/** @internal */
	build(table) {
		return new PgVector(table, this.config);
	}
};
var PgVector = class extends PgColumn {
	static [entityKind] = "PgVector";
	dimensions = this.config.dimensions;
	getSQLType() {
		return `vector(${this.dimensions})`;
	}
	mapToDriverValue(value) {
		return JSON.stringify(value);
	}
	mapFromDriverValue(value) {
		return value.slice(1, -1).split(",").map((v) => Number.parseFloat(v));
	}
};
function vector(a, b) {
	const { name, config } = getColumnNameAndConfig(a, b);
	return new PgVectorBuilder(name, config);
}
// node_modules/drizzle-orm/pg-core/columns/all.js
function getPgColumnBuilders() {
	return {
		bigint,
		bigserial,
		boolean: boolean$1,
		char,
		cidr,
		customType,
		date,
		doublePrecision,
		inet,
		integer: integer$1,
		interval,
		json: json$1,
		jsonb,
		line,
		macaddr,
		macaddr8,
		numeric,
		point,
		geometry,
		real,
		serial,
		smallint,
		smallserial,
		text: text$2,
		time,
		timestamp: timestamp$1,
		uuid,
		varchar,
		bit,
		halfvec,
		sparsevec,
		vector
	};
}
// node_modules/drizzle-orm/pg-core/table.js
var InlineForeignKeys = Symbol.for("drizzle:PgInlineForeignKeys");
var EnableRLS = Symbol.for("drizzle:EnableRLS");
var PgTable = class extends Table {
	static [entityKind] = "PgTable";
	/** @internal */
	static Symbol = Object.assign({}, Table.Symbol, {
		InlineForeignKeys,
		EnableRLS
	});
	/**@internal */
	[InlineForeignKeys] = [];
	/** @internal */
	[EnableRLS] = false;
	/** @internal */
	[Table.Symbol.ExtraConfigBuilder] = void 0;
	/** @internal */
	[Table.Symbol.ExtraConfigColumns] = {};
};
function pgTableWithSchema(name, columns, extraConfig, schema, baseName = name) {
	const rawTable = new PgTable(name, schema, baseName);
	const parsedColumns = typeof columns === "function" ? columns(getPgColumnBuilders()) : columns;
	const builtColumns = Object.fromEntries(Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
		const colBuilder = colBuilderBase;
		colBuilder.setName(name2);
		const column = colBuilder.build(rawTable);
		rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
		return [name2, column];
	}));
	const builtColumnsForExtraConfig = Object.fromEntries(Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
		const colBuilder = colBuilderBase;
		colBuilder.setName(name2);
		return [name2, colBuilder.buildExtraConfigColumn(rawTable)];
	}));
	const table = Object.assign(rawTable, builtColumns);
	table[Table.Symbol.Columns] = builtColumns;
	table[Table.Symbol.ExtraConfigColumns] = builtColumnsForExtraConfig;
	if (extraConfig) table[PgTable.Symbol.ExtraConfigBuilder] = extraConfig;
	return Object.assign(table, { enableRLS: () => {
		table[PgTable.Symbol.EnableRLS] = true;
		return table;
	} });
}
var pgTable = (name, columns, extraConfig) => {
	return pgTableWithSchema(name, columns, extraConfig, void 0);
};
// node_modules/drizzle-orm/pg-core/primary-keys.js
function primaryKey(...config) {
	if (config[0].columns) return new PrimaryKeyBuilder(config[0].columns, config[0].name);
	return new PrimaryKeyBuilder(config);
}
var PrimaryKeyBuilder = class {
	static [entityKind] = "PgPrimaryKeyBuilder";
	/** @internal */
	columns;
	/** @internal */
	name;
	constructor(columns, name) {
		this.columns = columns;
		this.name = name;
	}
	/** @internal */
	build(table) {
		return new PrimaryKey(table, this.columns, this.name);
	}
};
var PrimaryKey = class {
	constructor(table, columns, name) {
		this.table = table;
		this.columns = columns;
		this.name = name;
	}
	static [entityKind] = "PgPrimaryKey";
	columns;
	name;
	getName() {
		return this.name ?? `${this.table[PgTable.Symbol.Name]}_${this.columns.map((column) => column.name).join("_")}_pk`;
	}
};
// node_modules/drizzle-orm/relations.js
var Relation = class {
	constructor(sourceTable, referencedTable, relationName) {
		this.sourceTable = sourceTable;
		this.referencedTable = referencedTable;
		this.relationName = relationName;
		this.referencedTableName = referencedTable[Table.Symbol.Name];
	}
	static [entityKind] = "Relation";
	referencedTableName;
	fieldName;
};
var Relations = class {
	constructor(table, config) {
		this.table = table;
		this.config = config;
	}
	static [entityKind] = "Relations";
};
var One = class One extends Relation {
	constructor(sourceTable, referencedTable, config, isNullable) {
		super(sourceTable, referencedTable, config?.relationName);
		this.config = config;
		this.isNullable = isNullable;
	}
	static [entityKind] = "One";
	withFieldName(fieldName) {
		const relation = new One(this.sourceTable, this.referencedTable, this.config, this.isNullable);
		relation.fieldName = fieldName;
		return relation;
	}
};
var Many = class Many extends Relation {
	constructor(sourceTable, referencedTable, config) {
		super(sourceTable, referencedTable, config?.relationName);
		this.config = config;
	}
	static [entityKind] = "Many";
	withFieldName(fieldName) {
		const relation = new Many(this.sourceTable, this.referencedTable, this.config);
		relation.fieldName = fieldName;
		return relation;
	}
};
function getOperators() {
	return {
		and,
		between,
		eq,
		exists,
		gt,
		gte,
		ilike,
		inArray,
		isNull,
		isNotNull,
		like,
		lt,
		lte,
		ne,
		not,
		notBetween,
		notExists,
		notLike,
		notIlike,
		notInArray,
		or,
		sql
	};
}
function getOrderByOperators() {
	return {
		sql,
		asc,
		desc
	};
}
function extractTablesRelationalConfig(schema, configHelpers) {
	if (Object.keys(schema).length === 1 && "default" in schema && !is(schema["default"], Table)) schema = schema["default"];
	const tableNamesMap = {};
	const relationsBuffer = {};
	const tablesConfig = {};
	for (const [key, value] of Object.entries(schema)) if (is(value, Table)) {
		const dbName = getTableUniqueName(value);
		const bufferedRelations = relationsBuffer[dbName];
		tableNamesMap[dbName] = key;
		tablesConfig[key] = {
			tsName: key,
			dbName: value[Table.Symbol.Name],
			schema: value[Table.Symbol.Schema],
			columns: value[Table.Symbol.Columns],
			relations: bufferedRelations?.relations ?? {},
			primaryKey: bufferedRelations?.primaryKey ?? []
		};
		for (const column of Object.values(value[Table.Symbol.Columns])) if (column.primary) tablesConfig[key].primaryKey.push(column);
		const extraConfig = value[Table.Symbol.ExtraConfigBuilder]?.(value[Table.Symbol.ExtraConfigColumns]);
		if (extraConfig) {
			for (const configEntry of Object.values(extraConfig)) if (is(configEntry, PrimaryKeyBuilder)) tablesConfig[key].primaryKey.push(...configEntry.columns);
		}
	} else if (is(value, Relations)) {
		const dbName = getTableUniqueName(value.table);
		const tableName = tableNamesMap[dbName];
		const relations2 = value.config(configHelpers(value.table));
		let primaryKey;
		for (const [relationName, relation] of Object.entries(relations2)) if (tableName) {
			const tableConfig = tablesConfig[tableName];
			tableConfig.relations[relationName] = relation;
		} else {
			if (!(dbName in relationsBuffer)) relationsBuffer[dbName] = {
				relations: {},
				primaryKey
			};
			relationsBuffer[dbName].relations[relationName] = relation;
		}
	}
	return {
		tables: tablesConfig,
		tableNamesMap
	};
}
function relations(table, relations2) {
	return new Relations(table, (helpers) => Object.fromEntries(Object.entries(relations2(helpers)).map(([key, value]) => [key, value.withFieldName(key)])));
}
function createOne(sourceTable) {
	return function one(table, config) {
		return new One(sourceTable, table, config, config?.fields.reduce((res, f) => res && f.notNull, true) ?? false);
	};
}
function createMany(sourceTable) {
	return function many(referencedTable, config) {
		return new Many(sourceTable, referencedTable, config);
	};
}
function normalizeRelation(schema, tableNamesMap, relation) {
	if (is(relation, One) && relation.config) return {
		fields: relation.config.fields,
		references: relation.config.references
	};
	const referencedTableTsName = tableNamesMap[getTableUniqueName(relation.referencedTable)];
	if (!referencedTableTsName) throw new Error(`Table "${relation.referencedTable[Table.Symbol.Name]}" not found in schema`);
	const referencedTableConfig = schema[referencedTableTsName];
	if (!referencedTableConfig) throw new Error(`Table "${referencedTableTsName}" not found in schema`);
	const sourceTable = relation.sourceTable;
	const sourceTableTsName = tableNamesMap[getTableUniqueName(sourceTable)];
	if (!sourceTableTsName) throw new Error(`Table "${sourceTable[Table.Symbol.Name]}" not found in schema`);
	const reverseRelations = [];
	for (const referencedTableRelation of Object.values(referencedTableConfig.relations)) if (relation.relationName && relation !== referencedTableRelation && referencedTableRelation.relationName === relation.relationName || !relation.relationName && referencedTableRelation.referencedTable === relation.sourceTable) reverseRelations.push(referencedTableRelation);
	if (reverseRelations.length > 1) throw relation.relationName ? /* @__PURE__ */ new Error(`There are multiple relations with name "${relation.relationName}" in table "${referencedTableTsName}"`) : /* @__PURE__ */ new Error(`There are multiple relations between "${referencedTableTsName}" and "${relation.sourceTable[Table.Symbol.Name]}". Please specify relation name`);
	if (reverseRelations[0] && is(reverseRelations[0], One) && reverseRelations[0].config) return {
		fields: reverseRelations[0].config.references,
		references: reverseRelations[0].config.fields
	};
	throw new Error(`There is not enough information to infer relation "${sourceTableTsName}.${relation.fieldName}"`);
}
function createTableRelationsHelpers(sourceTable) {
	return {
		one: createOne(sourceTable),
		many: createMany(sourceTable)
	};
}
function mapRelationalRow(tablesConfig, tableConfig, row, buildQueryResultSelection, mapColumnValue = (value) => value) {
	const result = {};
	for (const [selectionItemIndex, selectionItem] of buildQueryResultSelection.entries()) if (selectionItem.isJson) {
		const relation = tableConfig.relations[selectionItem.tsKey];
		const rawSubRows = row[selectionItemIndex];
		const subRows = typeof rawSubRows === "string" ? JSON.parse(rawSubRows) : rawSubRows;
		result[selectionItem.tsKey] = is(relation, One) ? subRows && mapRelationalRow(tablesConfig, tablesConfig[selectionItem.relationTableTsKey], subRows, selectionItem.selection, mapColumnValue) : subRows.map((subRow) => mapRelationalRow(tablesConfig, tablesConfig[selectionItem.relationTableTsKey], subRow, selectionItem.selection, mapColumnValue));
	} else {
		const value = mapColumnValue(row[selectionItemIndex]);
		const field = selectionItem.field;
		let decoder;
		if (is(field, Column)) decoder = field;
		else if (is(field, SQL)) decoder = field.decoder;
		else decoder = field.sql.decoder;
		result[selectionItem.tsKey] = value === null ? null : decoder.mapFromDriverValue(value);
	}
	return result;
}
// node_modules/postgres/src/errors.js
var PostgresError = class extends Error {
	constructor(x) {
		super(typeof x === "string" ? x : x && x.message);
		this.name = this.constructor.name;
		x && typeof x === "object" && Object.assign(this, x);
	}
	toJSON() {
		return {
			...this,
			message: this.message
		};
	}
};
var Errors = {
	connection,
	postgres,
	generic,
	notSupported
};
function connection(code, options, host, port) {
	const address = options.path || host, error = Object.assign(/* @__PURE__ */ new Error("write " + code + " " + (options.path || host + ":" + port)), {
		code,
		errno: code,
		address
	}, options.path ? {} : { port });
	Error.captureStackTrace(error, connection);
	return error;
}
function postgres(x) {
	const error = new PostgresError(x);
	Error.captureStackTrace(error, postgres);
	return error;
}
function generic(code, message) {
	const error = Object.assign(/* @__PURE__ */ new Error(code + ": " + message), { code });
	Error.captureStackTrace(error, generic);
	return error;
}
function notSupported(x) {
	const error = Object.assign(/* @__PURE__ */ new Error(x + " (B) is not supported"), {
		code: "MESSAGE_NOT_SUPPORTED",
		name: x
	});
	Error.captureStackTrace(error, notSupported);
	return error;
}
function queryError(error, q, debug) {
	if (!error || typeof error !== "object") error = new Error(error);
	if (!q || "query" in error) return error;
	const built = q.built;
	Object.defineProperties(error, {
		query: {
			value: built ? built.text : q.strings[0],
			enumerable: !!debug,
			configurable: true,
			writable: true
		},
		parameters: {
			value: built ? built.values : [],
			enumerable: !!debug,
			configurable: true,
			writable: true
		},
		args: {
			value: q.args,
			enumerable: !!debug,
			configurable: true,
			writable: true
		},
		types: {
			value: built ? built.oids : [],
			enumerable: !!debug,
			configurable: true,
			writable: true
		}
	});
	return error;
}
// node_modules/postgres/src/types.js
var number = (x) => +x;
var bool = (x) => x === "t";
var json = (x) => JSON.parse(x);
var string = (x) => x instanceof Date ? serializeDate(x) : Array.isArray(x) ? serializeArray(x, string) : literal(x) ? JSON.stringify(x) : temporal(x) ? serializeTemporal(x) : "" + x;
var literal = (x) => x !== null && typeof x === "object" && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
var temporals = /* @__PURE__ */ new Map([
	["Temporal.Instant", [1184, (x) => years(x.toString())]],
	["Temporal.ZonedDateTime", [1184, (x) => years(x.toString({
		timeZoneName: "never",
		calendarName: "never"
	}))]],
	["Temporal.PlainDateTime", [1114, (x) => years(x.toString({ calendarName: "never" }))]],
	["Temporal.PlainDate", [1082, (x) => years(x.toString({ calendarName: "never" }))]],
	["Temporal.PlainTime", [1083, (x) => x.toString()]],
	["Temporal.Duration", [1186, (x) => x.sign < 0 ? x.negated().toString().replace(/[\d.]+/g, "-$&") : x.toString()]]
]);
var arrays = {
	16: 1e3,
	17: 1001,
	18: 1002,
	19: 1003,
	20: 1016,
	21: 1005,
	22: 1006,
	23: 1007,
	24: 1008,
	25: 1009,
	26: 1028,
	27: 1010,
	28: 1011,
	29: 1012,
	30: 1013,
	114: 199,
	142: 143,
	600: 1017,
	601: 1018,
	602: 1019,
	603: 1020,
	604: 1027,
	628: 629,
	650: 651,
	700: 1021,
	701: 1022,
	718: 719,
	774: 775,
	790: 791,
	829: 1040,
	869: 1041,
	1033: 1034,
	1042: 1014,
	1043: 1015,
	1082: 1182,
	1083: 1183,
	1114: 1115,
	1184: 1185,
	1186: 1187,
	1266: 1270,
	1560: 1561,
	1562: 1563,
	1700: 1231,
	1790: 2201,
	2202: 2207,
	2203: 2208,
	2204: 2209,
	2205: 2210,
	2206: 2211,
	2249: 2287,
	2275: 1263,
	2950: 2951,
	2970: 2949,
	3220: 3221,
	3614: 3643,
	3615: 3645,
	3734: 3735,
	3769: 3770,
	3802: 3807,
	3904: 3905,
	3906: 3907,
	3908: 3909,
	3910: 3911,
	3912: 3913,
	3926: 3927,
	4072: 4073,
	4089: 4090,
	4096: 4097,
	5038: 5039,
	5069: 271
};
var types = {
	string: {
		to: 25,
		from: null,
		serialize: string
	},
	number: {
		to: 0,
		from: [
			21,
			23,
			26,
			700,
			701
		],
		serialize: string,
		parse: number
	},
	json: {
		to: 114,
		from: [114, 3802],
		serialize: (x) => JSON.stringify(x),
		parse: json
	},
	boolean: {
		to: 16,
		from: [16],
		serialize: (x) => x === true ? "t" : "f",
		parse: bool
	},
	date: {
		to: 1184,
		from: [
			1082,
			1114,
			1184
		],
		serialize: serializeDate,
		parse: null
	},
	bytea: {
		to: 17,
		from: [17],
		serialize: (x) => "\\x" + Buffer.from(x).toString("hex"),
		parse: (x) => Buffer.from(x.slice(2), "hex")
	}
};
var dates = {
	1082: parseDate,
	1114: parseTimestamp,
	1184: parseTimestamptz
};
var elementsOf = {
	1e3: 16,
	1005: 21,
	1007: 23,
	1016: 20
};
var readers = {
	16: binaryArray((x, i) => x[i] === 1),
	21: binaryArray((x, i) => (x[i] << 24 | x[i + 1] << 16) >> 16),
	23: binaryArray((x, i) => x[i] << 24 | x[i + 1] << 16 | x[i + 2] << 8 | x[i + 3]),
	20: binaryArray((x, i) => x.readBigInt64BE(i).toString())
};
function bytes(x, i, end) {
	return Buffer.from(x.subarray(i, end));
}
function binaryArray(read) {
	return function(x, i) {
		const dims = int32(x, i);
		if (dims === 0) return [];
		const sizes = new Array(dims);
		for (let d = 0; d < dims; d++) sizes[d] = int32(x, i + 12 + d * 8);
		let at = i + 12 + dims * 8;
		return level(0);
		function level(d) {
			const n = sizes[d], xs = new Array(n);
			if (d < dims - 1) {
				for (let k = 0; k < n; k++) xs[k] = level(d + 1);
				return xs;
			}
			for (let k = 0; k < n; k++) {
				const length = int32(x, at);
				at += 4;
				if (length === -1) xs[k] = null;
				else {
					xs[k] = read(x, at);
					at += length;
				}
			}
			return xs;
		}
	};
}
function int32(x, i) {
	return x[i] << 24 | x[i + 1] << 16 | x[i + 2] << 8 | x[i + 3];
}
function integer(x, i, end) {
	const negative = x[i] === 45;
	let n = 0;
	for (negative && i++; i < end; i++) n = n * 10 + x[i] - 48;
	return negative ? -n : n;
}
function boolean(x, i) {
	return x[i] === 116;
}
var latin1 = typeof Buffer.prototype.latin1Slice === "function" ? (x, start, end) => x.latin1Slice(start, end) : (x, start, end) => x.toString("latin1", start, end);
function digits$1(x, i, n) {
	let v = 0;
	for (const end = i + n; i < end; i++) {
		const d = x[i] - 48;
		if (d < 0 || d > 9) return -1;
		v = v * 10 + d;
	}
	return v;
}
function clock(x, i, end, zoned) {
	const year = digits$1(x, i, 4);
	if (year < 1e3 || x[i + 4] !== 45 || x[i + 7] !== 45) return NaN;
	const month = digits$1(x, i + 5, 2), day = digits$1(x, i + 8, 2);
	if (end - i === 10) return zoned || month < 1 || day < 1 ? NaN : Date.UTC(year, month - 1, day);
	if (x[i + 10] !== 32 || x[i + 13] !== 58 || x[i + 16] !== 58) return NaN;
	const hour = digits$1(x, i + 11, 2), minute = digits$1(x, i + 14, 2), second = digits$1(x, i + 17, 2);
	let at = i + 19, ms = 0;
	if (x[at] === 46) {
		let scale = 100;
		for (at++; at < end && x[at] >= 48 && x[at] <= 57; at++) {
			ms += (x[at] - 48) * scale;
			scale = scale / 10 | 0;
		}
	}
	let offset = 0;
	if (zoned) {
		const sign = x[at];
		if (sign !== 43 && sign !== 45 || end - at !== 3 && (end - at !== 6 || x[at + 3] !== 58)) return NaN;
		offset = digits$1(x, at + 1, 2) * 60 + (end - at === 6 ? digits$1(x, at + 4, 2) : 0);
		if (offset < 0 || digits$1(x, at + 1, 2) < 0 || end - at === 6 && digits$1(x, at + 4, 2) < 0) return NaN;
		sign === 45 && (offset = -offset);
		at = end;
	}
	if (at !== end || month < 1 || day < 1 || hour < 0 || minute < 0 || second < 0) return NaN;
	return Date.UTC(year, month - 1, day, hour, minute, second, ms) - offset * 6e4;
}
function timestamptz(x, i, end) {
	const t = clock(x, i, end, true);
	return Number.isNaN(t) ? parseTimestamptz(latin1(x, i, end)) : new Date(t);
}
function utcStamp(x, i, end) {
	const t = clock(x, i, end, false);
	return Number.isNaN(t) ? parseDate(latin1(x, i, end)) : new Date(t);
}
var shaped = (is, serialize) => (x) => is(x) ? serialize(x) : string(x);
var shapedTypes = {
	...types,
	boolean: {
		...types.boolean,
		serialize: shaped((x) => typeof x === "boolean", types.boolean.serialize)
	},
	date: {
		...types.date,
		serialize: shaped((x) => x instanceof Date || typeof x === "number", types.date.serialize)
	},
	bytea: {
		...types.bytea,
		serialize: shaped((x) => x instanceof Uint8Array, types.bytea.serialize)
	}
};
function Types(options = {}) {
	const parsers = {}, serializers = {}, elements = {}, decoders = {}, undefinedValue = options.transform && options.transform.undefined;
	Object.entries(arrays).forEach(([oid, array]) => elements[array] = [+oid, +oid === 603 ? ";" : ","]);
	register(options.infer === false ? shapedTypes : types);
	Object.assign(parsers, dates);
	options.infer === false && (parsers[1114] = parseDate);
	const custom = Object.values(options.types || {}), named = custom.filter((x) => [x.to].concat(x.from || []).some((y) => typeof y === "string")), oids = {}, own = /* @__PURE__ */ new Set();
	register(custom.filter((x) => !named.includes(x)));
	custom.forEach((x) => [x.to].concat(x.from || []).forEach((oid) => own.add(oid)));
	const keys = options.transform && options.transform.json && options.transform.column.to;
	keys && [114, 3802].forEach((oid) => own.has(oid) || (serializers[oid] = renamed(serializers[oid], keys)));
	const bases = {};
	return {
		parser,
		decoder,
		known,
		unknown,
		binary,
		serializer,
		load,
		infer,
		resolve,
		named: named.length > 0,
		plain: !custom.some((x) => x.serialize),
		parsers,
		serializers
	};
	function binary(oid) {
		if (own.has(oid)) return null;
		if (oid === 17) return parsers[17] === types.bytea.parse ? bytes : null;
		const element = elementsOf[oid];
		return element !== void 0 && !own.has(element) && (element !== 20 || !(20 in parsers)) ? readers[element] : null;
	}
	function unknown(oids) {
		for (let i = 0; i < oids.length; i++) {
			const oid = oids[i];
			if (oid >= 16384 && !(oid in parsers) && !(oid in serializers) && !(oid in elements) && !(oid in bases)) return true;
		}
		return false;
	}
	function known(oid) {
		return oid in serializers || oid in elements;
	}
	function resolve(type) {
		return typeof type === "string" ? oids[type] || 0 : type;
	}
	function decoder(oid, parse) {
		return parse === number && (oid === 21 || oid === 23 || oid === 26) ? integer : parse === bool && oid === 16 ? boolean : parse === parseTimestamptz && oid === 1184 ? timestamptz : parse === parseDate && (oid === 1114 || oid === 1082) ? utcStamp : oid in decoders && decoders[oid].parse === parse ? decoders[oid].decode : null;
	}
	function register(xs) {
		Object.values(xs).forEach((x) => {
			const from = [].concat(x.from || []);
			x.parse && from.forEach((oid) => parsers[oid] = x.parse);
			x.parse && x.decode && from.forEach((oid) => decoders[oid] = x);
			if (x.serialize) {
				serializers[x.to] = x.serialize;
				from.forEach((oid) => serializers[oid] = x.serialize);
			}
		});
	}
	function parser(oid) {
		if (oid in parsers) return parsers[oid];
		if (oid in bases) return parsers[oid] = parser(bases[oid]);
		if (oid in elements) {
			const [element, delimiter] = elements[oid], parse = parser(element);
			return parsers[oid] = (x) => parseArray(x, parse === identity ? null : parse, delimiter);
		}
		return identity;
	}
	function serializer(oid) {
		if (oid in serializers) return serializers[oid];
		if (oid in bases) return serializers[oid] = serializer(bases[oid]);
		if (oid in elements) {
			const [element, delimiter] = elements[oid], serialize = serializer(element);
			return serializers[oid] = (xs) => Array.isArray(xs) ? serializeArray(xs, serialize, delimiter, undefinedValue) : serialize(xs);
		}
		return string;
	}
	function load(run) {
		return Promise.all([fetched(run), named.length && names(run)]);
	}
	async function names(run) {
		const wanted = [...new Set(named.flatMap((x) => [x.to].concat(x.from || [])).filter((x) => typeof x === "string"))], rows = await run("select t.oid::int, t.typarray::int as array, t.typdelim as delimiter, t.typname as name, n.nspname as schema, pg_catalog.pg_type_is_visible(t.oid) as visible from pg_catalog.pg_type t join pg_catalog.pg_namespace n on n.oid = t.typnamespace where t.typname in (" + wanted.map((x) => "'" + x.split(".").pop().replace(/'/g, "''") + "'").join(",") + ")"), missing = [];
		wanted.forEach((x) => {
			const [schema, name] = x.includes(".") ? x.split(".") : [null, x], row = rows.find((r) => r.name === name && (schema ? r.schema === schema : r.visible));
			row ? (oids[x] = row.oid, row.array && !(row.array in elements) && (elements[row.array] = [row.oid, row.delimiter])) : missing.push(x);
		});
		if (missing.length) throw Errors.generic("TYPE_NOT_FOUND", missing.length > 1 ? "The types " + missing.join(", ") + " do not exist" : "The type " + missing[0] + " does not exist");
		register(named.map((x) => ({
			...x,
			to: resolve(x.to),
			from: [].concat(x.from || []).map(resolve)
		})));
		named.forEach((x) => [x.to].concat(x.from || []).forEach((y) => own.add(resolve(y))));
	}
	function fetched(run) {
		return run("select oid::int, typelem::int as element, typdelim as delimiter, typbasetype::int as base, typtype as kind from pg_catalog.pg_type where typtype = 'd' or (typcategory = 'A' and oid >= 16384)").then((rows) => rows.forEach(({ oid, element, delimiter, base, kind }) => {
			if (oid in parsers || oid in serializers) return;
			kind === "d" ? bases[oid] = base : element && !(oid in elements) && (elements[oid] = [element, delimiter]);
		}));
	}
}
var identity = (x) => x;
identity.identity = true;
var Parameter = class {
	constructor(value, type) {
		this.value = value;
		this.type = type;
	}
};
function infer(x) {
	return x instanceof Parameter ? x.type : x instanceof Date ? 1184 : x instanceof Uint8Array ? 17 : temporal(x) ? temporals.get(x[Symbol.toStringTag])[0] : x === true || x === false ? 16 : typeof x === "bigint" ? 20 : Array.isArray(x) ? arrays[infer(x[0])] || 0 : 0;
}
function parseArray(x, parse, delimiter = ",") {
	let i = x[0] === "[" ? x.indexOf("=") + 1 : 0;
	return level();
	function level() {
		const xs = [];
		i++;
		while (i < x.length && x[i] !== "}") {
			if (x[i] === "{") xs.push(level());
			else if (x[i] === "\"") {
				let s = "";
				for (i++; x[i] !== "\""; i++) s += x[i] === "\\" ? x[++i] : x[i];
				i++;
				xs.push(parse ? parse(s) : s);
			} else {
				const start = i;
				while (x[i] !== delimiter && x[i] !== "}") i++;
				const s = x.slice(start, i);
				xs.push(s === "NULL" ? null : parse ? parse(s) : s);
			}
			x[i] === delimiter && i++;
		}
		i++;
		return xs;
	}
}
function serializeArray(xs, serialize = string, delimiter = ",", undefinedValue) {
	return "{" + xs.map((x) => {
		const typed = x instanceof Parameter;
		typed && (x = x.value);
		x === void 0 && (x = undefinedValue);
		if (x === void 0) throw Errors.generic("UNDEFINED_VALUE", "Undefined values are not allowed");
		return Array.isArray(x) && !typed ? serializeArray(x, serialize, delimiter, undefinedValue) : x === null ? "NULL" : "\"" + ("" + serialize(x)).replace(/\\/g, "\\\\").replace(/"/g, "\\\"") + "\"";
	}).join(delimiter) + "}";
}
function serializeDate(x) {
	if (x === 1e400 || x === -1e400) return x === 1e400 ? "infinity" : "-infinity";
	if (temporal(x)) return serializeTemporal(x);
	const date = x instanceof Date ? x : new Date(x), iso = date.toISOString(), year = date.getUTCFullYear();
	return year > 0 && year < 1e4 ? iso : String(year > 0 ? year : 1 - year).padStart(4, "0") + iso.slice(-20) + (year > 0 ? "" : " BC");
}
function temporal(x) {
	return x !== null && typeof x === "object" && temporals.has(x[Symbol.toStringTag]);
}
function serializeTemporal(x) {
	return temporals.get(x[Symbol.toStringTag])[1](x);
}
function years(iso) {
	const end = iso.indexOf("-", 1), year = +iso.slice(0, end);
	return year > 0 && year < 1e4 ? iso : String(year > 0 ? year : 1 - year).padStart(4, "0") + iso.slice(end) + (year > 0 ? "" : " BC");
}
var timestamp = /^(\d{4,})-(\d\d)-(\d\d)(?: (\d\d):(\d\d):(\d\d)(?:\.(\d+))?)?(?:([+-])(\d\d)(?::(\d\d))?(?::(\d\d))?)?( BC)?$/;
function parts(x) {
	const m = x.match(timestamp);
	if (!m) return null;
	const year = m[12] ? 1 - m[1] : +m[1], ms = m[7] ? +(m[7] + "00").slice(0, 3) : 0, offset = m[8] ? (m[8] === "-" ? -1 : 1) * ((m[9] * 60 + +(m[10] || 0)) * 60 + +(m[11] || 0)) * 1e3 : 0;
	return {
		year,
		month: m[2] - 1,
		day: +m[3],
		hour: +(m[4] || 0),
		minute: +(m[5] || 0),
		second: +(m[6] || 0),
		ms,
		offset
	};
}
function infinite(x) {
	return x === "infinity" ? 1e400 : x === "-infinity" ? -1e400 : null;
}
function utc(x) {
	const date = new Date(Date.UTC(2e3, x.month, x.day, x.hour, x.minute, x.second, x.ms));
	date.setUTCFullYear(x.year);
	return date;
}
function plain$1(x) {
	const n = x.length;
	return x.charCodeAt(0) !== 48 && x.charCodeAt(n - 1) !== 67 && !(x.charCodeAt(n - 3) === 58 && x.charCodeAt(n - 6) === 58) && x.charCodeAt(0) !== 45 && x.charCodeAt(0) !== 105;
}
function parseTimestamptz(x) {
	if (plain$1(x)) return new Date(x);
	const p = infinite(x) || parts(x);
	if (!p) return new Date(x);
	if (typeof p === "number") return p;
	const date = utc(p);
	date.setTime(date.getTime() - p.offset);
	return date;
}
function parseDate(x) {
	const p = infinite(x) || parts(x);
	return !p ? new Date(x) : typeof p === "number" ? p : utc(p);
}
function parseTimestamp(x) {
	const p = infinite(x) || parts(x);
	if (!p || typeof p === "number") return p || new Date(x);
	if (p.year >= 100) return new Date(p.year, p.month, p.day, p.hour, p.minute, p.second, p.ms);
	const date = new Date(2e3, 0, 1);
	date.setFullYear(p.year, p.month, p.day);
	date.setHours(p.hour, p.minute, p.second, p.ms);
	return date;
}
var toCamel = (x) => {
	let str = x.slice(0, 1);
	for (let i = 1; i < x.length; i++) str += x[i] === "_" && i < x.length - 1 ? x[++i].toUpperCase() : x[i];
	return str;
};
var toPascal = (x) => {
	let str = x.slice(0, 1).toUpperCase();
	for (let i = 1; i < x.length; i++) str += x[i] === "_" && i < x.length - 1 ? x[++i].toUpperCase() : x[i];
	return str;
};
var toKebab = (x) => x.replace(/_/g, "-");
var fromCamel = (x) => x.replace(/([A-Z])/g, "_$1").toLowerCase();
var fromPascal = (x) => (x.slice(0, 1) + x.slice(1).replace(/([A-Z])/g, "_$1")).toLowerCase();
var fromKebab = (x) => x.replace(/-/g, "_");
function renamed(serialize, fn) {
	return (x) => serialize(rename(x, fn));
}
function rename(x, fn) {
	if (Array.isArray(x)) return x.map((x) => rename(x, fn));
	if (x === null || typeof x !== "object" || Object.getPrototypeOf(x) !== Object.prototype && Object.getPrototypeOf(x) !== null) return x;
	const out = {};
	for (const k in x) Object.hasOwn(x, k) && Object.defineProperty(out, fn(k), {
		value: rename(x[k], fn),
		enumerable: true,
		writable: true,
		configurable: true
	});
	return out;
}
function createJsonTransform(fn) {
	jsonTransform.keys = true;
	return jsonTransform;
	function jsonTransform(x, column) {
		return typeof x === "object" && x !== null && (column.type === 114 || column.type === 3802) ? Array.isArray(x) ? x.map((x) => jsonTransform(x, column)) : Object.entries(x).reduce((acc, [k, v]) => Object.assign(acc, { [fn(k)]: jsonTransform(v, column) }), {}) : x;
	}
}
toCamel.column = { from: toCamel };
toCamel.value = { from: createJsonTransform(toCamel) };
fromCamel.column = { to: fromCamel };
var camel = { ...toCamel };
camel.column.to = fromCamel;
toPascal.column = { from: toPascal };
toPascal.value = { from: createJsonTransform(toPascal) };
fromPascal.column = { to: fromPascal };
var pascal = { ...toPascal };
pascal.column.to = fromPascal;
toKebab.column = { from: toKebab };
toKebab.value = { from: createJsonTransform(toKebab) };
fromKebab.column = { to: fromKebab };
var kebab = { ...toKebab };
kebab.column.to = fromKebab;
// node_modules/postgres/src/build.js
var isQuery = Symbol("query");
var NotTagged = class {
	then() {
		notTagged();
	}
	catch() {
		notTagged();
	}
	finally() {
		notTagged();
	}
};
var Identifier = class extends NotTagged {
	constructor(value) {
		super();
		this.value = value;
	}
};
var Join = class {
	constructor(separator, items) {
		this.separator = separator;
		this.items = items;
	}
};
var joinStrings = Object.assign(["", ""], { raw: ["", ""] });
var Builder = class extends NotTagged {
	constructor(first, rest) {
		super();
		this.first = first;
		this.rest = rest;
	}
};
function build(query, options) {
	const values = [], oids = [], o = {
		transform: options.transform,
		infer: options.infer !== false,
		resolve: options.resolve,
		values,
		oids,
		dynamic: !query.tagged
	};
	const text = query.tagged ? stringify(query, o) : (query.args.forEach((x) => value(x, o)), "" + query.strings[0]);
	if (values.length >= 65534) throw Errors.generic("MAX_PARAMETERS_EXCEEDED", "Max number of parameters (65534) exceeded");
	return {
		strings: query.strings,
		dynamic: o.dynamic,
		text,
		values,
		oids
	};
}
function stringify(q, o) {
	let string = q.strings[0];
	for (let i = 1; i < q.strings.length; i++) string += part(string, q.args[i - 1], o, q.strings[i]) + q.strings[i];
	return string;
}
function part(before, x, o, after = "") {
	if (x instanceof Builder || x instanceof Identifier || isFragment(x) || Array.isArray(x) && isFragment(x[0])) o.dynamic = true;
	return isFragment(x) && x.strings === joinStrings ? joined(x.args[0], o, before, after) : x instanceof Join ? joined(x, o, "", "") : x instanceof Builder ? helper(before, x, o) : isFragment(x) ? fragment(x, o) : x instanceof Identifier ? x.value : Array.isArray(x) && isFragment(x[0]) ? x.reduce((acc, x) => acc + " " + fragment(x, o), "") : value(x, o);
}
function joined(join, o, before, after) {
	let text = "";
	join.items.forEach((item, i) => {
		i > 0 && (text = spaced(text, fragment(join.separator, o)));
		text = spaced(text, part("", item, o));
	});
	before && text && !/\s$/.test(before) && !/^\s/.test(text) && (text = " " + text);
	after && text && !/^\s/.test(after) && !/\s$/.test(text) && (text = text + " ");
	return text;
}
function spaced(a, b) {
	return a && b && !/\s$/.test(a) && !/^\s/.test(b) ? a + " " + b : a + b;
}
function isFragment(x) {
	return !!x && x[isQuery] === true;
}
function fragment(q, o) {
	return q.tagged ? stringify(q, o) : q.strings[0];
}
function value(x, o) {
	let v = x instanceof Parameter ? x.value : x;
	if (v === void 0) {
		v = o.transform.undefined;
		if (v === void 0) throw Errors.generic("UNDEFINED_VALUE", "Undefined values are not allowed");
		x instanceof Parameter || (x = v);
	}
	o.values.push(v);
	o.oids.push(x instanceof Parameter ? o.resolve(x.type) : o.infer ? infer(x) : 0);
	return "$" + o.values.length;
}
var builders = {
	values,
	in: (...xs) => {
		const x = values(...xs);
		return x === "()" ? "(null)" : x;
	},
	select,
	update,
	insert,
	call
};
function call(first, rest, o) {
	if (first === null || typeof first !== "object" || Array.isArray(first) || isFragment(first)) return select(first, rest, o);
	return columns(first, rest).map((x) => escapeIdentifier(column(x, o)) + " => " + part("values", first[x], o)).join(",");
}
var clauses = {
	in: "in",
	values: "values",
	select: "select",
	returning: "select",
	set: "update",
	distinct: "select"
};
var stops = /* @__PURE__ */ new Set([
	"from",
	"where",
	"on",
	"to",
	"join",
	"group",
	"order",
	"by",
	"having",
	"limit",
	"offset",
	"union",
	"intersect",
	"except",
	"using",
	"and",
	"or",
	"when",
	"then",
	"else",
	"with",
	"table",
	"grant",
	"revoke",
	"delete",
	"update",
	"case",
	"not",
	"like",
	"ilike",
	"between",
	"is",
	"exists",
	"conflict",
	"do",
	"nothing",
	"window",
	"over",
	"partition",
	"filter",
	"lateral",
	"cross",
	"inner",
	"left",
	"right",
	"full",
	"outer",
	"natural",
	"into"
]);
function helper(before, x, o) {
	const kind = context$2(before);
	return kind ? builders[kind](x.first, x.rest, o) : identifiers(typeof x.first === "string" ? [x.first].concat(x.rest) : x.first, o);
}
function context$2(sql) {
	const words = [];
	let i = sql.length - 1, depth = 0, cuts, cut;
	const dashes = [];
	for (let j = sql.indexOf("--"); j > -1; j = sql.indexOf("--", j + 2)) dashes.push(j);
	let dash = dashes.length - 1, eol = dash > -1 ? sql.indexOf("\n", dashes[dash]) : -1;
	while (i >= 0) {
		const c = sql[i];
		if (c === ")") {
			depth++;
			i--;
		} else if (c === "(") {
			if (depth === 0) {
				const word = previous(sql, i - 1);
				if (words.length === 0) return word === "in" || word === "values" ? word : word && !clauses[word] && !stops.has(word) ? "call" : "select";
				return "select";
			}
			depth--;
			i--;
		} else if (c === "'" || c === "\"") {
			const end = i;
			i--;
			while (i >= 0 && !(sql[i] === c && sql[i - 1] !== c)) sql[i] === c ? i -= 2 : i--;
			i--;
			if (sql[i] === ".") i--;
			else if (depth === 0 && c === "\"" && sql[end + 1] === "." && words.length) words[words.length - 1] = sql.slice(i + 1, end + 1) + words[words.length - 1];
			else if (depth === 0 && c === "\"") words.push(sql.slice(i + 1, end + 1));
		} else if (isWord(c)) {
			const end = i + 1;
			while (i >= 0 && (isWord(sql[i]) || sql[i] === ".")) i--;
			const word = depth === 0 && sql.slice(i + 1, end).toLowerCase();
			if (word && clauses[word]) return clauses[word];
			if (word === "into") return insert_into(words, sql, i) ? "insert" : null;
			if (word && stops.has(word)) return null;
			word && words.push(word);
		} else if (c === "/" && sql[i - 1] === "*") {
			i -= 2;
			for (let n = 1; i > 0 && n;) sql[i] === "/" && sql[i - 1] === "*" ? (n++, i -= 2) : sql[i] === "*" && sql[i - 1] === "/" ? (n--, i -= 2) : i--;
		} else if (c === "\n" && dash > -1) {
			if (dashes[dash] > i) {
				while (dashes[dash] > i) dash--;
				eol = dash > -1 ? sql.indexOf("\n", dashes[dash]) : -1;
			}
			if (eol === i) {
				const start = sql.lastIndexOf("\n", i - 1) + 1;
				if (cuts || /['"]|\*\//.test(sql.slice(start, i))) {
					cuts || (cuts = comments(sql, i), cut = cuts.length - 1);
					while (cuts[cut] >= i) cut--;
					cuts[cut] >= start && (i = cuts[cut]);
				} else i = sql.indexOf("--", start);
			}
			i--;
		} else i--;
	}
	return null;
}
function comments(sql, end) {
	const xs = [];
	for (let i = 0, c, n; i < end; i++) {
		c = sql.charCodeAt(i);
		if (c === 45 && sql.charCodeAt(i + 1) === 45) {
			xs.push(i);
			i = sql.indexOf("\n", i);
			i < 0 && (i = end);
		} else if (c === 39 || c === 34) {
			i = sql.indexOf(sql[i], i + 1);
			i < 0 && (i = end);
		} else if (c === 47 && sql.charCodeAt(i + 1) === 42) {
			for (n = 1, i += 2; n && i < end; i++) sql.startsWith("/*", i) ? (n++, i++) : sql.startsWith("*/", i) && (n--, i++);
			i--;
		}
	}
	return xs;
}
function isWord(x) {
	return x >= "a" ? x <= "z" : x >= "A" ? x <= "Z" || x === "_" : x >= "0" ? x <= "9" : x === "$";
}
function previous(sql, i) {
	while (i >= 0 && /\s/.test(sql[i])) i--;
	if (sql[i] === "\"") return "\"";
	const end = i + 1;
	while (i >= 0 && (isWord(sql[i]) || sql[i] === ".")) i--;
	return sql.slice(i + 1, end).toLowerCase();
}
function insert_into(words, sql, i) {
	return (words.length === 1 || words.length === 3 && words[1] === "as") && previous(sql, i) === "insert";
}
function valuesBuilder(first, columns, o) {
	return first.map((row) => "(" + columns.map((x) => part("values", row[x], o)).join(",") + ")").join(",");
}
function isRow(x) {
	return x !== null && typeof x === "object" && !isFragment(x) && !(x instanceof Date || x instanceof Uint8Array || x instanceof Parameter);
}
function values(first, rest, o) {
	const rows = Array.isArray(first) && first.length > 0 && isRow(first[0]), picked = columns(rows ? first[0] : first, rest);
	return valuesBuilder(rows ? first : [first], picked, o);
}
function update(first, rest, o) {
	const picked = columns(first, rest);
	picked.length || empty("update");
	return picked.map((x) => escapeIdentifier(column(x, o)) + "=" + part("values", first[x], o));
}
function insert(first, rest, o) {
	if (Array.isArray(first) && !first.length && !rest.length) empty("insert");
	if (Array.isArray(first) && first.every((x) => typeof x === "string")) return "(" + escapeIdentifiers(first.concat(rest.flat()), o) + ")";
	const picked = columns(Array.isArray(first) ? first[0] || {} : first, rest);
	picked.length || empty("insert");
	return "(" + escapeIdentifiers(picked, o) + ")values" + valuesBuilder(Array.isArray(first) ? first : [first], picked, o);
}
function columns(first, rest) {
	return rest.length ? rest.flat() : Object.keys(first);
}
function empty(x) {
	throw Errors.generic("NO_COLUMNS", "The " + x + " helper got no columns");
}
function identifiers(first, o) {
	return Array.isArray(first) ? first.map((x) => member(x, o)).join(",") : member(first, o);
}
function member(x, o) {
	return isFragment(x) ? fragment(x, o) : x instanceof Identifier ? x.value : escapeIdentifier(column(x, o));
}
function select(first, rest, o) {
	typeof first === "string" && (first = [first].concat(rest));
	if (Array.isArray(first)) return identifiers(first, o);
	return columns(first, rest).map((x) => {
		const v = first[x];
		return (isFragment(v) ? fragment(v, o) : v instanceof Identifier ? v.value : value(v, o)) + " as " + escapeIdentifier(column(x, o));
	}).join(",");
}
function column(x, o) {
	return o.transform.column.to ? o.transform.column.to(x) : x;
}
function escapeIdentifiers(xs, o) {
	return xs.map((x) => escapeIdentifier(column(x, o))).join(",");
}
function escapeIdentifier(x) {
	return "\"" + x.replace(/"/g, "\"\"").replace(/\./g, "\".\"") + "\"";
}
function notTagged() {
	throw Errors.generic("NOT_TAGGED_CALL", "Query not called as a tagged template literal");
}
// node_modules/postgres/src/diagnostics.js
var channels = {
	query: tracing("postgres:query"),
	connect: tracing("postgres:connect"),
	transaction: tracing("postgres:transaction"),
	pool: plain("postgres:pool"),
	notice: plain("postgres:notice")
};
var done = Symbol("done");
var now = () => performance.now();
var userName = (options) => typeof options.user === "function" ? null : options.user;
function active(t) {
	return !!t && (t.hasSubscribers !== void 0 ? t.hasSubscribers : t.start.hasSubscribers || t.end.hasSubscribers || t.asyncStart.hasSubscribers || t.asyncEnd.hasSubscribers || t.error.hasSubscribers);
}
function listened(channel) {
	return !!channel && channel.hasSubscribers;
}
function start(t, context, fn) {
	return typeof t.start.runStores === "function" ? t.start.runStores(context, run) : (t.start.publish(context), run());
	function run() {
		try {
			return fn();
		} finally {
			t.end.publish(context);
		}
	}
}
function finish(t, context, error, result) {
	if (context[done]) return;
	context[done] = true;
	if (error) {
		context.error = error;
		t.error.publish(context);
	} else context.result = result;
	t.asyncStart.publish(context);
	t.asyncEnd.publish(context);
}
function tracing(name) {
	try {
		return typeof dc.tracingChannel === "function" ? dc.tracingChannel(name) : null;
	} catch (error) {
		return null;
	}
}
function plain(name) {
	try {
		return dc.channel(name);
	} catch (error) {
		return null;
	}
}
// node_modules/postgres/src/result.js
var Result = class extends Array {
	#count = null;
	#state = null;
	#command = null;
	#columns = null;
	#statement = null;
	get count() {
		return this.#count;
	}
	set count(x) {
		this.#count = x;
	}
	get state() {
		return this.#state;
	}
	set state(x) {
		this.#state = x;
	}
	get command() {
		return this.#command;
	}
	set command(x) {
		this.#command = x;
	}
	get columns() {
		return this.#columns;
	}
	set columns(x) {
		this.#columns = x;
	}
	get statement() {
		const x = this.#statement;
		return x && x.kind ? this.#statement = statement(x) : x;
	}
	set statement(x) {
		this.#statement = x;
	}
	static get [Symbol.species]() {
		return Array;
	}
};
function statement(item) {
	const x = item.statement;
	return {
		name: x ? x.name : "",
		string: x ? x.text : item.text || "",
		types: item.params || item.entry && item.entry.oids || x && x.oids || [],
		columns: item.columns || []
	};
}
// node_modules/postgres/src/query.js
var noop$4 = () => {};
var CLOSE = {};
async function chained(error) {
	await null;
	await null;
	error instanceof Error && Error.captureStackTrace(error, chained);
	throw error;
}
var Query$1 = class Query$1 extends Promise {
	constructor(strings, args, handler, options = {}) {
		let resolve, reject;
		super((a, b) => {
			resolve = a;
			reject = b;
		});
		this.fulfil = resolve;
		this.fail = reject;
		this[isQuery] = true;
		this.tagged = Array.isArray(strings.raw);
		this.strings = strings;
		this.args = args;
		this.handler = handler;
		this.options = options;
		this.untransformed = false;
		this.state = null;
		this.source = null;
		this.active = false;
		this.executed = false;
		this.settled = false;
		this.built = null;
		this.trace = null;
		this.aborts = null;
		this.timer = null;
		this.timedOut = false;
		this.alone = void 0;
		this.cost = void 0;
		this.wire = void 0;
		this.connection = void 0;
		this.onwrite = void 0;
		this.parts = void 0;
		this.isRaw = void 0;
		this.cursorFn = void 0;
		this.cursorRows = void 0;
		this.forEachFn = void 0;
		this.streaming = void 0;
		this.onlyDescribe = void 0;
		this.ownParsers = void 0;
		this.cancelled = void 0;
		this.aborted = void 0;
	}
	static get [Symbol.species]() {
		return Promise;
	}
	join(items) {
		const kept = [...items].filter((x) => x !== false && x !== null && x !== void 0), joined = new Query$1(joinStrings, [new Join(this, kept)], this.handler);
		Object.defineProperty(joined, "length", { value: kept.length });
		return joined;
	}
	resolve(x) {
		this.timer && untime(this);
		this.aborts && this.aborts();
		this.active = false;
		this.settled = true;
		this.trace && traced$1(this, null, x);
		this.fulfil(x);
	}
	reject(x) {
		this.timer && untime(this);
		this.timedOut && x && timedOut(x) && (x = late(this, x));
		this.aborts && this.aborts();
		this.active = false;
		this.settled = true;
		this.trace && traced$1(this, x);
		this.fail(x);
	}
	get statement() {
		return this.source && statement(this.source);
	}
	build() {
		return this.built || (this.built = build(this, this.handler.options));
	}
	get text() {
		return this.build().text;
	}
	get parameters() {
		return this.build().values;
	}
	[util.inspect.custom](depth, options, inspect) {
		if (!this.handler.debug) return "Query {}";
		let x;
		try {
			x = this.build();
		} catch (error) {
			return "Query { " + error.message + " }";
		}
		return "Query " + inspect({
			text: x.text,
			parameters: x.values
		}, options);
	}
	cancel() {
		return this.handler.cancel ? this.handler.cancel(this) : Promise.resolve();
	}
	signal(signal) {
		if (!signal || this.settled) return this;
		this.aborts && this.aborts();
		if (signal.aborted) return this.cancel().catch(noop$4), this;
		const abort = () => this.cancel().catch(noop$4);
		signal.addEventListener("abort", abort, { once: true });
		this.aborts = () => (this.aborts = null, signal.removeEventListener("abort", abort));
		return this;
	}
	transform(transform) {
		this.untransformed = transform === false;
		return this;
	}
	simple() {
		this.options.simple = true;
		this.options.prepare = false;
		return this;
	}
	async readable() {
		this.simple();
		this.streaming = true;
		return this;
	}
	async writable() {
		this.simple();
		this.streaming = true;
		return this;
	}
	cursor(rows = 1, fn) {
		this.options.simple = false;
		if (typeof rows === "function") {
			fn = rows;
			rows = 1;
		}
		this.cursorRows = rows;
		if (typeof fn === "function") return this.cursorFn = fn, this;
		let prev, error = null;
		return { [Symbol.asyncIterator]: () => ({
			next: () => {
				if (error) {
					const x = error;
					error = null;
					return chained(x);
				}
				if (this.executed && !this.active) return { done: true };
				prev && prev();
				let waiting = true;
				const promise = new Promise((resolve, reject) => {
					this.cursorFn = (value) => {
						waiting = false;
						resolve({
							value,
							done: false
						});
						return new Promise((r) => prev = r);
					};
					this.fulfil = () => resolve({ done: true });
					this.fail = (x) => waiting ? reject(x) : error = x;
				});
				this.execute();
				return promise.then(void 0, chained);
			},
			return() {
				prev && prev(CLOSE);
				return { done: true };
			}
		}) };
	}
	describe() {
		this.options.simple = false;
		this.onlyDescribe = this.options.prepare = true;
		return this;
	}
	stream() {
		throw new Error(".stream has been renamed to .forEach");
	}
	forEach(fn) {
		this.forEachFn = fn;
		this.handle();
		return this;
	}
	raw() {
		this.isRaw = true;
		return this;
	}
	values() {
		this.isRaw = "values";
		return this;
	}
	parsers(parsers) {
		this.ownParsers = parsers || null;
		return this;
	}
	handle() {
		if (this.executed) return;
		this.executed = true;
		queueMicrotask(() => this.run());
	}
	run() {
		active(channels.query) ? start(channels.query, this.trace = context$1(this), () => this.handler(this)) : this.handler(this);
	}
	execute() {
		this.handle();
		return this;
	}
	then(fulfilled, rejected) {
		this.handle();
		return super.then(fulfilled, (error) => chained(error).then(fulfilled, rejected));
	}
	watch(fulfilled, rejected) {
		this.handle();
		return super.then(fulfilled, rejected);
	}
	catch(rejected) {
		this.handle();
		return super.catch(rejected);
	}
	finally(fn) {
		this.handle();
		return super.finally(fn);
	}
};
function untime(q) {
	q.handler.options.timers.clearTimeout(q.timer);
	q.timer = null;
}
function timedOut(x) {
	return x.code === "57014" || x.code === "CONNECTION_DESTROYED" && !!x.cause && x.cause.code === "CANCEL_UNANSWERED";
}
function late(q, error) {
	const x = Errors.generic("QUERY_TIMEOUT", "The query did not finish within query_timeout (" + q.handler.options.query_timeout + " seconds)");
	x.cause = error.code === "CONNECTION_DESTROYED" ? error.cause : error;
	return queryError(x, q, q.handler.debug);
}
function context$1(q) {
	const options = q.handler.options || {};
	let text = null;
	if (q.strings.length) try {
		text = q.text;
	} catch (error) {
		text = null;
	}
	return {
		query: text,
		parameters: void 0,
		database: options.database,
		user: userName(options),
		host: null,
		port: null,
		connection: null,
		statement: null,
		command: null,
		count: null,
		queued: now(),
		sent: null,
		firstByte: null,
		complete: null
	};
}
function traced$1(q, error, result) {
	const x = q.trace;
	q.trace = null;
	x.complete = now();
	if (result && typeof result === "object" && "command" in result) {
		x.command = result.command;
		x.count = result.count;
	}
	finish(channels.query, x, error, result);
}
// node_modules/postgres/src/protocol.js
var Out = class {
	constructor(size) {
		this.size = size;
		this.b = Buffer.allocUnsafe(size);
		this.length = 0;
		this.at = 0;
	}
	type(x) {
		this.fit(5);
		const i = this.at = this.length;
		this.b[i] = x;
		this.length = i + 5;
		return this;
	}
	untyped() {
		this.fit(4);
		this.at = this.length;
		this.length += 4;
		return this;
	}
	end() {
		this.b.writeInt32BE(this.length - this.at - 1, this.at + 1);
		return this;
	}
	endUntyped() {
		this.b.writeInt32BE(this.length - this.at, this.at);
		return this;
	}
	str(x) {
		this.fit(x.length * 3 + 1);
		const i = this.length + this.b.write(x, this.length);
		this.b[i] = 0;
		this.length = i + 1;
		return this;
	}
	bytes(x) {
		if (typeof x === "string") {
			this.fit(x.length * 3);
			this.length += this.b.write(x, this.length);
		} else {
			this.fit(x.length);
			this.b.set(x, this.length);
			this.length += x.length;
		}
		return this;
	}
	value(x) {
		if (x === null || x === void 0) return this.i32(-1);
		const n = this.length;
		this.length = n + 4;
		this.bytes(x);
		this.b.writeInt32BE(this.length - n - 4, n);
		return this;
	}
	u8(x) {
		this.fit(1);
		this.b[this.length++] = x;
		return this;
	}
	i16(x) {
		this.fit(2);
		this.b.writeInt16BE(x, this.length);
		this.length += 2;
		return this;
	}
	u16(x) {
		this.fit(2);
		this.b.writeUInt16BE(x, this.length);
		this.length += 2;
		return this;
	}
	i32(x) {
		this.fit(4);
		this.b.writeInt32BE(x, this.length);
		this.length += 4;
		return this;
	}
	truncate(n) {
		this.length = n;
		return this;
	}
	take() {
		const i = this.length, out = i < 4096 ? Buffer.from(this.b.subarray(0, i)) : this.b.subarray(0, i);
		i >= 4096 && (this.b = Buffer.allocUnsafe(this.size));
		this.length = this.at = 0;
		return out;
	}
	fit(n) {
		if (this.b.length - this.length >= n) return;
		const prev = this.b;
		this.b = Buffer.allocUnsafe(Math.max(this.size, prev.length * 2, this.length + n));
		prev.copy(this.b, 0, 0, this.length);
	}
};
function Writer(size = 16384) {
	return new Out(size);
}
var own$1 = Writer(1024);
var S$1 = 83;
var H = 72;
var X = 88;
var c = 99;
var Q = 81;
var p = 112;
var d = 100;
var f = 102;
var D$1 = 68;
var C = 67;
var E$1 = 69;
var P = 80;
var B = 66;
var sync = (w) => w.type(S$1).end();
var flush = (w) => w.type(H).end();
var terminate = (w) => w.type(X).end();
var copyDone = (w) => w.type(c).end();
var sslRequest = (w) => w.untyped().i32(80877103).endUntyped();
var query = (w, text) => w.type(Q).str(text).end();
var password = (w, x) => w.type(p).str(x).end();
var saslResponse = (w, x) => w.type(p).bytes(x).end();
var copyData = (w, x) => w.type(d).bytes(x).end();
var copyFail = (w, x) => w.type(f).str(x).end();
var describe = (w, kind, name) => w.type(D$1).u8(kind.charCodeAt(0)).str(name).end();
var close = (w, kind, name) => w.type(C).u8(kind.charCodeAt(0)).str(name).end();
var execute = (w, portal, rows = 0) => w.type(E$1).str(portal).i32(rows).end();
var cancel$1 = (w, pid, secret) => w.untyped().i32(80877102).i32(pid).i32(secret).endUntyped();
var Terminate = one(terminate);
var SSLRequest = one(sslRequest);
var Query = one(query);
var Password = one(password);
var SASLResponse = one(saslResponse);
var Cancel = one(cancel$1);
var Startup = one(startup);
var SASL = one(sasl);
function one(fn) {
	return (...xs) => {
		try {
			fn(own$1, ...xs);
		} catch (error) {
			own$1.truncate(0);
			throw error;
		}
		return own$1.take();
	};
}
function startup(w, parameters) {
	w.untyped().i32(196608);
	for (const k in parameters) parameters[k] && w.str(unbroken(k, k)).str(unbroken(k, "" + parameters[k]));
	return w.u8(0).endUntyped();
}
function unbroken(k, x) {
	if (x.indexOf("\0") !== -1) throw Object.assign(/* @__PURE__ */ new Error("The connection parameter " + k + " contains a NUL character"), { code: "NUL_CHARACTER" });
	return x;
}
function sasl(w, mechanism, initial) {
	return w.type(p).str(mechanism).i32(Buffer.byteLength(initial)).bytes(initial).end();
}
function parse$1(w, name, text, oids = []) {
	w.type(P).str(name).str(text).u16(oids.length);
	for (let j = 0; j < oids.length; j++) w.i32(oids[j] | 0);
	return w.end();
}
function bind(w, portal, name, values = [], formats = [], resultFormats = []) {
	w.type(B).str(portal).str(name).i16(formats.length);
	for (let j = 0; j < formats.length; j++) w.i16(formats[j]);
	w.u16(values.length);
	for (let j = 0; j < values.length; j++) w.value(values[j]);
	w.i16(resultFormats.length);
	for (let j = 0; j < resultFormats.length; j++) w.i16(resultFormats[j]);
	return w.end();
}
function run(w, portal, name, values, rows, flushing, formats) {
	bind(w, portal, name, values, void 0, formats || void 0);
	execute(w, portal, rows);
	return flushing ? flush(w) : sync(w);
}
var largest = 0x40000000;
var long = /* @__PURE__ */ new Set([
	68,
	84,
	116,
	100,
	69,
	78,
	65,
	86
]);
function Frames(onframe, shared = false, onerror = null) {
	const chunks = [], owned = /* @__PURE__ */ new WeakSet();
	let data = null, owning = false, at = 0, part = null, filled = 0, paused = false, running = false, broken = false;
	return {
		push(x) {
			if (broken) return;
			chunks.push(shared && (paused || owning) ? own(x) : x);
			run();
		},
		paused() {
			return paused;
		},
		owns(x) {
			return !shared || owned.has(x);
		},
		own(x) {
			owning = x;
			x && settle();
		},
		pause() {
			paused = true;
			settle();
		},
		resume() {
			paused = false;
			run();
		}
	};
	function own(x) {
		const copy = Buffer.from(x);
		owned.add(copy);
		return copy;
	}
	function settle() {
		if (!shared) return;
		data && at < data.length && !owned.has(data) && (data = own(data.subarray(at)), at = 0);
		for (let i = 0; i < chunks.length; i++) owned.has(chunks[i]) || (chunks[i] = own(chunks[i]));
	}
	function run() {
		if (running) return;
		running = true;
		try {
			while (true) {
				if (broken || paused || !(data && at < data.length || next())) break;
				part ? fill() : frame();
			}
		} finally {
			running = false;
		}
	}
	function invalid(type, length) {
		if (length >= 4 && (length <= 3e4 || length <= largest && long.has(type))) return false;
		broken = true;
		chunks.length = 0;
		data = part = null;
		at = filled = 0;
		const error = Object.assign(/* @__PURE__ */ new Error("The server sent a " + String.fromCharCode(type) + " message with an invalid length (" + length + ")"), { code: "PROTOCOL_ERROR" });
		onerror && onerror(error);
		return true;
	}
	function next() {
		data = chunks.shift() || null;
		at = 0;
		return data !== null;
	}
	function frame() {
		if (data.length - at < 5) return start(5);
		const length = data.readInt32BE(at + 1);
		if (invalid(data[at], length)) return;
		const end = at + 1 + length;
		if (end > data.length) return start(end - at);
		const begin = at;
		at = end;
		onframe(data[begin], data, begin, end);
	}
	function start(length) {
		part = Buffer.allocUnsafe(length);
		shared && owned.add(part);
		filled = data.copy(part, 0, at);
		at = data.length;
	}
	function fill() {
		const n = data.copy(part, filled, at, at + part.length - filled);
		filled += n;
		at += n;
		if (filled < part.length) return;
		if (part.length === 5) {
			const head = part, length = head.readInt32BE(1);
			if (invalid(head[0], length)) return;
			part = Buffer.allocUnsafe(1 + length);
			shared && owned.add(part);
			filled = head.copy(part);
			return filled === part.length && done();
		}
		done();
	}
	function done() {
		const x = part;
		part = null;
		onframe(x[0], x, 0, x.length);
	}
}
var errorFields = {
	83: "severity_local",
	86: "severity",
	67: "code",
	77: "message",
	68: "detail",
	72: "hint",
	80: "position",
	112: "internal_position",
	113: "internal_query",
	87: "where",
	115: "schema_name",
	116: "table_name",
	99: "column_name",
	100: "data_type_name",
	110: "constraint_name",
	70: "file",
	76: "line",
	82: "routine"
};
function error(x, start, end) {
	const fields = {};
	for (let i = start + 5; i < end - 1;) {
		const zero = x.indexOf(0, i + 1);
		fields[errorFields[x[i]] || String.fromCharCode(x[i])] = x.toString("utf8", i + 1, zero);
		i = zero + 1;
	}
	fields.severity || (fields.severity = fields.severity_local);
	return fields;
}
var text$1 = typeof Buffer.prototype.utf8Slice === "function" ? (x, start, end) => x.utf8Slice(start, end) : (x, start, end) => x.toString("utf8", start, end);
var u32 = (x, i) => (x[i] << 24 | x[i + 1] << 16 | x[i + 2] << 8 | x[i + 3]) >>> 0;
var u16 = (x, i) => x[i] << 8 | x[i + 1];
var field = (name, table, number, type) => ({
	name,
	table,
	number,
	type
});
function rowDescription(x, start, end, make = field) {
	const columns = new Array(x[start + 5] << 8 | x[start + 6]);
	for (let i = start + 7, j = 0; j < columns.length; j++) {
		let zero = i;
		while (x[zero] !== 0) zero++;
		columns[j] = make(text$1(x, i, zero), u32(x, zero + 1), u16(x, zero + 5), u32(x, zero + 7));
		i = zero + 19;
	}
	return columns;
}
function parameterDescription(x, start) {
	const oids = new Array(x.readUInt16BE(start + 5));
	for (let j = 0; j < oids.length; j++) oids[j] = x.readUInt32BE(start + 7 + j * 4);
	return oids;
}
function digits(x, start, end) {
	let n = 0;
	for (let i = start; i < end; i++) n = n * 10 + x[i] - 48;
	return n;
}
function word(x, start, end) {
	if (end - start !== 6 || x[start + 2] !== 76 && x[start + 2] !== 83 && x[start + 2] !== 68) return text$1(x, start, end);
	const a = x[start], b = x[start + 1], c = x[start + 2], d = x[start + 3], e = x[start + 4], f = x[start + 5];
	return a === 83 && b === 69 && c === 76 && d === 69 && e === 67 && f === 84 ? "SELECT" : a === 73 && b === 78 && c === 83 && d === 69 && e === 82 && f === 84 ? "INSERT" : a === 85 && b === 80 && c === 68 && d === 65 && e === 84 && f === 69 ? "UPDATE" : a === 68 && b === 69 && c === 76 && d === 69 && e === 84 && f === 69 ? "DELETE" : text$1(x, start, end);
}
function commandComplete(x, start, end) {
	const first = start + 5;
	let e = end - 1, count = null;
	while (true) {
		let s = e - 1;
		while (s >= first && x[s] >= 48 && x[s] <= 57) s--;
		if (s === e - 1 || s < first || x[s] !== 32) break;
		count === null && (count = e - s > 16 ? +text$1(x, s + 1, e) : digits(x, s + 1, e));
		e = s;
	}
	return {
		command: word(x, first, e),
		count
	};
}
function readyForQuery(x, start) {
	return String.fromCharCode(x[start + 5]);
}
function notification(x, start) {
	const zero = x.indexOf(0, start + 9);
	return {
		pid: x.readInt32BE(start + 5),
		channel: x.toString("utf8", start + 9, zero),
		payload: x.toString("utf8", zero + 1, x.indexOf(0, zero + 1))
	};
}
function parameterStatus(x, start) {
	const zero = x.indexOf(0, start + 5);
	return [x.toString("utf8", start + 5, zero), x.toString("utf8", zero + 1, x.indexOf(0, zero + 1))];
}
function backendKeyData(x, start) {
	return {
		pid: x.readInt32BE(start + 5),
		secret: x.readInt32BE(start + 9)
	};
}
// node_modules/postgres/src/socket.js
var noop$3 = () => {};
var agent = globalThis.navigator && globalThis.navigator.userAgent || "";
var workers = agent.startsWith("Cloudflare-Workers");
var deno = /^Deno\/(\d+)\.(\d+)/.exec(agent || "");
var onreadSafe = !agent || agent.startsWith("Node.js") || agent.startsWith("Bun") || !!deno && deno[1] * 1e3 + +deno[2] >= 2008;
var node = !agent || agent.startsWith("Node.js");
var contexts = /* @__PURE__ */ new WeakMap();
async function Socket(options, host, port, track = noop$3) {
	return wrap(options.socket ? await options.socket(options, host, port) : await connect(options, host, port, track), host);
}
function secureOptions(ssl) {
	return ssl === "require" || ssl === "allow" || ssl === "prefer" ? workers ? {} : { rejectUnauthorized: false } : typeof ssl === "object" ? context(ssl) : {};
}
function context(ssl) {
	if (!node || ssl.secureContext || !ssl.ca) return ssl;
	const values = { ...ssl };
	let last = contexts.get(ssl);
	last && same(values, last.values) || contexts.set(ssl, last = {
		values,
		secureContext: tls.createSecureContext(values)
	});
	return {
		...values,
		secureContext: last.secureContext
	};
}
function same(a, b) {
	return [...Object.keys(a), ...Object.keys(b)].every((k) => a[k] === b[k]);
}
var secured = (options) => !!options.ssl && options.ssl !== "disable";
var direct = (options) => secured(options) && options.sslnegotiation === "direct";
function connect(options, host, port, track) {
	return new Promise((resolve, reject) => {
		const tlsNow = direct(options), reads = (!secured(options) || tlsNow) && onreadSafe && options.onread !== false && {
			buffer: Buffer.allocUnsafe(65536),
			callback: (n, b) => socket.ondata(b.subarray(0, n))
		}, target = options.path ? { path: options.path } : {
			port,
			host
		}, socket = tlsNow ? tls.connect({
			...target,
			servername: net.isIP(host || "") || options.path ? void 0 : host,
			...secureOptions(options.ssl),
			ALPNProtocols: ["postgresql"],
			...reads ? { onread: reads } : {}
		}) : net.connect({
			...target,
			...reads ? { onread: reads } : {}
		});
		track(socket);
		socket.shared = !!reads;
		socket.secure = tlsNow;
		socket.ondata = noop$3;
		socket.once("error", reject);
		socket.once(tlsNow ? "secureConnect" : "connect", () => {
			socket.off("error", reject);
			socket.setNoDelay(true);
			resolve(socket);
		});
	});
}
function wrap(socket, host) {
	let closed = false, failure = null;
	socket.shared && (socket.ondata = data);
	const x = {
		ondata: noop$3,
		ondrain: noop$3,
		onclose: noop$3,
		get raw() {
			return socket;
		},
		get closed() {
			return closed;
		},
		get shared() {
			return !!socket.shared;
		},
		get negotiated() {
			return !!socket.secure || !!socket.negotiated;
		},
		get serial() {
			return !!socket.serial;
		},
		certificate() {
			const x = typeof socket.getPeerCertificate === "function" && socket.getPeerCertificate();
			return x && x.raw || null;
		},
		write: (data) => !closed && socket.write(data),
		upgrade,
		pause: () => socket.pause(),
		resume: () => socket.resume(),
		ref: () => socket.ref && socket.ref(),
		unref: () => socket.unref && socket.unref(),
		end(data) {
			closed || (data ? socket.end(data) : socket.end());
		},
		destroy(error) {
			error && !failure && (failure = error);
			socket.destroy();
		},
		keepAlive(seconds) {
			seconds && socket.setKeepAlive && socket.setKeepAlive(true, 1e3 * seconds);
		}
	};
	listen();
	return x;
	function listen() {
		socket.on("data", data);
		socket.on("drain", drain);
		socket.on("error", error);
		socket.on("close", close);
	}
	function unlisten() {
		socket.off("data", data);
		socket.off("drain", drain);
		socket.off("error", error);
		socket.off("close", close);
	}
	function data(buffer) {
		x.ondata(buffer);
	}
	function drain() {
		x.ondrain();
	}
	function error(err) {
		failure || (failure = err);
		socket.destroy();
		close();
	}
	function close() {
		if (closed) return;
		closed = true;
		x.onclose(failure);
	}
	function upgrade(options = {}) {
		return new Promise((resolve, reject) => {
			unlisten();
			const secure = tls.connect({
				socket,
				host: host || void 0,
				servername: net.isIP(host || "") ? void 0 : host,
				...options
			});
			const fail = (err) => {
				secure.off("secureConnect", ready);
				reject(err);
			};
			function ready() {
				secure.off("error", fail);
				socket = secure;
				listen();
				resolve(x);
			}
			secure.once("secureConnect", ready);
			secure.once("error", fail);
		});
	}
}
// node_modules/postgres/src/startup.js
var R = 82;
var S = 83;
var K = 75;
var E = 69;
var N = 78;
var D = 68;
var Z = 90;
async function open(options, signal = {
	aborted: false,
	sockets: /* @__PURE__ */ new Set()
}, first = 0) {
	const hosts = options.path ? [null] : options.host, wanted = options.target_session_attrs, passes = wanted === "prefer-standby" ? ["standby", "any"] : [wanted || "any"];
	let last;
	for (const want of passes) for (let n = 0; n < hosts.length; n++) {
		const i = (first + n) % hosts.length, host = hosts[i], port = options.port[i] || options.port[0], [failed, error, ready] = await traced(options, host, port, signal).then((x) => [
			false,
			null,
			x
		], (x) => [true, x]);
		if (!failed && fits(want, ready.attributes)) return ready.index = i, ready;
		failed || ready.socket.end(Terminate());
		last = failed ? error : Errors.connection("CONNECTION_DESTROYED", options, host, port);
		if (signal.aborted) throw last;
	}
	throw last;
}
function traced(options, host, port, signal) {
	if (!active(channels.connect)) return attempt(options, host, port, signal);
	const context = {
		host: options.path ? null : host,
		port: options.path ? null : port,
		path: options.path || null,
		database: options.database,
		user: userName(options),
		ssl: secured(options),
		sslnegotiation: options.sslnegotiation || "postgres"
	};
	let promise;
	start(channels.connect, context, () => promise = attempt(options, host, port, signal));
	return promise.then((ready) => {
		finish(channels.connect, context, null, {
			pid: ready.backend.pid,
			status: ready.status,
			readOnly: ready.attributes.readOnly,
			standby: ready.attributes.standby
		});
		return ready;
	}, (error) => {
		finish(channels.connect, context, error);
		throw error;
	});
}
function fits(want, { readOnly, standby }) {
	return want === "any" || want === "read-write" && !readOnly || want === "read-only" && readOnly || want === "primary" && !standby || want === "standby" && standby;
}
function attempt(options, host, port, signal) {
	const { setTimeout, clearTimeout } = options.timers, fail = (code) => Errors.connection(code, options, host, port);
	return new Promise((resolve, reject) => {
		const timer = options.connect_timeout && setTimeout(() => done(true, fail("CONNECT_TIMEOUT")), options.connect_timeout * 1e3);
		let socket = null, raw = null, settled = false;
		session().then((x) => done(false, null, x), (e) => done(true, e));
		function done(failed, error, ready) {
			if (settled) return;
			settled = true;
			timer && clearTimeout(timer);
			socket && signal.sockets.delete(socket);
			signal.aborted && !failed && (failed = true, error = fail("CONNECTION_DESTROYED"));
			if (failed) {
				socket ? socket.destroy() : raw && raw.destroy();
				return reject(error);
			}
			ready.socket.onclose = () => {};
			resolve(ready);
		}
		async function session() {
			socket = await Socket(options, host, port, (x) => raw = x);
			if (settled || signal.aborted) return socket.destroy(), done(true, fail("CONNECTION_DESTROYED"));
			signal.sockets.add(socket);
			socket.onclose = (error) => done(true, signal.aborted ? fail("CONNECTION_DESTROYED") : error && error.code ? error : fail("CONNECTION_CLOSED"));
			socket.keepAlive(options.keep_alive);
			await negotiate(socket, options);
			const user = typeof options.user === "function" ? await options.user() : options.user;
			return startup(user, options.database || user);
		}
		function startup(user, database) {
			return new Promise((resolve, reject) => {
				const stored = () => pgpass(options.passfile, options.path ? "localhost" : host, port, database, user) || "", auth = Auth({
					user,
					pass: options.pass || stored,
					binding: options.channel_binding,
					require: options.require_auth,
					socket
				}), parameters = {}, backend = {
					pid: null,
					secret: null
				}, frames = Frames(frame, false, reject), rows = [];
				let probing = false, status = null, authing = Promise.resolve();
				socket.ondata = (x) => frames.push(x);
				socket.write(Startup({
					user,
					database,
					client_encoding: "UTF8",
					...options.connection
				}));
				function frame(type, x, start, end) {
					try {
						type === R ? authenticate(Buffer.from(x.subarray(start, end))) : type === S ? (([k, v]) => parameters[k] = v)(parameterStatus(x, start)) : type === K ? Object.assign(backend, backendKeyData(x, start)) : type === E ? reject(Errors.postgres(error(x, start, end))) : type === N ? notice(error(x, start, end)) : type === D ? rows.push(x.toString("utf8", start + 11, start + 11 + x.readInt32BE(start + 7))) : type === Z && settled(readyForQuery(x, start), Buffer.from(x.subarray(end)));
					} catch (error) {
						reject(error);
					}
				}
				function notice(x) {
					try {
						options.onnotice ? options.onnotice(x) : options.onnotice === false || console.log(x);
					} catch (error) {}
				}
				function authenticate(x) {
					authing = authing.then(() => auth(x)).then((reply) => reply && socket.write(reply));
					authing.catch(reject);
				}
				function settled(x, rest) {
					authing.then(() => ready(x, rest), () => {});
				}
				function ready(x, rest) {
					if (!auth.authenticated) return reject(Errors.generic("AUTHENTICATION_INCOMPLETE", "The server was ready before it accepted the authentication"));
					status = x;
					const known = "in_hot_standby" in parameters && "default_transaction_read_only" in parameters;
					if (options.target_session_attrs && !known && !probing) {
						probing = true;
						return socket.write(Query("show transaction_read_only; select pg_catalog.pg_is_in_recovery()"));
					}
					const later = [];
					frames.pause();
					socket.ondata = (x) => later.push(Buffer.from(x));
					resolve({
						socket,
						get rest() {
							return later.length ? Buffer.concat([rest, ...later]) : rest;
						},
						backend,
						parameters,
						status,
						attributes: {
							readOnly: (known ? parameters.default_transaction_read_only : rows[0]) === "on",
							standby: known ? parameters.in_hot_standby === "on" : rows[1] === "t"
						},
						host,
						port,
						cancel: () => cancel(options, host, port, backend)
					});
				}
			});
		}
	});
}
async function negotiate(socket, options) {
	if (!secured(options) || socket.negotiated) return;
	const ssl = options.ssl, tls = secureOptions(ssl);
	if (options.sslnegotiation === "direct") return socket.upgrade({
		...tls,
		ALPNProtocols: ["postgresql"]
	});
	const answer = new Promise((r) => socket.ondata = (x) => r(x[0]));
	socket.write(SSLRequest());
	if (await answer === S) return socket.upgrade(tls);
	if (ssl !== "prefer" && ssl !== "allow") throw Errors.generic("SSL_NOT_SUPPORTED", "The server does not support SSL connections");
}
function cancel(options, host, port, { pid, secret }) {
	const { setTimeout, clearTimeout } = options.timers;
	return new Promise((resolve, reject) => {
		let socket = null, raw = null, written = false, settled = false;
		const limit = options.cancel_timeout || options.connect_timeout, timer = limit && setTimeout(() => done(!written && Errors.connection("CONNECT_TIMEOUT", options, host, port)), limit * 1e3);
		Socket(options, host, port, (x) => raw = x).then(async (x) => {
			socket = x;
			if (settled) return socket.destroy();
			await negotiate(socket, options);
			socket.onclose = () => done();
			written = true;
			socket.end(Cancel(pid, secret));
		}).catch(done);
		function done(error) {
			if (settled) return;
			settled = true;
			timer && clearTimeout(timer);
			socket ? socket.destroy() : raw && raw.destroy();
			error ? reject(error) : resolve();
		}
	});
}
var salted = /* @__PURE__ */ new Map();
var methods = {
	3: "password",
	5: "md5",
	7: "gss",
	9: "sspi",
	10: "scram-sha-256"
};
var requested = {
	none: "server did not complete authentication",
	password: "server requested a cleartext password",
	md5: "server requested a hashed password",
	gss: "server requested GSSAPI authentication",
	sspi: "server requested SSPI authentication",
	"scram-sha-256": "server requested SASL authentication"
};
function refuse(require, method) {
	const list = require.split(",").map((x) => x.trim()), negated = list[0][0] === "!";
	if (negated === list.includes(negated ? "!" + method : method)) throw Errors.generic("AUTH_METHOD_REFUSED", "authentication method requirement \"" + require + "\" failed: " + requested[method]);
}
function Auth({ user, pass, binding = "prefer", require = null, socket }) {
	let nonce, used = null, signature, verified = true, bound = false, header = "n,,";
	respond.authenticated = false;
	return respond;
	async function respond(x) {
		const type = x.readInt32BE(5), method = type === 0 ? used === null && "none" : methods[type];
		require && method && refuse(require, method);
		method && method !== "none" && (used = method);
		if ((type === 3 || type === 5) && binding === "require") throw unbound("the server asked for " + (type === 3 ? "a cleartext" : "an MD5") + " password");
		return type === 0 ? ok() : type === 3 ? Password(await password()) : type === 5 ? Password("md5" + md5(Buffer.concat([Buffer.from(md5(await password() + user)), x.subarray(9, 13)]))) : type === 10 ? start(x) : type === 11 ? proceed(x, await password()) : type === 12 ? finish(x) : unsupported(type);
	}
	function start(x) {
		const offered = x.toString("utf8", 9).split("\0"), certificate = binding !== "disable" && socket && socket.certificate && socket.certificate(), hash = certificate && endpoint(certificate), plus = !!hash && offered.includes("SCRAM-SHA-256-PLUS");
		if (binding === "require" && !plus) throw unbound(offered.includes("SCRAM-SHA-256-PLUS") ? "the server certificate could not be hashed for it" : "the server did not offer it");
		if (!plus && !offered.includes("SCRAM-SHA-256")) throw Errors.generic("SASL_MECHANISM_NOT_SUPPORTED", "The server offered no supported SASL mechanism");
		header = plus ? "p=tls-server-end-point,," : hash ? "y,," : "n,,";
		bound = plus ? hash : false;
		nonce = crypto$1.randomBytes(18).toString("base64");
		verified = false;
		return SASL(plus ? "SCRAM-SHA-256-PLUS" : "SCRAM-SHA-256", header + "n=*,r=" + nonce);
	}
	function proceed(x, pass) {
		const res = x.toString("utf8", 9).split(",").reduce((acc, x) => (acc[x[0]] = x.slice(2), acc), {}), key = sha256(pass + "\0" + res.s + "\0" + res.i).toString("base64");
		if (!res.r.startsWith(nonce)) throw Errors.generic("SASL_NONCE_MISMATCH", "The server nonce does not start with the client nonce");
		if (!salted.has(key)) {
			salted.size >= 64 && salted.delete(salted.keys().next().value);
			salted.set(key, crypto$1.pbkdf2Sync(pass, Buffer.from(res.s, "base64"), +res.i, 32, "sha256"));
		}
		const saltedPassword = salted.get(key), clientKey = hmac(saltedPassword, "Client Key"), channel = (bound ? Buffer.concat([Buffer.from(header), bound]) : Buffer.from(header)).toString("base64"), auth = "n=*,r=" + nonce + ",r=" + res.r + ",s=" + res.s + ",i=" + res.i + ",c=" + channel + ",r=" + res.r;
		signature = hmac(hmac(saltedPassword, "Server Key"), auth).toString("base64");
		return SASLResponse("c=" + channel + ",r=" + res.r + ",p=" + xor(clientKey, hmac(sha256(clientKey), auth)).toString("base64"));
	}
	function finish(x) {
		if (!signature || x.toString("utf8", 9).split("\0", 1)[0].slice(2) !== signature) throw Errors.generic("SASL_SIGNATURE_MISMATCH", "The server did not return the correct signature");
		verified = true;
		return null;
	}
	function ok() {
		if (!verified) throw Errors.generic("SASL_SIGNATURE_MISMATCH", "The server ended SCRAM authentication without proving it knows the password");
		if (binding === "require" && !bound) throw unbound("the server authenticated without it");
		respond.authenticated = true;
		return null;
	}
	function unsupported(type) {
		throw Errors.generic("AUTH_TYPE_NOT_IMPLEMENTED", "Authentication type " + type + " is not supported");
	}
	function password() {
		return Promise.resolve(typeof pass === "function" ? pass() : pass);
	}
}
function unbound(reason) {
	return Errors.generic("CHANNEL_BINDING_REQUIRED", "channel_binding is require, but " + reason);
}
var signatures = {
	"2a864886f70d010104": "sha256",
	"2a864886f70d010105": "sha256",
	"2a864886f70d01010e": "sha224",
	"2a864886f70d01010b": "sha256",
	"2a864886f70d01010c": "sha384",
	"2a864886f70d01010d": "sha512",
	"2a8648ce3d0401": "sha256",
	"2a8648ce3d040301": "sha224",
	"2a8648ce3d040302": "sha256",
	"2a8648ce3d040303": "sha384",
	"2a8648ce3d040304": "sha512",
	"2a8648ce380403": "sha256",
	"608648016503040302": "sha256"
};
var digests = {
	"2b0e03021a": "sha256",
	"608648016503040201": "sha256",
	"608648016503040202": "sha384",
	"608648016503040203": "sha512",
	"608648016503040204": "sha224"
};
function endpoint(certificate) {
	try {
		const x = Buffer.from(certificate), algorithm = signature(x);
		return algorithm ? crypto$1.createHash(algorithm).update(x).digest() : null;
	} catch (_) {
		return null;
	}
}
function signature(x) {
	const algorithm = der(x, der(x, der(x, 0).body).end), oid = der(x, algorithm.body), name = x[oid.start] === 6 && x.toString("hex", oid.body, oid.end);
	if (name !== "2a864886f70d01010a") return signatures[name];
	if (oid.end >= algorithm.end) return "sha256";
	const params = der(x, oid.end), first = params.body < params.end && der(x, params.body);
	if (!first || x[first.start] !== 160) return "sha256";
	const hash = der(x, der(x, first.body).body);
	return digests[x.toString("hex", hash.body, hash.end)];
}
function der(x, start) {
	let length = x[start + 1], body = start + 2;
	if (length & 128) {
		const n = length & 127;
		length = 0;
		for (let i = 0; i < n; i++) length = length * 256 + x[body + i];
		body += n;
	}
	if (body + length > x.length) throw new Error("Truncated certificate");
	return {
		start,
		body,
		end: body + length
	};
}
function md5(x) {
	return crypto$1.createHash("md5").update(x).digest("hex");
}
function hmac(key, x) {
	return crypto$1.createHmac("sha256", key).update(x).digest();
}
function sha256(x) {
	return crypto$1.createHash("sha256").update(x).digest();
}
function xor(a, b) {
	const x = Buffer.allocUnsafe(a.length);
	for (let i = 0; i < a.length; i++) x[i] = a[i] ^ b[i];
	return x;
}
function pgpass(file, host, port, database, user) {
	if (!file) return null;
	let text;
	try {
		const stat = fs.statSync(file);
		if (!stat.isFile() || process.platform !== "win32" && stat.mode & 63) return null;
		text = fs.readFileSync(file, "utf8");
	} catch (_) {
		return null;
	}
	const wanted = [
		host,
		String(port),
		database,
		user
	];
	for (const line of text.split(/\r?\n/)) {
		const fields = line && line[0] !== "#" ? split$1(line) : [];
		if (fields.length === 5 && wanted.every((x, i) => fields[i] === "*" || fields[i] === x)) return fields[4];
	}
	return null;
}
function split$1(line) {
	const fields = [];
	let field = "";
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === "\\" && i + 1 < line.length) field += line[++i];
		else if (c === ":" && fields.length < 4) fields.push(field), field = "";
		else field += c;
	}
	fields.push(field);
	return fields;
}
var text = text$1;
var noop$2 = () => {};
var ending = /^\s*(commit|end|abort|rollback(?!\s+to\b)|prepare\s+transaction)\b/i;
var limit$1 = 1e3;
var refused = "postgres.js: query could not be built";
var skip = Symbol("skip");
var held = Symbol("held");
var unknown = 100;
var states = /* @__PURE__ */ new WeakMap();
var after = 16;
var variety = 16;
var ids = 1;
var compiles = true;
function Connection(ready, options, events) {
	const { socket } = ready, timers = options.timers, defer = timers.nextTick || process.nextTick, { transform } = options, sent = [], unflushed = [], pending = [], running = /* @__PURE__ */ new Set(), open = /* @__PURE__ */ new Set(), prepared = /* @__PURE__ */ new Map(), plains = /* @__PURE__ */ new WeakMap(), out = Writer(), frames = Frames(frame, socket.shared, (error) => (connection.fatal = error, socket.destroy()));
	let stash = null, heard = timers.now(), at = heard, rolling = false, fence = null, drained = null, status = ready.status, flushing = false, closed = null, closing = null, portals = 0, traced = 0, epoch = 0;
	const connection = {
		id: ids++,
		host: ready.host,
		port: ready.port,
		backend: ready.backend,
		parameters: ready.parameters,
		prepared,
		sent,
		pending,
		status,
		closed: null,
		closing: false,
		blocker: null,
		headSince: 0,
		weight: 0,
		heavies: 0,
		notables: 0,
		lease: null,
		loading: false,
		typing: null,
		releasing: false,
		retiring: false,
		retired: null,
		index: 0,
		idleSince: 0,
		idleTimer: null,
		lifeTimer: null,
		fatal: null,
		uncertain: false,
		onended: null,
		send,
		batch,
		simple,
		describe: describe$1,
		local,
		cancel,
		close: close$1,
		destroy,
		go,
		ref: () => socket.ref(),
		unref: () => socket.unref()
	};
	socket.ondata = (x) => (heard = at = timers.now(), frames.push(x));
	socket.ondrain = ondrain;
	socket.onclose = onclose;
	ready.rest && ready.rest.length && frames.push(ready.rest);
	socket.resume();
	return connection;
	function ondrain() {
		const x = drained;
		drained = null;
		x && x();
	}
	function schedule(now) {
		if (now || out.length >= 65536) return flush$1();
		flushing || (flushing = true, defer(flush$1));
		return true;
	}
	function flush$1() {
		flushing = false;
		unflushed.length && stamp();
		if (closed) return out.take(), true;
		return out.length ? socket.write(out.take()) : true;
	}
	function holds(x) {
		return x.describing || x.described && socket.serial && !x.nosync && !x.done || x.gate && x.learn && !x.error || !!x.error && !x.done || x.flushing && !x.synced || x.streaming && x.open || x.alone && !x.done;
	}
	function refresh() {
		connection.blocker && !holds(connection.blocker) && (connection.blocker = null);
		release();
	}
	function queue(x) {
		if (closed) return settleError(x, copy(closed));
		if (connection.blocker && connection.blocker.streaming && connection.blocker.open) return settleError(x, Errors.generic("COPY_IN_PROGRESS", "You cannot execute queries during copy"));
		x.query && (x.query.state = connection.backend);
		if (fence) pending.splice(pending.indexOf(fence), 0, x);
		else if (x.ends && open.size) pending.push(fence = x);
		else if (connection.blocker || pending.length) pending.push(x);
		else return write(x), schedule();
		release();
	}
	function release() {
		while (!connection.blocker && pending.length && pending[0] !== fence) write(pending.shift());
		schedule();
	}
	function write(x) {
		if (x.kind === "local" && sent.length === 0) return queueMicrotask(() => settle(x));
		const mark = out.length;
		let result;
		try {
			result = x.write(x);
		} catch (error) {
			x.own = error;
			result = skip;
		}
		if (result === held) {
			out.truncate(mark);
			x.loose = false;
			connection.blocker = sent.find((y) => y.gate && holds(y)) || null;
			connection.blocker && connection.blocker.nosync && !connection.blocker.flushed && (connection.blocker.flushed = true, flush(out), schedule());
			return pending.unshift(x);
		}
		if (result === skip) {
			out.truncate(mark);
			x.fresh = null;
			x.parses = [];
			x.portal = "";
			x.describing = x.synced = x.flushing = x.open = false;
			if (x.batch) {
				x.entry = null;
				parse$1(out, "", refused);
				x.parses = [""];
				abort(x);
			} else if (!x.own || x.kind === "step" || !connection.lease) {
				x.kind = "local";
				uncost(x);
				x.cost = void 0;
				return sent.length === 0 ? queueMicrotask(() => settle(x)) : sent.push(x);
			} else {
				x.kind = "simple";
				x.text = refused;
				x.results = [];
				x.entry = null;
				sync$1(x, true);
			}
		}
		x.fresh && register(x.fresh);
		x.portal && x.kind === "query" && open.add(x);
		x.query && (x.query.active = sent.length === 0);
		x.ends && epoch++;
		x.epoch = epoch;
		options.scheduler && sent.length === 0 && (connection.headSince = timers.now());
		sent.push(x);
		holds(x) && (connection.blocker = x);
		x.trace && wrote(x);
	}
	function sync$1(x, refuse) {
		if (x.synced) return;
		x.synced = true;
		refuse ? query(out, refused) : sync(out);
		schedule();
	}
	function register(entry) {
		prepared.get(entry.name) && prepared.delete(entry.name);
		prepared.set(entry.name, entry);
		entry.owner.entry = entry;
		entry.owner.fresh = null;
		if (prepared.size <= limit$1) return;
		for (const [name, x] of prepared) if (x.state !== "parsing") {
			prepared.delete(name);
			close(out, "S", name);
			return;
		}
	}
	function drop(entry) {
		prepared.get(entry.name) === entry && prepared.delete(entry.name);
	}
	function send(query) {
		const { statement } = query.wire, x = Exchange("query", query, connection.lease, extended);
		x.statement = statement;
		x.ends = statement.ends === void 0 ? statement.ends = ending.test(statement.text) : statement.ends;
		options.scheduler && cost(x);
		queue(x);
	}
	function batch(query, parts) {
		const b = {
			query,
			parts,
			results: new Array(parts.length),
			settled: new Array(parts.length).fill(false),
			left: parts.length,
			error: null,
			index: -1,
			aborted: null
		};
		parts.forEach((part, i) => {
			part.resolve = (result) => batched(b, i, null, result);
			part.reject = (error) => batched(b, i, error);
			if (b.aborted) return batched(b, i, skipped(b.aborted, i));
			const x = Exchange("query", part, connection.lease, extended);
			x.statement = part.wire.statement;
			x.ends = x.statement.ends === void 0 ? x.statement.ends = ending.test(x.statement.text) : x.statement.ends;
			x.batch = b;
			x.nosync = i < parts.length - 1;
			options.scheduler && cost(x);
			queue(x);
		});
	}
	function batched(b, i, error, result) {
		if (b.settled[i]) return;
		b.settled[i] = true;
		b.left--;
		error ? (b.error === null || i < b.index && !error.skipped) && (b.error = error, b.index = i) : b.results[i] = result;
		if (b.left) return;
		const { query, parts, results } = b;
		if (b.error) {
			b.error.index = b.index;
			parts.forEach((part, j) => {
				Query$1.prototype.reject.call(part, j === b.index ? b.error : skipped(b.error, b.index));
				part.catch(noop$2);
			});
			return query.reject(b.error);
		}
		parts.forEach((part, j) => Query$1.prototype.resolve.call(part, results[j]));
		query.resolve(results);
	}
	function skipped(error, index) {
		const x = copy(error);
		x.index = index;
		x.skipped = true;
		return x;
	}
	function part(x) {
		sent.shift();
		options.scheduler && timed(x);
		x.done = true;
		x.open = false;
		x.trace && traced--;
		connection.blocker === x && (connection.blocker = null);
		settle(x);
		const next = sent[0];
		if (next && next.query) {
			next.query.active = true;
			next.cancel && turn(next);
		}
		release();
	}
	function abort(x) {
		if (x.aborted) return;
		x.aborted = true;
		const b = x.batch, error = x.own || x.error;
		b.aborted = error;
		let synced = !x.nosync && x.synced;
		const at = sent.indexOf(x);
		for (let i = at === -1 ? sent.length : at + 1; i < sent.length;) {
			const y = sent[i];
			if (y.batch === b) {
				sent.splice(i, 1);
				synced = synced || !y.nosync && y.synced;
				drop(y);
				connection.blocker === y && (connection.blocker = null);
			} else i++;
		}
		for (let i = 0; i < pending.length;) {
			const y = pending[i];
			y.batch === b ? (pending.splice(i, 1), drop(y)) : i++;
		}
		synced || sync(out);
		x.nosync = false;
		x.synced = true;
		schedule();
		function drop(y) {
			y.entry && y.entry.owner === y && y.entry.state === "parsing" && (y.entry.state = "stale");
			y.done = true;
			y.trace && traced--;
			uncost(y);
			settleError(y, skipped(error, b.parts.indexOf(y.query)));
		}
	}
	function cost(x) {
		const { query } = x;
		query.cost && !query.cursorFn && !query.streaming && (x.cost = query.cost.est === void 0 ? unknown : query.cost.est);
		if (x.cost === void 0) return;
		connection.weight += x.cost;
		x.cost >= 100 && connection.heavies++;
		x.cost >= 5 && connection.notables++;
	}
	function uncost(x) {
		if (x.cost === void 0) return;
		connection.weight -= x.cost;
		x.cost >= 100 && connection.heavies--;
		x.cost >= 5 && connection.notables--;
	}
	function timed(x) {
		const t = at;
		if (x.cost !== void 0) {
			uncost(x);
			const sample = t - connection.headSince, c = x.query.cost;
			c.est = c.est === void 0 || sample > c.est ? sample : c.est + (sample - c.est) * .1;
			events.ontimed && events.ontimed(sample, t);
		}
		connection.headSince = t;
	}
	function extended(x) {
		const { query } = x, { built } = query.wire, statement = x.statement, name = statement.name, current = name ? prepared.get(name) : null;
		if (query.cursorFn) {
			x.rows = query.cursorRows;
			x.portal = transaction() ? "c" + portals++ : "";
			x.flushing = !x.portal;
		}
		x.streaming = x.open = !!query.streaming;
		if (current && current.state === "parsing" && current.oids === null && current.owner && !current.owner.error) {
			if (!current.owner.loose) throw Errors.generic("STATEMENT_PENDING", "A statement was used before its description arrived");
			current.owner.gate = true;
			return held;
		}
		if (current && current !== x.previous && usable(current, statement)) {
			const b = query.isRaw === true || query.ownParsers ? null : binaries(current);
			x.entry = current;
			x.columns = b ? b.columns : current.columns;
			x.formats = b ? b.formats : null;
			x.values = serialize(current.oids, built, current);
			return run$1(x, name);
		}
		if (x.retried) {
			x.verify = true;
			parse$1(out, "", statement.text, built.oids);
			describe(out, "S", "");
			flush(out);
			x.describing = true;
			return;
		}
		const typed = !inferred(built);
		name && (x.fresh = Entry(name, x, typed ? built.oids : null));
		current && close(out, "S", name);
		parse(x, name, statement.text, built.oids);
		describe(out, "S", name);
		if (!typed && !loose(x, built)) {
			flush(out);
			x.describing = true;
			return;
		}
		x.learn = true;
		x.values = typed ? serialize(built.oids, built, x.fresh || {}) : untyped(x, built);
		run$1(x, name);
	}
	function binaries(entry) {
		if (entry.binaryOf === entry.columns) return entry.binary;
		const columns = entry.columns, formats = new Array(columns.length);
		let binary = null;
		for (let i = 0; i < columns.length; i++) {
			const decode = events.binary(columns[i].type);
			formats[i] = decode ? 1 : 0;
			decode && ((binary || (binary = columns.slice()))[i] = {
				...columns[i],
				decode
			});
		}
		entry.binaryOf = columns;
		return entry.binary = binary && {
			columns: binary,
			formats
		};
	}
	function loose(x, built) {
		if (!events.plain || x.query.cursorFn || x.streaming) return false;
		const { oids, values } = built, seen = x.statement.seen.params;
		for (let i = 0; i < oids.length; i++) if (!oids[i] && values[i] !== null && !(seen && typeof values[i] === "number" && isFinite(values[i]))) return false;
		return x.loose = true;
	}
	function untyped(x, built) {
		const { oids, values } = built, seen = x.statement.seen.params, out = new Array(values.length);
		for (let i = 0; i < values.length; i++) out[i] = values[i] === null ? null : oids[i] ? events.serializer(oids[i])(values[i]) : seen && dated(seen[i]) ? events.serializer(seen[i])(values[i]) : "" + values[i];
		return out;
	}
	function parse(x, name, text, oids) {
		parse$1(out, name, text, oids);
		x.parses.push(name);
	}
	function run$1(x, name) {
		const mark = out.length;
		try {
			x.nosync ? (bind(out, x.portal, name, x.values, void 0, x.formats || void 0), execute(out, x.portal, x.rows)) : run(out, x.portal, name, x.values, x.rows, x.flushing, x.formats);
		} catch (error) {
			out.truncate(mark);
			throw error;
		}
		x.flushing || (x.synced = true);
		const oids = x.entry ? x.entry.oids : x.params || (x.loose ? null : x.query.wire.built.oids);
		oids ? debug(x.statement.text, x.values, oids) : x.later = true;
	}
	function logged(item, oids) {
		item.later && oids && (item.later = false, debug(item.statement.text, item.values, oids));
	}
	function usable(entry, statement) {
		return entry.oids !== null && (entry.state === "parsing" || entry.state === "ready" && entry.version === statement.version);
	}
	function learned(entry, statement) {
		const shape = entry.oids.join() + ":" + entry.columns.map((x) => x.type).join();
		if (statement.shape !== shape) {
			statement.shape === void 0 || statement.version++;
			statement.shape = shape;
		}
		entry.version = statement.version;
	}
	function inferred(built) {
		for (let i = 0; i < built.oids.length; i++) if (!built.oids[i]) return true;
		return false;
	}
	function serialize(oids, built, cache) {
		const serializers = cache.serializers || (cache.serializers = oids.map((x, i) => events.serializer(built.oids[i] || x))), values = built.values, out = new Array(values.length);
		for (let i = 0; i < values.length; i++) {
			out[i] = values[i] === null ? null : serializers[i](values[i]);
			out[i] === null || out[i] === void 0 || typeof out[i] === "string" || out[i] instanceof Uint8Array || Buffer.byteLength(out[i]);
		}
		return out;
	}
	function transaction() {
		return !!connection.lease && connection.lease.kind === "transaction";
	}
	function described(x) {
		x.describing = false;
		x.described = true;
		if (x.halted) return x.own = x.halted, sync$1(x, !!connection.lease);
		const { built } = x.query.wire, name = x.statement.name, params = x.params || [], columns = x.columns || [];
		try {
			if (x.verify) {
				const previous = x.previous;
				if (previous && same(previous, params, columns)) {
					if (x.original) {
						x.own = x.original;
						return sync$1(x);
					}
				} else if (previous) {
					stale(previous);
					x.statement.version++;
				}
				x.values = serialize(params, built, {});
				return run$1(x, "");
			}
			const entry = x.entry;
			entry && (entry.oids = params, entry.columns = columns, learned(entry, x.statement));
			x.values = serialize(params, built, entry || {});
			run$1(x, name);
		} catch (error) {
			x.own = error;
			x.batch ? (parse$1(out, "", refused), x.parses.push(""), abort(x)) : sync$1(x, !!connection.lease);
		}
	}
	function same(entry, params, columns) {
		const a = entry.oids || [], b = entry.columns;
		return !!b && a.length === params.length && params.every((x, i) => x === a[i]) && b.length === columns.length && columns.every((x, i) => x.type === b[i].type);
	}
	function describe$1(statement, oids, query) {
		return new Promise((resolve, reject) => {
			const x = Exchange("describe", null, connection.lease, (x) => {
				parse$1(out, "", statement.text, oids);
				describe(out, "S", "");
				sync$1(x);
			});
			x.for = query || null;
			x.resolve = resolve;
			x.reject = reject;
			queue(x);
		});
	}
	function simple(query$1, sql) {
		const x = Exchange("simple", query$1, connection.lease, (x) => {
			debug(sql, [], []);
			query(out, sql);
			x.synced = true;
		});
		x.text = sql;
		x.results = [];
		x.ends = ending.test(sql);
		x.streaming = x.open = !!query$1.streaming;
		options.scheduler && cost(x);
		queue(x);
	}
	function local(query, error) {
		queue(Exchange("query", query, connection.lease, () => {
			throw error;
		}));
	}
	function cancel(query) {
		if (query.parts) return cancelBatch(query);
		if (stash && sent[0] && sent[0].query === query) {
			sent[0].own = Errors.generic("57014", "canceling statement due to user request");
			go();
			return Promise.resolve();
		}
		if (running.has(query) || sent[0] && sent[0].query === query && sent[0].awaiting) return query.aborted = Errors.generic("57014", "canceling statement due to user request"), Promise.resolve();
		const i = pending.findIndex((x) => x.query === query || x.for === query);
		if (i !== -1) {
			const [x] = pending.splice(i, 1);
			x === fence && (fence = null);
			uncost(x);
			settleError(x, Errors.generic("57014", "canceling statement due to user request"));
			release();
			return Promise.resolve();
		}
		const x = sent.find((x) => x.query === query || x.for === query);
		if (!x) return Promise.resolve();
		if (x.describing && (x === sent[0] || !query.timedOut)) return x.halted = Errors.generic("57014", "canceling statement due to user request"), Promise.resolve();
		if (x === sent[0] && x.completed) return expect(x), Promise.resolve();
		if (x === sent[0] && (query.active || x.for)) return cancelling(x);
		quiet(x);
		return new Promise((resolve, reject) => x.cancel = {
			resolve,
			reject
		});
	}
	function turn(x) {
		x.silence && (timers.clearTimeout(x.silence), x.silence = null);
		const go = () => {
			x.silence = null;
			if (closed || x.done || sent[0] !== x) return x.cancel.resolve();
			if (x.completed) return expect(x), x.cancel.resolve();
			cancelling(x).then(x.cancel.resolve, x.cancel.reject);
		};
		x.query && x.query.timedOut && options.query_timeout ? x.silence = timers.setTimeout(go, options.query_timeout * 1e3) : defer(go);
	}
	function quiet(x) {
		if (!options.cancel_timeout || x.silence) return;
		const ms = options.cancel_timeout * 1e3, check = () => {
			x.silence = null;
			const query = x.query || x.for;
			if (closed || x.done || !query || query.settled) return;
			const idle = timers.now() - heard;
			idle >= ms ? destroy(Errors.generic("CANCEL_UNANSWERED", "The server sent nothing within cancel_timeout (" + options.cancel_timeout + " seconds) while a canceled query waited, so whether it ran is unknown")) : x.silence = timers.setTimeout(check, ms - idle);
		};
		x.silence = timers.setTimeout(check, ms);
	}
	function cancelling(x) {
		expect(x);
		return ready.cancel();
	}
	function expect(x) {
		options.cancel_timeout && !x.unanswered && (x.unanswered = timers.setTimeout(() => unanswered(x), options.cancel_timeout * 1e3));
	}
	function unanswered(x) {
		x.unanswered = null;
		const query = x.batch ? x.batch.query : x.query || x.for;
		if (closed || x.done && !x.batch || !query || query.settled) return;
		destroy(Errors.generic("CANCEL_UNANSWERED", "The server did not answer within cancel_timeout (" + options.cancel_timeout + " seconds) after a query was canceled, so whether it ran is unknown"));
	}
	function answered(x) {
		x.silence && (timers.clearTimeout(x.silence), x.silence = null);
		x.unanswered && (!x.batch || x.batch.query.settled) && (timers.clearTimeout(x.unanswered), x.unanswered = null);
	}
	function cancelBatch(query) {
		const x = sent.find((x) => x.batch && x.batch.query === query);
		if (x) {
			if (x === sent[0]) return cancelling(x);
			quiet(x);
			return new Promise((resolve, reject) => x.cancel = {
				resolve,
				reject
			});
		}
		const first = pending.find((x) => x.batch && x.batch.query === query);
		if (first) {
			first.own = Errors.generic("57014", "canceling statement due to user request");
			first.write = () => {
				throw first.own;
			};
		}
		return Promise.resolve();
	}
	function close$1() {
		closing || (connection.closing = true, closing = new Promise((r) => {
			connection.onended = r;
			idle() && terminate();
		}));
		return closing;
	}
	function idle() {
		return sent.length === 0 && pending.length === 0;
	}
	function terminate() {
		if (closed) return connection.onended && connection.onended();
		flush$1();
		socket.end(Terminate());
	}
	function destroy(error) {
		closing || (connection.closing = true, closing = Promise.resolve());
		socket.destroy(error);
	}
	function onclose(error) {
		if (closed) return;
		out.take();
		connection.blocker = null;
		fence = null;
		connection.notables = 0;
		connection.weight = 0;
		connection.heavies = 0;
		const head = sent[0], failed = head && head.error && head.error.severity === "FATAL" ? head.error : null, fatal = connection.fatal || failed;
		connection.uncertain = !!(fatal && head && head.ends);
		connection.closed = closed = Errors.connection(closing ? "CONNECTION_DESTROYED" : "CONNECTION_CLOSED", options, ready.host, ready.port);
		closed.cause = fatal || error || void 0;
		sent.concat(pending).forEach((x) => x.cancel && x.cancel.resolve());
		sent.splice(0).forEach((x) => {
			x.stream && x.stream.destroy(closed);
			x.own ? settle(x) : failed ? settleError(x, x === head ? failed : copy(failed)) : settleError(x, copy(closed));
		});
		pending.splice(0).forEach((x) => x.own ? settle(x) : settleError(x, copy(closed)));
		running.forEach((query) => query.settled || query.reject(decorate(query, copy(closed))));
		running.clear();
		open.clear();
		connection.onended && connection.onended();
		events.onclose(connection, closed);
	}
	function decorate(query, error) {
		return queryError(error, query, options.debug);
	}
	function settleError(x, error) {
		answered(x);
		x.kind === "describe" ? x.reject(error) : x.query && !x.query.settled && x.query.reject(decorate(x.query, error));
	}
	function debug(text, values, oids) {
		typeof options.debug === "function" && options.debug(connection.id, text, values, oids);
	}
	function wrote(x) {
		const trace = x.trace;
		traced++;
		trace.query = x.text || x.statement.text;
		trace.statement = x.statement ? x.statement.name : "";
		trace.parameters = options.debug ? x.query.parameters : void 0;
		trace.connection = connection.id;
		trace.host = connection.host;
		trace.port = connection.port;
		unflushed.push(trace);
	}
	function stamp() {
		const at = now();
		for (const trace of unflushed) trace.sent = at;
		unflushed.length = 0;
	}
	function first() {
		const x = sent[0];
		x && x.trace && x.trace.firstByte === null && (x.trace.firstByte = now());
	}
	function frame(type, x, start, end) {
		if (!events.typed && stash === null && (type === 84 || type === 116) && events.unknown(type === 84 ? rowDescription(x, start, end, oidOf) : parameterDescription(x, start))) {
			stash = {
				type,
				x: Buffer.from(x.subarray(start, end))
			};
			frames.pause();
			return events.need(connection);
		}
		dispatch(type, x, start, end);
	}
	function go() {
		if (!stash) return;
		const { type, x } = stash;
		at = timers.now();
		dispatch(type, x, 0, x.length);
		stash = null;
		wake();
	}
	function wake() {
		at = timers.now();
		frames.resume();
	}
	function dispatch(type, x, start, end) {
		traced && first();
		try {
			type === 68 ? DataRow(x, start) : type === 100 ? CopyData(x, start, end) : type === 90 ? ReadyForQuery(x, start) : type === 67 ? CommandComplete(x, start, end) : type === 50 ? BindComplete() : type === 49 ? ParseComplete() : type === 51 || (type === 116 ? ParameterDescription(x, start) : type === 84 ? RowDescription(x, start) : type === 110 ? NoData() : type === 69 ? ErrorResponse(x, start, end) : type === 115 ? PortalSuspended() : type === 73 ? EmptyQueryResponse() : type === 65 ? NotificationResponse(x, start) : type === 78 ? NoticeResponse(x, start, end) : type === 83 ? ParameterStatus(x, start) : type === 71 ? CopyInResponse() : type === 72 ? CopyOutResponse() : type === 87 ? CopyBothResponse() : type === 99 ? CopyDone() : type === 86 ? unsupported("FunctionCallResponse") : type === 118 && unsupported("NegotiateProtocolVersion"));
		} catch (error) {
			const x = sent[0];
			x ? fail(x, error) : destroy(error);
		}
		connection.blocker && !holds(connection.blocker) && (connection.blocker = null, release());
		out.length && schedule();
	}
	function fail(x, error) {
		x.error = x.error || error;
		x.describing = false;
		x.open = false;
		x.batch ? abort(x) : sync$1(x);
	}
	function unsupported(x) {
		sent[0] && fail(sent[0], Errors.notSupported(x));
	}
	function ParseComplete() {
		const x = sent[0], name = x.parses.shift();
		name && x.entry && x.entry.name === name && x.entry.owner === x && x.entry.state === "parsing" && (x.entry.state = "ready");
	}
	function BindComplete() {
		const x = sent[0];
		x.bound = true;
		if (!x.columns && x.entry) {
			x.columns = x.entry.columns;
			x.result.columns = shown(x, x.columns);
		}
	}
	function ParameterDescription(x, start) {
		const item = sent[0];
		item.params = parameterDescription(x, start);
		item.statement && item.statement.seen && (item.statement.seen.params = item.params);
		item.loose && item.entry && item.entry.owner === item && item.entry.oids === null && (item.entry.oids = item.params);
		logged(item, item.params);
	}
	function RowDescription(x, start) {
		received(sent[0], rowDescription(x, start, 0, column));
	}
	function NoData() {
		received(sent[0], []);
	}
	function received(x, columns) {
		if (x.kind === "simple" && x.result.command !== null) {
			x.results.push(x.result);
			x.result = new Result();
		}
		x.columns = columns;
		x.result.columns = shown(x, columns);
		if (x.learn) {
			x.learn = false;
			x.entry && x.entry.owner === x && (x.entry.columns = columns, learned(x.entry, x.statement));
		}
		x.describing && described(x);
	}
	function column(name, table, number, type) {
		const parser = events.parser(type), x = {
			name: transform.column.from ? transform.column.from(name) : name,
			parser: parser.identity ? null : parser,
			decode: events.decoder(type, parser),
			table,
			number,
			type
		};
		transform.column.from && (x._name = name);
		return x;
	}
	function shown(x, columns) {
		if (!x.query || !x.query.untransformed || !columns) return columns;
		let plain = plains.get(columns);
		plain || plains.set(columns, plain = transform.column.from ? columns.map((c) => ({
			...c,
			name: c._name
		})) : columns.slice());
		return plain;
	}
	function DataRow(x, start) {
		const item = sent[0], { query } = item, raw = query.isRaw, from = raw !== true && !query.untransformed ? transform.value.from : null, shape = item.shaped === item.columns ? item.reader : (item.shaped = item.columns, item.reader = query.ownParsers && raw !== true ? Parsed(shown(item, item.columns), query.ownParsers, events.decoder) : Rows(shown(item, item.columns))), columns = shape.columns, fast = raw !== true && read(shape, !!raw, text, from), n = columns.length, result = item.result;
		let row;
		if (fast) row = fast(x, start + 7);
		else {
			row = raw ? new Array(n) : {};
			let i = start + 7;
			for (let j = 0; j < n; j++) {
				const length = x[i] << 24 | x[i + 1] << 16 | x[i + 2] << 8 | x[i + 3], column = columns[j];
				i += 4;
				let value = null;
				if (length !== -1) {
					value = raw === true ? Buffer.from(x.subarray(i, i + length)) : column.decode ? column.decode(x, i, i + length) : column.parser ? column.parser(text(x, i, i + length)) : text(x, i, i + length);
					i += length;
				}
				from && (value = from(value, column));
				raw ? row[j] = value : column.name === "__proto__" ? own(row, column.name, value) : row[column.name] = value;
			}
		}
		const out = transform.row.from && !query.untransformed ? transform.row.from(row) : row;
		query.forEachFn ? query.forEachFn(out, result) : result[result.length] = out;
	}
	function CommandComplete(x, start, end) {
		const item = sent[0], { command, count } = commandComplete(x, start, end), result = item.result;
		result.command = command;
		result.count = count;
		result.state = connection.backend;
		result.statement = item;
		item.query && (item.query.source = item);
		item.kind === "simple" || (result.columns = result.columns || shown(item, item.columns));
		item.final && (item.stream && Object.assign(item.stream, {
			count,
			command
		}), item.final(), item.final = null);
		item.kind !== "simple" && (item.completed = true);
		if (item.kind === "simple") {
			item.results.push(item.result);
			item.result = new Result();
			return;
		}
		if (item.rows) {
			item.finished = true;
			item.flushing && sync$1(item);
			if (result.count || result.length) (item.last = new Promise((r) => r(item.query.cursorFn(result)))).catch(noop$2);
		}
		item.nosync && !item.error && part(item);
	}
	function unsafe(item) {
		const error = () => Errors.generic("UNSAFE_TRANSACTION", "Only use sql.begin, sql.reserved or max: 1");
		rolling = true;
		item.own = error();
		sent.forEach((x) => x.kind !== "local" && (x.own = error()));
		pending.unshift(Exchange("internal", null, null, (x) => (query(out, "rollback"), x.synced = true)));
	}
	function EmptyQueryResponse() {
		const item = sent[0];
		item.kind === "simple" && (item.results.push(item.result), item.result = new Result());
		item.nosync && !item.error && part(item);
	}
	async function PortalSuspended() {
		const item = sent[0];
		if (!item.flushing) return item.suspended = true;
		try {
			item.awaiting = true;
			const next = await item.query.cursorFn(item.result);
			item.awaiting = false;
			item.result = new Result();
			if (closed || item.synced || sent[0] !== item) return;
			if (item.query.aborted) throw item.query.aborted;
			next === CLOSE ? (close(out, "P", ""), sync$1(item)) : (execute(out, "", item.rows), flush(out), schedule());
		} catch (error) {
			item.awaiting = false;
			if (closed || item.synced || sent[0] !== item) return;
			fail(item, error);
		}
		refresh();
	}
	function ErrorResponse(x, start, end) {
		const item = sent[0], error$1 = Errors.postgres(error(x, start, end));
		if (!item) return connection.fatal = error$1;
		item.stream && item.stream.destroy(error$1);
		item.final && (item.final(error$1), item.final = null);
		fail(item, error$1);
	}
	function ReadyForQuery(x, start) {
		connection.status = status = readyForQuery(x, start);
		frames.own(false);
		const item = sent.shift();
		options.scheduler && timed(item);
		item.done = true;
		item.open = false;
		item.trace && traced--;
		item.kind === "internal" && (rolling = false);
		status !== "I" && !rolling && !item.lease && !connection.lease && options.max !== 1 && unsafe(item);
		connection.blocker === item && (connection.blocker = null);
		settle(item);
		item.entry && item.entry.owner === item && (item.entry.owner = null);
		while (sent.length && sent[0].kind === "local") settle(sent.shift());
		release();
		const next = sent[0];
		if (next && next.query) {
			next.query.active = true;
			next.cancel && turn(next);
		}
		closing && idle() && terminate();
		events.onready(connection);
	}
	function settle(x) {
		answered(x);
		settling(x);
		x.batch && answered(x);
	}
	function settling(x) {
		if (x.kind === "internal") return;
		if (x.kind === "describe") return x.error ? x.reject(x.error) : x.resolve({
			params: x.params || [],
			columns: x.columns
		});
		const { query } = x, cursor = x.origin || (x.portal ? x : null);
		cursor && (x.own || x.error || !x.suspended) && unfence(cursor);
		if (x.own) return query.reject(decorate(query, x.own));
		if (x.error) return failed(x);
		if (x.suspended) return suspended(x);
		x.last ? x.last.then(() => query.settled || finish(x), (error) => query.settled || query.reject(decorate(query, error))) : query.settled || finish(x);
	}
	function unfence(cursor) {
		if (!open.delete(cursor) || open.size || !fence) return;
		fence = null;
		release();
	}
	function failed(x) {
		const entry = x.kind === "query" ? x.entry : null;
		const parsing = x.fresh || entry && entry.owner === x && entry.state === "parsing";
		if (x.error.code === "42P05" && x.kind === "query" && x.statement.name && parsing) {
			entry && drop(entry);
			x.statement.name += "_";
			return retryable(x) ? again(x, null) : settleError(x, x.error);
		}
		if (!entry) return settleError(x, x.error);
		if (entry.owner === x && entry.state === "parsing") return drop(entry), settleError(x, x.error);
		if (x.error.code === "26000") {
			drop(entry);
			return retryable(x) ? again(x, null) : settleError(x, x.error);
		}
		if (x.bound) return settleError(x, x.error);
		if (retryable(x)) return again(x, x.error);
		stale(entry);
		settleError(x, x.error);
	}
	function stale(entry) {
		prepared.get(entry.name) === entry && (entry.state = "stale");
	}
	function retryable(x) {
		return !x.retried && !x.batch && !x.cancel && !x.query.cancelled && !x.query.cursorFn && !x.streaming && x.lease === connection.lease && status === "I" && !closing && (sent.length === 0 || !x.lease && options.max !== 1);
	}
	function again(x, original) {
		const retry = Exchange("query", x.query, x.lease, extended);
		retry.statement = x.statement;
		retry.ends = x.ends;
		retry.retried = true;
		retry.original = original;
		retry.previous = x.entry;
		retry.trace = x.trace;
		retry.cost = x.cost;
		if (sent.length) return queue(retry);
		pending.unshift(retry);
		release();
	}
	function suspended(x) {
		const cursor = x.origin || x, { query } = x;
		running.add(query);
		new Promise((r) => r(query.cursorFn(x.result))).then((next) => {
			running.delete(query);
			if (query.settled) return unfence(cursor);
			queue(step(cursor, next === CLOSE || !!query.aborted, query.aborted || null));
		}, (error) => {
			running.delete(query);
			if (query.settled) return unfence(cursor);
			queue(step(cursor, true, error));
		});
	}
	function step(cursor, end, failure) {
		const x = Exchange("step", cursor.query, cursor.lease, stepped);
		x.origin = cursor;
		x.statement = cursor.statement;
		x.entry = cursor.entry;
		x.columns = cursor.columns;
		x.portal = cursor.portal;
		x.rows = cursor.rows;
		x.end = end;
		x.failure = failure;
		return x;
	}
	function stepped(x) {
		const cursor = x.origin;
		if (connection.lease !== cursor.lease || cursor.epoch !== epoch) {
			if (x.failure) throw x.failure;
			if (!x.end) throw outlived();
			return skip;
		}
		x.own = x.failure;
		x.end ? close(out, "P", x.portal) : execute(out, x.portal, x.rows);
		sync$1(x);
	}
	function outlived() {
		return Errors.generic("UNSAFE_TRANSACTION", "The cursor outlived its transaction");
	}
	function finish(x) {
		const { query } = x;
		if (x.kind === "simple") {
			x.result.command !== null && x.results.push(x.result);
			const results = x.results;
			return query.resolve(results.length > 1 ? results : results[0] || x.result);
		}
		query.resolve(x.result);
	}
	function NotificationResponse(x, start) {
		const { pid, channel, payload } = notification(x, start);
		events.onnotify && guard(events.onnotify, channel, payload, pid);
	}
	function guard(fn, ...xs) {
		try {
			fn(...xs);
		} catch (error) {}
	}
	function NoticeResponse(x, start, end) {
		const notice = error(x, start, end);
		listened(channels.notice) && channels.notice.publish({
			notice,
			connection: connection.id,
			host: connection.host,
			port: connection.port,
			database: options.database
		});
		options.onnotice ? guard(options.onnotice, notice) : options.onnotice === false || console.log(notice);
	}
	function ParameterStatus(x, start) {
		const [k, v] = parameterStatus(x, start);
		connection.parameters[k] = v;
		events.onparameter && guard(events.onparameter, k, v);
	}
	function writeData(chunk, callback) {
		copyData(out, chunk);
		flush$1() ? callback() : drained = callback;
	}
	function writable(item) {
		return {
			autoDestroy: true,
			write(chunk, encoding, callback) {
				writeData(chunk, callback);
			},
			destroy(error, callback) {
				callback(error);
				item.stream = null;
				if (!item.copied && !closed && !item.error) {
					copyFail(out, (error || "The COPY stream was destroyed") + "");
					item.copied = true;
					item.open = false;
					schedule(true);
					refresh();
				}
			},
			final(callback) {
				copyDone(out);
				item.copied = true;
				item.open = false;
				item.final = callback;
				schedule(true);
				refresh();
			}
		};
	}
	function CopyInResponse() {
		const item = sent[0];
		item.stream = new Stream.Writable(writable(item));
		item.query.resolve(item.stream);
	}
	function readable(item) {
		return () => {
			item.wanted = true;
			if (!frames.paused()) return;
			wake();
			frames.paused() || socket.resume();
		};
	}
	function abandoned(item) {
		return (error, callback) => {
			callback(error);
			if (!item.stream) return;
			item.stream = null;
			if (frames.paused()) {
				wake();
				frames.paused() || socket.resume();
			}
		};
	}
	function CopyOutResponse() {
		const item = sent[0];
		item.stream = new Stream.Readable({
			read: readable(item),
			destroy: abandoned(item)
		});
		item.open = false;
		frames.own(true);
		item.query.resolve(item.stream);
	}
	function CopyBothResponse() {
		const item = sent[0];
		item.stream = new Stream.Duplex({
			...writable(item),
			read: readable(item)
		});
		frames.own(true);
		item.query.resolve(item.stream);
	}
	function CopyData(x, start, end) {
		const item = sent[0];
		if (!item.stream) return;
		item.wanted = false;
		if (!item.stream.push(frames.owns(x) ? x.subarray(start + 5, end) : Buffer.from(x.subarray(start + 5, end))) && !item.wanted) {
			frames.pause();
			socket.pause();
		}
	}
	function CopyDone() {
		frames.own(false);
		const item = sent[0];
		item.stream && item.stream.push(null);
		item.stream = null;
	}
}
function oidOf(name, table, number, type) {
	return type;
}
function copy(error) {
	const x = Object.create(Object.getPrototypeOf(error), Object.getOwnPropertyDescriptors(error));
	Object.defineProperty(x, "stack", {
		value: error.stack,
		writable: true,
		configurable: true
	});
	[
		"query",
		"parameters",
		"args",
		"types"
	].forEach((k) => delete x[k]);
	return x;
}
function key(name) {
	const x = JSON.stringify(String(name));
	return name === "__proto__" ? "[" + x + "]" : x;
}
function own(row, name, value) {
	Object.defineProperty(row, name, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
function Exchange(kind, query, lease, write) {
	return {
		kind,
		query,
		lease,
		write,
		trace: query && query.trace || null,
		statement: null,
		text: "",
		entry: null,
		fresh: null,
		previous: null,
		parses: [],
		values: null,
		params: null,
		columns: null,
		shaped: null,
		reader: null,
		result: new Result(),
		results: null,
		origin: null,
		portal: "",
		rows: 0,
		end: false,
		failure: null,
		flushing: false,
		streaming: false,
		open: false,
		alone: !!(query && query.alone),
		describing: false,
		learn: false,
		batch: null,
		nosync: false,
		aborted: false,
		flushed: false,
		loose: false,
		gate: false,
		later: false,
		formats: null,
		verify: false,
		synced: false,
		bound: false,
		suspended: false,
		finished: false,
		done: false,
		ends: false,
		epoch: 0,
		retried: false,
		original: null,
		error: null,
		own: null,
		cancel: null,
		halted: null,
		unanswered: null,
		silence: null,
		completed: false,
		for: null,
		stream: null,
		copied: false,
		wanted: false,
		final: null,
		resolve: null,
		reject: null,
		cost: void 0
	};
}
function dated(oid) {
	return oid === 1184 || oid === 1114 || oid === 1082;
}
function Entry(name, owner, oids) {
	return {
		name,
		owner,
		oids,
		columns: null,
		serializers: null,
		binary: null,
		binaryOf: null,
		state: "parsing",
		version: -1
	};
}
function Rows(columns) {
	let state = states.get(columns);
	if (state === void 0) {
		state = {
			columns,
			seen: 0,
			object: null,
			array: null,
			variants: null,
			compilable: compiles && columns.length <= 512 && !columns.some((x) => String(x.name) === "__proto__")
		};
		states.set(columns, state);
	}
	return state;
}
function Parsed(columns, parsers, decoder) {
	const state = Rows(columns), list = columns.map(typeof parsers === "function" ? (c, i) => parsers(c, i) || null : (c) => c.type in parsers ? parsers[c.type] || null : c.parser);
	if (list.every((x, i) => x === columns[i].parser)) return state;
	const variants = state.variants || (state.variants = []), found = variants.find((v) => v.list.every((x, i) => x === list[i]));
	if (found) return found.state;
	const variant = {
		list,
		state: Rows(columns.map((c, i) => list[i] === c.parser ? c : {
			...c,
			parser: list[i],
			decode: list[i] && decoder(c.type, list[i])
		}))
	};
	variants.length === variety && variants.shift();
	variants.push(variant);
	return variant.state;
}
function read(state, array, text, from) {
	const key = array ? "array" : "object";
	if (state[key] !== null) return state[key];
	if (!state.compilable || ++state.seen < after) return null;
	try {
		return state[key] = compile(state.columns, array, text, from);
	} catch (_) {
		compiles = state.compilable = false;
		return null;
	}
}
function compile(columns, array, text, from) {
	const locals = [], body = ["let l = 0"];
	columns.forEach((c, j) => {
		c.decode ? locals.push("d" + j + " = c[" + j + "].decode") : c.parser && locals.push("p" + j + " = c[" + j + "].parser");
		const value = c.decode ? "d" + j + "(x, i, i + l)" : c.parser ? "p" + j + "(text(x, i, i + l))" : "text(x, i, i + l)";
		body.push("l = (x[i] << 24) | (x[i + 1] << 16) | (x[i + 2] << 8) | x[i + 3]", "i += 4", "let v" + j + " = null", "l !== -1 && (v" + j + " = " + value + ", i += l)", from ? "v" + j + " = from(v" + j + ", c[" + j + "])" : "");
	});
	body.push(array ? "return [" + columns.map((c, j) => "v" + j).join(",") + "]" : "return {" + columns.map((c, j) => key(c.name) + ":v" + j).join(",") + "}");
	return new Function("c", "text", "from", (locals.length ? "const " + locals.join(", ") + "\n" : "") + "return function row(x, i) {\n" + body.filter(Boolean).join("\n") + "\n}")(columns, text, from);
}
// node_modules/postgres/src/pool.js
var begins = /\bbegin\b/i;
var noop$1 = () => {};
var starts = /\bstart\b/gi;
var transaction = /^transaction\b/i;
function Pool(options, types) {
	const { setTimeout, clearTimeout, now } = options.timers, statements = Statements(options.scheduler), connections = /* @__PURE__ */ new Set(), list = [], waiting = Queue(), events = {
		parser: types.parser,
		decoder: types.decoder,
		binary: types.binary,
		serializer: types.serializer,
		plain: types.plain,
		onready,
		onclose,
		onnotify: options.onnotify,
		onparameter,
		ontimed,
		typed: options.fetch_types === false,
		unknown: (oids) => !typesLoaded && types.unknown(oids),
		need
	}, work = {
		fast: 0,
		slow: 0,
		at: 0
	};
	const signal = {
		aborted: false,
		sockets: /* @__PURE__ */ new Set()
	}, replacing = [], eager = types.named || !!options.eager_types, paused = /* @__PURE__ */ new Set();
	let opening = 0, ending = null, used = false, endTimer = null, retries = 0, failingSince = null, nextAttempt = 0, retryTimer = null, typesLoaded = options.fetch_types === false, typesError = null, typesFailed = 0, failure = null, typesLoading = false, retryTypes = null, typeRetries = 0, typesFailing = null;
	const pool = {
		query,
		lease,
		withdraw,
		cancel,
		end,
		close,
		stats() {
			return {
				connections: connections.size,
				opening,
				idle: [...connections].filter((x) => inflight(x) === 0 && !x.lease).length,
				leased: [...connections].filter((x) => x.lease).length,
				waiting: waiting.length
			};
		}
	};
	return pool;
	function query(q, lease) {
		options.query_timeout && !q.timer && !q.settled && !q.cursorFn && !q.streaming && deadline(q);
		if (ending && !lease) return q.reject(queryError(Errors.connection("CONNECTION_ENDED", options, options.host[0], options.port[0]), q, options.debug));
		if (q.parts) return batch(q, lease);
		let built;
		try {
			built = q.build();
		} catch (error) {
			return unbuilt(q, error, lease);
		}
		const free = !lease && options.max !== 1;
		if (q.options.simple && !built.values.length) {
			const known = (free || options.scheduler) && statements.known(built.text);
			q.alone = free && alone(known);
			options.scheduler && (q.cost = known);
			return place({
				q,
				simple: built.text,
				exclusive: !!q.streaming || q.alone
			}, lease);
		}
		if (q.onlyDescribe) return describeOnly(q, built, lease);
		const statement = statements.get(built, options.prepare && q.options.prepare !== false);
		q.alone = free && alone(statement.live ? statement : statements.known(built.text));
		q.wire = {
			statement,
			built
		};
		options.scheduler && (q.cost = statement.cost);
		place({
			q,
			statement,
			typed: !typesLoaded && unknown(built.oids),
			exclusive: !!q.cursorFn || !!q.streaming || q.alone
		}, lease);
	}
	function unknown(oids) {
		for (let i = 0; i < oids.length; i++) if (oids[i] && !types.known(oids[i])) return true;
		return false;
	}
	function deadline(q) {
		q.timer = setTimeout(() => {
			q.timer = null;
			q.settled || (q.timedOut = true, cancel(q).catch(noop$1));
		}, options.query_timeout * 1e3);
	}
	function batch(q, lease) {
		const parts = q.parts;
		if (!parts.length) return q.resolve([]);
		for (let i = 0; i < parts.length; i++) try {
			parts[i].build();
		} catch (error) {
			error && typeof error === "object" && (error.index = i);
			return unbuilt(q, error, lease);
		}
		parts.forEach((x) => {
			const built = x.built;
			x.wire = {
				statement: statements.get(built, options.prepare && x.options.prepare !== false),
				built
			};
		});
		const run = (c) => (q.connection = c, c.batch(q, parts), q.onwrite && q.onwrite());
		place({
			q,
			run,
			typed: !typesLoaded && parts.some((x) => unknown(x.built.oids))
		}, lease);
	}
	function describeOnly(q, built, lease) {
		const statement = {
			name: "",
			text: built.text,
			oids: built.oids,
			columns: null
		}, run = (c) => (q.connection = c, c.describe(statement, built.oids, q).then(({ params, columns }) => q.resolve({
			string: built.text,
			types: params,
			name: "",
			columns
		}), (error) => q.reject(queryError(error, q, options.debug))), q.onwrite && q.onwrite());
		lease ? run(lease.connection) : place({
			run,
			q,
			reject: (error) => q.reject(queryError(error, q, options.debug))
		});
	}
	function unbuilt(q, error, lease) {
		error = queryError(error, q, options.debug);
		if (!lease || lease.released || lease.connection.closed) return q.reject(error);
		q.connection = lease.connection;
		lease.connection.local(q, error);
		q.onwrite && q.onwrite();
	}
	function place(job, lease) {
		used = true;
		const missing = !lease && retype();
		if (missing) return reject(job, missing);
		if (job.q && job.q.cancelled) return job.q.reject(queryError(Errors.generic("57014", "canceling statement due to user request"), job.q, options.debug));
		if (lease) return lease.connection.closed ? job.q.reject(queryError(lease.connection.closed, job.q, options.debug)) : lease.released ? job.q.reject(queryError(ended(lease), job.q, options.debug)) : run(lease.connection, job);
		if (signal.aborted) return reject(job, Errors.connection("CONNECTION_DESTROYED", options, options.host[0], options.port[0]));
		if (failingFast()) return reject(job, copy(failure.error));
		const c = waiting.length === 0 && pick(job);
		if (c) return run(c, job);
		waiting.push(wait(job));
		drain();
	}
	function wait(job) {
		if (!options.queue_timeout) return job;
		job.timer = setTimeout(() => {
			job.timer = null;
			waiting.remove((x) => x === job) && reject(job, Errors.generic("QUEUE_TIMEOUT", "Waited more than " + options.queue_timeout + " seconds for a connection"));
		}, options.queue_timeout * 1e3);
		typeof job.timer.unref === "function" && job.timer.unref();
		return job;
	}
	function started(job) {
		job.timer && (clearTimeout(job.timer), job.timer = null);
	}
	function run(c, job) {
		started(job);
		hold(c);
		if (job.run) return job.run(c);
		job.q.connection = c;
		job.simple !== void 0 ? c.simple(job.q, job.simple) : c.send(job.q);
		job.q.onwrite && job.q.onwrite();
	}
	function drain() {
		while (waiting.length) {
			const job = waiting.peek(), c = pick(job);
			if (!c && !copying(job)) break;
			waiting.shift();
			!c ? reject(job, Errors.generic("COPY_IN_PROGRESS", "You cannot execute queries during copy")) : job.lease ? grant(c, job) : run(c, job);
		}
		waiting.length && listened(channels.pool) && event("wait", null, { waiting: waiting.length });
		grow();
	}
	function plain(job) {
		return !!job.q && !job.lease && !job.exclusive && !job.run;
	}
	function copying(job) {
		if (!job.q || connections.size + opening < options.max || connections.size === 0) return false;
		for (let i = 0; i < list.length; i++) {
			const x = list[i].blocker;
			if (!(x && x.streaming && x.open)) return false;
		}
		return true;
	}
	function pick(job) {
		const statement = job.statement, any = !statement || !statement.name, pipelined = !job.lease && !job.exclusive;
		if (!typesLoaded && (eager ? job.lease || job.typed : job.typed)) return eager || need(), null;
		let best = null, load = 0, free = false, soon = false, notables = false;
		for (let i = 0; i < list.length; i++) {
			const c = list[i];
			c.loading && !c.closed && (soon = true);
			c.notables > 0 && (notables = true);
			const n = usable(c) ? inflight(c) : -1;
			if (n === 0 || n === 1 && typing(c)) {
				if (any || c.prepared.has(statement.name)) return c;
				free || (best = c, load = n, free = true);
			} else if (n > 0 && pipelined && n < options.max_pipeline && (!best || n < load)) {
				best = c;
				load = n;
			}
		}
		if (free) return best;
		if (soon || connections.size + opening < options.max && !failingSince) return null;
		best && options.scheduler && job.q && (notables || needed(job)) && (best = scheduled(job) || best);
		return best && opening && inflight(best) >= Math.ceil(waiting.length / (opening + 1)) ? null : best;
	}
	function needed(job) {
		return !job.q.cost || job.q.cost.est === void 0 || job.q.cost.est >= 5;
	}
	function scheduled(job) {
		const t = now(), e = job.q.cost ? job.q.cost.est : void 0;
		if (e === void 0 || e < 100) return soonest(t, 1e400, false);
		let heavy = 0;
		for (let i = 0; i < list.length; i++) list[i].heavies > 0 && inflight(list[i]) && heavy++;
		decay(t);
		const reserve = Math.max(1, Math.min(Math.ceil(work.fast / 2e3 * 1.5) + 1, connections.size - Math.ceil(work.slow / 2e3)));
		return heavy < connections.size - reserve ? soonest(t, 1e400, false) : soonest(t, 2 * e, true) || soonest(t, 1e400, false);
	}
	function soonest(t, most, heavy) {
		let best = null, value = 1e400, ties = 0;
		for (let i = 0; i < list.length; i++) {
			const c = list[i], v = usable(c) && inflight(c) < options.max_pipeline && (!heavy || c.heavies > 0) ? backlog(c, t) : 1e400;
			if (v <= most && v < value) best = c, value = v, ties = 1;
			else if (v <= most && v === value && v !== 1e400 && Math.random() * ++ties < 1) best = c;
		}
		return best;
	}
	function ontimed(sample, t) {
		decay(t);
		sample < 100 ? work.fast += sample : work.slow += sample;
	}
	function decay(t) {
		const d = Math.exp((work.at - t) / 2e3);
		work.fast *= d;
		work.slow *= d;
		work.at = t;
	}
	function grow() {
		if (ending && waiting.length === 0) return;
		if (failingSince !== null) {
			if (opening || !waiting.length || retryTimer || [...connections].some((x) => x.loading)) return;
			const wait = nextAttempt - now();
			return wait > 0 ? retryTimer = setTimeout(() => (retryTimer = null, grow()), wait) : connect();
		}
		let loading = 0;
		for (const c of connections) c.loading && loading++;
		const wanted = Math.max(Math.min(waiting.length - opening - loading, options.max - connections.size - opening), used && !ending ? Math.min(options.min, options.max) - connections.size - opening : 0);
		for (let i = 0; i < wanted; i++) connect();
	}
	function connect() {
		opening++;
		retryTimer && (clearTimeout(retryTimer), retryTimer = null);
		(options.open || open)(options, signal, replacing.length ? replacing.shift() : 0).then(opened, failed);
	}
	function copy(error) {
		if (!error || typeof error !== "object") return error;
		const x = Object.create(Object.getPrototypeOf(error), Object.getOwnPropertyDescriptors(error));
		Object.defineProperty(x, "stack", {
			value: error.stack,
			writable: true,
			configurable: true
		});
		[
			"query",
			"parameters",
			"args",
			"types"
		].forEach((k) => delete x[k]);
		return x;
	}
	function failingFast() {
		return !!failure && retries > 1 && opening === 0 && now() < nextAttempt && stuck();
	}
	function stuck() {
		for (const c of connections) if (!c.lease) return false;
		return true;
	}
	function opened(ready) {
		opening--;
		if (signal.aborted || ending && waiting.length === 0) {
			ready.socket.destroy();
			return finishing();
		}
		Object.entries(ready.parameters).forEach(([k, v]) => onparameter(k, v));
		const c = Connection(ready, options, events);
		c.index = ready.index || 0;
		connections.add(c);
		list.push(c);
		lifetime(c);
		listened(channels.pool) && event("open", c);
		typesLoaded || !eager || (typesLoading ? c.loading = true : loadTypes(c));
		c.loading || c.typing || eager && typesLoading || recovered();
		drain();
	}
	function recovered() {
		retries = 0;
		failingSince = null;
		failure = null;
	}
	function need(c) {
		c && paused.add(c);
		if (typesLoaded) return resume();
		if (typesLoading) return;
		typesLoading = true;
		const idle = [...connections].find((x) => !paused.has(x) && usable(x) && inflight(x) === 0);
		idle ? fetched(types.load(runner(idle))) : (options.open || open)(options, signal, 0).then((ready) => {
			const c = Connection(ready, options, {
				...events,
				onready: () => {},
				onclose: () => {},
				onparameter: () => {},
				ontimed: () => {},
				need: () => {}
			});
			fetched(types.load(runner(c)).finally(() => c.close()));
		}, (error) => fetched(Promise.reject(error)));
	}
	function fetched(loading) {
		let failure = null;
		loading.then(() => typesLoaded = true, (error) => answered(error) ? typesLoaded = true : failure = error).then(() => {
			typesLoading = false;
			events.typed = typesLoaded;
			if (typesLoaded) {
				typeRetries = 0;
				typesFailing = null;
				return resume();
			}
			typesFailing === null && (typesFailing = now());
			typeRetries++;
			if (options.connect_timeout && now() - typesFailing >= options.connect_timeout * 1e3) {
				typeRetries = 0;
				typesFailing = null;
				return [...paused].forEach((x) => {
					paused.delete(x);
					x.destroy(failure || Errors.connection("CONNECTION_CLOSED", options, x.host, x.port));
				});
			}
			const wait = 1e3 * (typeof options.backoff === "function" ? options.backoff(typeRetries) : options.backoff);
			paused.size && (retryTypes = setTimeout(() => (retryTypes = null, need()), wait));
		});
	}
	function answered(error) {
		return error instanceof PostgresError && !/^(08|57P)/.test(error.code);
	}
	function resume() {
		const xs = [...paused];
		paused.clear();
		xs.forEach((x) => x.closed || x.go());
		drain();
	}
	function runner(c) {
		return (text) => new Promise((resolve, reject) => {
			const q = new Query$1([text], [], Object.assign(() => {}, { options }), { simple: true });
			q.executed = true;
			q.watch(resolve, reject);
			bound(c, q);
			c.simple(q, text);
		});
	}
	function bound(c, q) {
		if (!options.query_timeout) return;
		const timer = setTimeout(() => q.settled || c.cancel(q).catch(noop$1), options.query_timeout * 1e3);
		q.watch(() => clearTimeout(timer), () => clearTimeout(timer));
	}
	function retype() {
		if (!typesError) return null;
		if (now() - typesFailed < 1e3) return copy(typesError);
		typesError = null;
		connections.forEach((x) => x.loading = true);
		[...connections].some((x) => !x.closed && (loadTypes(x), true));
		return null;
	}
	function loadTypes(c) {
		hold(c);
		typesLoading = true;
		c.loading = types.named;
		c.typing = null;
		types.load((text) => new Promise((resolve, reject) => {
			const q = new Query$1([text], [], Object.assign(() => {}, { options }), { simple: true });
			q.executed = true;
			q.watch(resolve, reject);
			types.named || (c.typing = q);
			bound(c, q);
			c.simple(q, text);
		})).then(() => typesLoaded = true, (error) => answered(error) ? typesLoaded = true : error && error.code === "TYPE_NOT_FOUND" && (typesError = error, typesFailed = now())).then(() => {
			typesLoading = false;
			events.typed = typesLoaded;
			c.typing = null;
			connections.forEach((x) => x.loading = !typesLoaded && !typesError);
			(typesLoaded || typesError) && recovered();
			typesError ? waiting.take().forEach((job) => reject(job, copy(typesError))) : typesLoaded || [...connections].some((x) => !x.closed && !x.typing && (loadTypes(x), true));
			drain();
		});
	}
	function failed(error) {
		opening--;
		if (signal.aborted) return finishing();
		attempted(error);
		ending ? finishing() : grow();
	}
	function attempted(error) {
		failingSince === null && (failingSince = now());
		retries++;
		nextAttempt = now() + 1e3 * (typeof options.backoff === "function" ? options.backoff(retries) : options.backoff);
		const transient = !!error && (error.code === "CONNECTION_CLOSED" || error.code === "53300"), expired = options.connect_timeout && now() - failingSince >= options.connect_timeout * 1e3;
		failure = !transient || expired ? { error } : null;
		stuck() && opening === 0 && (failure || ending) && waiting.take().forEach((job, i) => reject(job, i ? copy(error) : error));
	}
	function reject(job, error) {
		started(job);
		job.lease ? job.reject(error) : job.q ? job.q.reject(queryError(error, job.q, options.debug)) : job.reject(error);
	}
	function lifetime(c) {
		const life = typeof options.max_lifetime === "function" ? options.max_lifetime() : options.max_lifetime;
		life && (c.lifeTimer = unref(setTimeout(() => {
			c.retiring = true;
			inflight(c) === 0 && !c.lease && c.close();
		}, life * 1e3)));
		idle(c);
	}
	function event(name, c, extra) {
		channels.pool.publish({
			event: name,
			connection: c ? c.id : null,
			host: c ? c.host : null,
			port: c ? c.port : null,
			database: options.database,
			stats: pool.stats(),
			...extra
		});
	}
	function idle(c) {
		listened(channels.pool) && event("idle", c);
		if (inflight(c) || c.lease) return;
		options.unref_sockets && !c.loading && waiting.length === 0 && c.unref();
		if (!options.idle_timeout) return;
		c.idleSince = now();
		c.idleTimer || (c.idleTimer = unref(setTimeout(() => idled(c), options.idle_timeout * 1e3)));
	}
	function hold(c) {
		options.unref_sockets && c.ref();
	}
	function unref(timer) {
		options.unref_sockets && timer && typeof timer.unref === "function" && timer.unref();
		return timer;
	}
	function idled(c) {
		c.idleTimer = null;
		if (inflight(c) || c.lease || c.closed) return;
		if (connections.size <= options.min) return;
		const left = options.idle_timeout * 1e3 - (now() - c.idleSince);
		left >= 1 ? c.idleTimer = unref(setTimeout(() => idled(c), left)) : c.close();
	}
	function onready(c) {
		if (c.releasing) {
			if (inflight(c)) return;
			c.releasing = false;
			if (c.status !== "I") return c.close();
		}
		if (inflight(c) === 0 && !c.lease && (c.retiring || ending && waiting.length === 0)) return c.close();
		idle(c);
		while (waiting.length > connections.size + opening && usable(c) && inflight(c) < options.max_pipeline && plain(waiting.peek())) run(c, waiting.shift());
		waiting.length && !c.lease && inflight(c) < options.max_pipeline && drain();
		ending && waiting.length === 0 && finishing();
	}
	function onclose(c, error) {
		connections.delete(c) && list.splice(list.indexOf(c), 1);
		(c.loading || c.typing) && !signal.aborted && attempted(copy(error));
		paused.delete(c);
		ending || replacing.push((c.index + 1) % (options.path ? 1 : options.host.length));
		replacing.length > options.max && replacing.shift();
		c.retired && c.retired.forEach((r) => r());
		c.idleTimer && clearTimeout(c.idleTimer);
		c.lifeTimer && clearTimeout(c.lifeTimer);
		c.lease && c.lease.onclose && c.lease.onclose(error.cause && error.cause.severity === "FATAL" && !c.uncertain ? error.cause : error.code === "CONNECTION_DESTROYED" ? Errors.connection("CONNECTION_CLOSED", options, c.host, c.port) : error);
		options.onclose && options.onclose(c.id);
		listened(channels.pool) && event("close", c, { error });
		connections.size === 0 && opening === 0 && statements.clear();
		drain();
		ending && finishing();
	}
	function onparameter(k, v) {
		options.parameters[k] !== v && (options.parameters[k] = v, options.onparameter && options.onparameter(k, v));
	}
	async function lease(kind, handle) {
		used = true;
		await 1;
		if (handle && handle.cancelled) throw withdrawn(kind);
		if (ending) throw Errors.connection("CONNECTION_ENDED", options, options.host[0], options.port[0]);
		if (failingFast()) throw copy(failure.error);
		const missing = retype();
		if (missing) throw missing;
		return new Promise((resolve, reject) => {
			const job = wait({
				lease: true,
				kind,
				resolve,
				reject,
				queued: listened(channels.pool) ? now() : 0
			});
			handle && (handle.job = job);
			waiting.push(job);
			drain();
		});
	}
	function grant(c, job) {
		started(job);
		hold(c);
		c.idleTimer && (clearTimeout(c.idleTimer), c.idleTimer = null);
		let chain = Promise.resolve(), released = false, lost;
		const closed = new Promise((_, reject) => lost = reject);
		closed.catch(() => {});
		const x = {
			kind: job.kind,
			error: null,
			connection: c,
			closed,
			released: false,
			send(q) {
				if (c.closed) return q.reject(queryError(c.closed, q, options.debug));
				if (released) return q.reject(queryError(ended(x), q, options.debug));
				chain = chain.then(() => new Promise((resolve) => {
					q.onwrite = resolve;
					q.watch(resolve, resolve);
					query(q, x);
				}));
			},
			release() {
				if (released) return;
				x.released = released = true;
				c.lease === x && (c.lease = null);
				listened(channels.pool) && event("release", c, { kind: job.kind });
				if (c.closed) return;
				if (inflight(c)) return c.releasing = true;
				c.status === "I" ? onready(c) : c.close();
			},
			onclose(error) {
				x.error = error;
				lost(error);
			}
		};
		c.lease = x;
		listened(channels.pool) && event("lease", c, {
			kind: job.kind,
			waited: job.queued ? now() - job.queued : 0
		});
		job.resolve(x);
	}
	function ended(lease) {
		return Errors.generic("UNSAFE_TRANSACTION", "The " + lease.kind + " has ended");
	}
	function withdraw(handle) {
		handle.cancelled = true;
		const job = handle.job;
		job && waiting.remove((x) => x === job) && reject(job, withdrawn(job.kind));
		return Promise.resolve();
	}
	function withdrawn(kind) {
		return Errors.generic("57014", "canceling the " + kind + " waiting for a connection due to user request");
	}
	function cancel(q) {
		if (waiting.remove((x) => x.q === q && (started(x), true))) {
			q.reject(queryError(Errors.generic("57014", "canceling statement due to user request"), q, options.debug));
			return Promise.resolve();
		}
		if (q.connection) return q.connection.cancel(q);
		q.cancelled = true;
		return Promise.resolve();
	}
	function end({ timeout = null } = {}) {
		if (ending) return ending;
		ending = new Promise((resolve) => {
			pool.ended = resolve;
			timeout !== null && (endTimer = setTimeout(destroy, timeout * 1e3));
			retryTimer && (clearTimeout(retryTimer), retryTimer = null);
			Promise.resolve().then(finishing);
		});
		return ending;
	}
	function finishing() {
		if (!pool.ended) return;
		if (waiting.length === 0) connections.forEach((c) => inflight(c) === 0 && !c.lease && c.close());
		if (connections.size === 0 && opening === 0 && waiting.length) {
			const error = Errors.connection("CONNECTION_ENDED", options, options.host[0], options.port[0]);
			waiting.take().forEach((job) => reject(job, error));
		}
		if (connections.size === 0 && (opening === 0 || signal.aborted) && waiting.length === 0) {
			endTimer && clearTimeout(endTimer);
			retryTimer && clearTimeout(retryTimer);
			retryTypes && clearTimeout(retryTypes);
			const resolve = pool.ended;
			pool.ended = null;
			resolve();
		}
	}
	function destroy() {
		endTimer = null;
		signal.aborted = true;
		signal.sockets.forEach((x) => x.destroy());
		const error = Errors.connection("CONNECTION_DESTROYED", options, options.host[0], options.port[0]);
		waiting.take().forEach((job) => reject(job, error));
		connections.forEach((c) => c.destroy());
		connections.size === 0 && finishing();
	}
	function close() {
		used = false;
		return Promise.all([...connections].map((c) => c.lease ? new Promise((r) => (c.retiring = true, (c.retired || (c.retired = [])).push(r))) : c.close()));
	}
}
var Waiting = class {
	constructor() {
		this.xs = [];
		this.head = 0;
	}
	get length() {
		return this.xs.length - this.head;
	}
	push(x) {
		return this.xs.push(x);
	}
	peek() {
		return this.xs[this.head];
	}
	shift() {
		const xs = this.xs, x = xs[this.head];
		xs[this.head++] = void 0;
		this.head === xs.length ? (this.xs = [], this.head = 0) : this.head > 1024 && this.head * 2 > xs.length && (this.xs = xs.slice(this.head), this.head = 0);
		return x;
	}
	take() {
		const all = this.xs.slice(this.head);
		this.xs = [];
		this.head = 0;
		return all;
	}
	remove(fn) {
		for (let i = this.head; i < this.xs.length; i++) if (fn(this.xs[i])) return this.xs.splice(i, 1), true;
		return false;
	}
};
function Queue() {
	return new Waiting();
}
var limit = 2e3;
function alone(x) {
	return x.alone === void 0 ? x.alone = opens(x.text) : x.alone;
}
function opens(text) {
	if (begins.test(text)) return true;
	starts.lastIndex = 0;
	let match;
	while (match = starts.exec(text)) {
		const from = match.index + 5;
		let i = from;
		while (true) {
			while (i < text.length && /\s/.test(text[i])) i++;
			if (text[i] !== "/" || text[i + 1] !== "*") break;
			const end = text.indexOf("*/", i + 2);
			if (end === -1) return false;
			i = end + 2;
		}
		if (i > from && transaction.test(text.slice(i, i + 12))) return true;
		starts.lastIndex = Math.max(starts.lastIndex, i);
	}
	return false;
}
function Statements(scheduler) {
	const prefix = Math.random().toString(36).slice(2, 10), map = /* @__PURE__ */ new Map(), templates = /* @__PURE__ */ new WeakMap();
	let counter = 1, clock = 0;
	const texts = /* @__PURE__ */ new Map();
	return {
		get,
		clear,
		known
	};
	function known(text) {
		let x = texts.get(text);
		if (x) return x;
		texts.set(text, x = {
			text,
			est: void 0,
			alone: void 0,
			params: void 0
		});
		texts.size > limit && texts.delete(texts.keys().next().value);
		return x;
	}
	function get(built, prepare) {
		if (!prepare) return unnamed(built.text);
		const tagged = !built.dynamic && (templates.get(built.strings) || set(built.strings)), oids = built.oids;
		if (tagged && tagged.last && tagged.last.live && same(tagged.oids, oids)) return tagged.last.used = clock++, tagged.last;
		const types = oids.join(), cached = tagged && tagged.map.get(types);
		if (cached && cached.live) return cached.used = clock++, tagged.oids = oids, tagged.last = cached;
		const key = types + "\0" + built.text;
		let statement = map.get(key);
		statement ? statement.used = clock++ : statement = add(key, built.text);
		tagged && (tagged.map.set(types, statement), tagged.oids = oids, tagged.last = statement);
		return statement;
	}
	function same(a, b) {
		if (a.length !== b.length) return false;
		for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
		return true;
	}
	function unnamed(text) {
		return {
			key: null,
			live: false,
			name: "",
			text,
			ends: void 0,
			shape: void 0,
			version: 0,
			used: 0,
			cost: scheduler ? known(text) : null,
			seen: known(text)
		};
	}
	function add(key, text) {
		const statement = {
			key,
			live: true,
			name: prefix + counter++,
			text,
			ends: void 0,
			shape: void 0,
			version: 0,
			used: clock++,
			cost: { est: void 0 },
			alone: void 0,
			seen: known(text)
		};
		map.set(key, statement);
		map.size > limit && evict();
		return statement;
	}
	function evict() {
		let oldest = null;
		for (const x of map.values()) (!oldest || x.used < oldest.used) && (oldest = x);
		oldest.live = false;
		map.delete(oldest.key);
	}
	function set(strings) {
		const x = {
			map: /* @__PURE__ */ new Map(),
			oids: null,
			last: null
		};
		templates.set(strings, x);
		return x;
	}
	function clear() {
		map.forEach((x) => x.live = false);
		map.clear();
	}
}
function inflight(c) {
	return c.sent.length + c.pending.length;
}
function typing(c) {
	return !!c.typing && !c.typing.settled;
}
function exclusive(c) {
	const x = c.blocker;
	return x !== null && !!(x.flushing || x.streaming || x.alone);
}
function usable(c) {
	return !c.closed && !c.closing && !c.lease && !c.releasing && !c.retiring && !c.loading && !exclusive(c);
}
function backlog(c, t) {
	const sent = c.sent;
	if (sent.length === 0) return c.pending.length === 0 ? (c.weight = 0, c.heavies = 0, 0) : c.weight;
	const e = sent[0].cost || 0, elapsed = t - c.headSince;
	return c.weight - e + (elapsed < e ? e - elapsed : elapsed);
}
// node_modules/postgres/src/subscribe.js
var noop = () => {};
var statusInterval = 1e4;
var epoch = BigInt(Date.UTC(2e3, 0, 1)) * 1000n;
var lsnToString = (x) => (x >> 32n).toString(16).toUpperCase() + "/" + (x & 4294967295n).toString(16).toUpperCase();
function Subscribe(postgres, options) {
	const subscribers = /* @__PURE__ */ new Map(), persistent = !!options.slot, slot = options.slot || "postgresjs_" + Math.random().toString(36).slice(2), state = {}, timers = options.timers;
	let connection, current = null, ended = false, retries = 0;
	const sql = subscribe.sql = postgres({
		...options,
		query_timeout: 0,
		transform: {
			column: {},
			value: {},
			row: {}
		},
		max: 1,
		idle_timeout: null,
		max_lifetime: null,
		connection: {
			...options.connection,
			replication: "database"
		},
		onclose: () => {
			current && current.stop();
			current = null;
			state.pid = state.secret = void 0;
			ended || restart();
		},
		no_subscribe: true,
		eager_types: true
	});
	const end = sql.end, close = sql.close;
	sql.end = async () => {
		ended = true;
		current && await current.finish();
		return end();
	};
	sql.close = async () => {
		current && await current.finish();
		return close();
	};
	return subscribe;
	async function subscribe(event, fn, onsubscribe = noop, onerror) {
		event = parseEvent(event);
		connection || (connection = init());
		const subscriber = {
			fn,
			onsubscribe,
			onerror
		};
		const fns = subscribers.has(event) ? subscribers.get(event).add(subscriber) : subscribers.set(event, /* @__PURE__ */ new Set([subscriber])).get(event);
		const unsubscribe = () => {
			fns.delete(subscriber);
			fns.size === 0 && subscribers.delete(event);
		};
		return connection.then(() => {
			onsubscribe();
			return {
				unsubscribe,
				state,
				sql
			};
		}, (error) => {
			unsubscribe();
			connection = null;
			throw error;
		});
	}
	function restart() {
		const delay = Math.min(100 * 2 ** retries++, 1e4);
		connection = new Promise((r) => timers.setTimeout(r, retries === 1 ? 0 : delay)).then(() => ended || init()).then((x) => {
			retries = 0;
			ended || subscribers.forEach((event) => event.forEach(({ onsubscribe }) => onsubscribe()));
			return x;
		}, (error) => {
			report(error);
			ended || restart();
		});
		connection.catch(noop);
	}
	async function init() {
		if (!options.publications) throw new Error("Missing publication names");
		await sql.unsafe(`CREATE_REPLICATION_SLOT ${slot}${persistent ? "" : " TEMPORARY"} LOGICAL pgoutput NOEXPORT_SNAPSHOT`).catch((error) => {
			if (!persistent || error.code !== "42710") throw error;
		});
		const query = sql.unsafe(`START_REPLICATION SLOT ${slot} LOGICAL 0/0 (proto_version '1', publication_names '${options.publications}')`);
		query.watch(null, noop);
		current = Stream(await query.writable());
		state.pid = query.state && query.state.pid;
		state.secret = query.state && query.state.secret;
		return current;
	}
	function Stream(stream) {
		const relations = {};
		let acked = 0n, received = 0n, transaction = null, queue = null, failed = false, stopped = false, timer = timers.setTimeout(tick, statusInterval), soon = null;
		stream.on("data", data);
		stream.on("error", (error) => failed || report(error));
		stream.on("close", () => {
			const unexpected = !stopped;
			stop();
			unexpected && close();
		});
		return {
			stop,
			finish
		};
		function data(x) {
			if (x[0] === 119) {
				received = max(received, x.readBigUInt64BE(9));
				parse(x.subarray(25), relations, sql.options.parsers, message, options.transform);
			} else if (x[0] === 107) {
				received = max(received, x.readBigUInt64BE(1));
				idle() && (acked = max(acked, received));
				x[17] && status();
			}
		}
		function message(kind, x, info) {
			if (kind === "begin") return transaction = {
				lsn: x.lsn,
				end: null,
				time: x.time,
				xid: x.xid
			};
			if (kind === "commit") {
				const done = transaction;
				done.end = x.end;
				transaction = null;
				return run(() => commit(done));
			}
			const at = transaction || {};
			info.lsn = at.lsn && lsnToString(at.lsn);
			info.time = at.time;
			info.xid = at.xid;
			run(() => handle(x, info));
		}
		function run(fn) {
			if (failed || stopped) return;
			if (queue) {
				queue = queue.then(() => failed || stopped ? null : fn());
				return;
			}
			const result = fn();
			if (result && typeof result.then === "function") {
				queue = result;
				stream.pause();
				drain();
			}
		}
		function drain() {
			const at = queue;
			at.then(() => {
				if (queue !== at) return queue && drain();
				queue = null;
				stopped || failed || stream.resume();
			}, noop);
		}
		function commit(done) {
			acked = max(acked, done.end);
			persistent && !soon && (soon = timers.setImmediate(() => (soon = null, status())));
		}
		function handle(row, info) {
			const path = info.relation.schema + "." + info.relation.table, key = row && info.relation.keys.length ? "=" + info.relation.keys.map((x) => row[x.name]) : "", pending = [];
			call(pending, "*", row, info);
			call(pending, "*:" + path, row, info);
			key && call(pending, "*:" + path + key, row, info);
			call(pending, info.command, row, info);
			call(pending, info.command + ":" + path, row, info);
			key && call(pending, info.command + ":" + path + key, row, info);
			return pending.length ? Promise.all(pending) : null;
		}
		function call(pending, event, row, info) {
			subscribers.has(event) && subscribers.get(event).forEach((subscriber) => {
				let result;
				try {
					result = subscriber.fn(row, info, event);
				} catch (error) {
					return fail(error, subscriber);
				}
				result && typeof result.then === "function" && pending.push(result.catch((error) => fail(error, subscriber)));
			});
		}
		function fail(error, subscriber) {
			report(error, subscriber);
			if (!persistent || failed) return;
			failed = true;
			queue = null;
			stop();
			stream.destroy(/* @__PURE__ */ new Error("A subscriber failed, so the transaction is delivered again"));
			close();
		}
		function idle() {
			return !transaction && !queue;
		}
		function tick() {
			timer = null;
			if (stopped) return;
			status();
			timer = timers.setTimeout(tick, statusInterval);
		}
		function status() {
			if (stopped || stream.destroyed || !stream.writable) return;
			const x = Buffer.alloc(34);
			x[0] = 114;
			x.writeBigUInt64BE(acked, 1);
			x.writeBigUInt64BE(acked, 9);
			x.writeBigUInt64BE(acked, 17);
			x.writeBigInt64BE(BigInt(Date.now()) * 1000n - epoch, 25);
			stream.write(x);
		}
		async function finish() {
			queue && await queue.catch(noop);
			if (!failed) {
				idle() && (acked = max(acked, received));
				status();
			}
			stop();
			stream.destroyed || await new Promise((r) => (stream.once("close", r), stream.end()));
		}
		function stop() {
			if (stopped) return;
			stopped = true;
			timer && timers.clearTimeout(timer);
			soon && timers.clearImmediate(soon);
			timer = soon = null;
		}
	}
	function report(error, subscriber) {
		const listeners = (subscriber ? [subscriber.onerror] : [...subscribers.values()].flatMap((x) => [...x].map((x) => x.onerror))).filter(Boolean);
		listeners.length ? listeners.forEach((fn) => fn(error)) : console.error("postgres.js: logical replication error", error);
	}
}
function max(a, b) {
	return a > b ? a : b;
}
function Time(x) {
	return new Date(Date.UTC(2e3, 0, 1) + Number(x / 1000n));
}
function parse(x, relations, parsers, message, transform) {
	const type = x[0];
	if (type === 82) {
		let i = 1;
		const r = relations[x.readUInt32BE(i)] = {
			schema: x.toString("utf8", i += 4, i = x.indexOf(0, i)) || "pg_catalog",
			table: x.toString("utf8", i + 1, i = x.indexOf(0, i + 1)),
			columns: Array(x.readUInt16BE(i += 2)),
			keys: []
		};
		i += 2;
		let columnIndex = 0, column;
		while (i < x.length) {
			column = r.columns[columnIndex++] = {
				key: x[i++],
				name: transform.column.from ? transform.column.from(x.toString("utf8", i, i = x.indexOf(0, i))) : x.toString("utf8", i, i = x.indexOf(0, i)),
				type: x.readUInt32BE(i += 1),
				parser: parsers[x.readUInt32BE(i)],
				atttypmod: x.readUInt32BE(i += 4)
			};
			column.key && r.keys.push(column);
			i += 4;
		}
	} else if (type === 66) message("begin", {
		lsn: x.readBigUInt64BE(1),
		time: Time(x.readBigInt64BE(9)),
		xid: x.readUInt32BE(17)
	});
	else if (type === 67) message("commit", {
		lsn: x.readBigUInt64BE(2),
		end: x.readBigUInt64BE(10)
	});
	else if (type === 73) {
		const relation = relations[x.readUInt32BE(1)];
		message("change", tuples(x, relation.columns, 8, transform).row, {
			command: "insert",
			relation
		});
	} else if (type === 68) {
		let i = 1;
		const relation = relations[x.readUInt32BE(i)];
		i += 4;
		const key = x[i] === 75;
		message("change", key || x[i] === 79 ? tuples(x, relation.columns, i += 3, transform).row : null, {
			command: "delete",
			relation,
			key
		});
	} else if (type === 85) {
		let i = 1;
		const relation = relations[x.readUInt32BE(i)];
		i += 4;
		const key = x[i] === 75;
		const xs = key || x[i] === 79 ? tuples(x, relation.columns, i += 3, transform) : null;
		xs && (i = xs.i);
		const { row } = tuples(x, relation.columns, i + 3, transform);
		message("change", row, {
			command: "update",
			relation,
			key,
			old: xs && xs.row
		});
	} else if (type === 84) {
		const count = x.readUInt32BE(1), flags = x[5];
		for (let i = 0; i < count; i++) message("change", null, {
			command: "truncate",
			relation: relations[x.readUInt32BE(6 + i * 4)],
			cascade: (flags & 1) === 1,
			restartIdentity: (flags & 2) === 2
		});
	}
}
function tuples(x, columns, xi, transform) {
	let type, column, value;
	const row = {};
	for (let i = 0; i < columns.length; i++) {
		type = x[xi++];
		column = columns[i];
		value = type === 110 ? null : type === 117 ? void 0 : column.parser(x.toString("utf8", xi + 4, xi += 4 + x.readUInt32BE(xi)));
		value = transform.value.from ? transform.value.from(value, column) : value;
		column.name === "__proto__" ? own(row, column.name, value) : row[column.name] = value;
	}
	return {
		i: xi,
		row: transform.row.from ? transform.row.from(row) : row
	};
}
function parseEvent(x) {
	const [, command, path, key] = x.match(/^(\*|insert|update|delete|truncate)?:?([^.]+?\.?[^=]+)?=?(.+)?/i);
	return (command ? command.toLowerCase() : "*") + (path ? ":" + (path.indexOf(".") === -1 ? "public." + path : path) : "") + (key ? "=" + key : "");
}
// node_modules/postgres/src/large.js
function largeObject(sql, oid, mode = 393216) {
	return new Promise(async (resolve, reject) => {
		await sql.begin(async (sql) => {
			let finish;
			!oid && ([{oid}] = await sql`select lo_creat(-1) as oid`);
			const [{ fd }] = await sql`select lo_open(${oid}, ${mode}) as fd`;
			const lo = {
				writable,
				readable,
				close: () => sql`select lo_close(${fd})`.then(finish),
				tell: () => sql`select lo_tell64(${fd})`,
				read: (x) => sql`select loread(${fd}, ${x}) as data`,
				write: (x) => sql`select lowrite(${fd}, ${x})`,
				truncate: (x) => sql`select lo_truncate64(${fd}, ${x})`,
				seek: (x, whence = 0) => sql`select lo_lseek64(${fd}, ${x}, ${whence})`,
				size: () => sql`
          select
            lo_lseek64(${fd}, location, 0) as position,
            seek.size
          from (
            select
              lo_lseek64($1, 0, 2) as size,
              tell.location
            from (select lo_tell64($1) as location) tell
          ) seek
        `
			};
			resolve(lo);
			return new Promise(async (r) => finish = r);
			async function readable({ highWaterMark = 16384, start = 0, end = 1e400 } = {}) {
				let max = end - start;
				start && await lo.seek(start);
				return new Stream.Readable({
					highWaterMark,
					async read(size) {
						const l = Math.min(size, max);
						max -= l;
						const [{ data }] = await lo.read(l);
						data.length && this.push(data);
						if (data.length < l || max === 0) this.push(null);
					}
				});
			}
			async function writable({ highWaterMark = 16384, start = 0 } = {}) {
				start && await lo.seek(start);
				return new Stream.Writable({
					highWaterMark,
					write(chunk, encoding, callback) {
						lo.write(chunk).then(() => callback(), callback);
					}
				});
			}
		}).catch(reject);
	});
}
// node_modules/postgres/src/index.js
Object.assign(Postgres, {
	PostgresError,
	toPascal,
	pascal,
	toCamel,
	camel,
	toKebab,
	kebab,
	fromPascal,
	fromCamel,
	fromKebab,
	BigInt: {
		to: 20,
		from: [20],
		parse: (x) => BigInt(x),
		serialize: (x) => x.toString()
	}
});
var src_default = Postgres;
function Postgres(a, b) {
	const options = parseOptions(a, b), types = options.shared_types || Types(options), pool = Pool(options, types), subscribe = options.no_subscribe || Subscribe(Postgres, {
		...options,
		shared_types: types
	}), listener = Listen(options);
	if (types.named && options.fetch_types === false) throw Errors.generic("TYPE_NOT_FOUND", "Custom types given by name need fetch_types to look them up");
	options.resolve = types.resolve;
	options.parsers = view(types.parsers, types.parser);
	options.serializers = view(types.serializers, types.serializer);
	const sql = Sql(handler);
	Object.defineProperties(sql, {
		parameters: {
			get: () => options.parameters,
			enumerable: true
		},
		stats: {
			get: () => pool.stats(),
			enumerable: true
		}
	});
	Object.assign(sql, {
		largeObject: largeObject.bind(null, sql),
		subscribe,
		CLOSE,
		END: CLOSE,
		PostgresError,
		options,
		reserve,
		listen: listener.listen,
		begin,
		close,
		end
	});
	Symbol.asyncDispose && (sql[Symbol.asyncDispose] = () => end());
	return sql;
	function handler(q) {
		pool.query(q);
	}
	function Sql(handler) {
		handler.debug = options.debug;
		handler.options = options;
		handler.cancel = handler.cancel || pool.cancel;
		const typed = (value, type) => new Parameter(value, type);
		Object.entries(options.types).forEach(([name, type]) => typed[name] = (x) => new Parameter(x, type.to));
		Object.assign(sql, {
			types: typed,
			typed,
			unsafe,
			identifier: (...parts) => {
				if (!parts.length) throw Errors.generic("NO_PARTS", "sql.identifier needs at least one part");
				return new Identifier(parts.map(identifier).join("."));
			},
			batch,
			notify,
			array,
			json,
			file
		});
		return sql;
		function sql(strings, ...args) {
			return strings && Array.isArray(strings.raw) ? new Query$1(strings, args, handler) : typeof strings === "string" && !args.length ? new Identifier(escapeIdentifier(options.transform.column.to ? options.transform.column.to(strings) : strings)) : new Builder(strings, args);
		}
		function unsafe(string, args = [], options = {}) {
			arguments.length === 2 && !Array.isArray(args) && (options = args, args = []);
			return new Query$1([string], args, handler, {
				prepare: false,
				...options,
				simple: "simple" in options ? options.simple : args.length === 0
			});
		}
		function batch(queries) {
			if (!Array.isArray(queries)) throw Errors.generic("BATCH_NOT_ARRAY", "sql.batch takes an array of queries");
			queries.forEach((x, i) => {
				if (!(x instanceof Query$1)) throw Errors.generic("BATCH_NOT_QUERY", "Item " + i + " of the batch is not a query");
				if (x.executed) throw Errors.generic("BATCH_EXECUTED", "Item " + i + " of the batch has already run");
				if (x.cursorFn || x.cursorRows || x.streaming || x.forEachFn || x.onlyDescribe) throw Errors.generic("BATCH_UNSUPPORTED", "Item " + i + " of the batch is a cursor, stream, forEach or describe");
			});
			const q = new Query$1([], [], handler, {});
			q.parts = queries;
			queries.forEach((x) => (x.executed = true, x.cancel = () => q.cancel()));
			return q;
		}
		async function notify(channel, payload) {
			return await sql`select pg_notify(${channel}, ${"" + payload})`;
		}
		function file(path, args = [], options = {}) {
			arguments.length === 2 && !Array.isArray(args) && (options = args, args = []);
			const fileHandler = (query) => fs.readFile(path, "utf8", (err, string) => {
				if (err) return query.reject(err);
				query.strings = [string];
				handler(query);
			});
			Object.assign(fileHandler, handler);
			return new Query$1([], args, fileHandler, {
				...options,
				simple: "simple" in options ? options.simple : args.length === 0
			});
		}
	}
	function json(x) {
		return new Parameter(x, 3802);
	}
	function array() {
		throw Errors.generic("ARRAY_REMOVED", "sql.array() is removed in v4, pass the array as it is");
	}
	function reserve() {
		const handle = {};
		return cancellable(pool.lease("reserve", handle).then((lease) => {
			const reserved = Sql(Object.assign((q) => lease.send(q), { cancel: pool.cancel }));
			reserved.release = () => lease.release();
			Symbol.dispose && (reserved[Symbol.dispose] = reserved.release);
			Symbol.asyncDispose && (reserved[Symbol.asyncDispose] = async () => reserved.release());
			return reserved;
		}, chained), handle);
	}
	function cancellable(promise, handle) {
		promise.cancel = () => pool.withdraw(handle);
		promise.signal = (signal) => {
			if (!signal) return promise;
			if (signal.aborted) return promise.cancel(), promise;
			const abort = () => promise.cancel(), remove = () => signal.removeEventListener("abort", abort);
			signal.addEventListener("abort", abort, { once: true });
			promise.then(remove, remove);
			return promise;
		};
		return promise;
	}
	function begin(mode, fn) {
		!fn && (fn = mode, mode = "");
		const handle = {};
		if (!active(channels.transaction)) return cancellable(transaction(mode, fn, null, handle), handle);
		const context = {
			mode,
			database: options.database,
			user: userName(options),
			connection: null,
			host: null,
			port: null,
			outcome: null
		};
		let promise;
		start(channels.transaction, context, () => promise = transaction(mode, fn, context, handle));
		return cancellable(promise.then((result) => (finish(channels.transaction, context, null, result), result), (error) => {
			finish(channels.transaction, context, error);
			throw error;
		}), handle);
	}
	async function transaction(mode, fn, context, handle) {
		const lease = await pool.lease("transaction", handle).catch(chained);
		let savepoints = 0, prepare = null;
		context && Object.assign(context, {
			connection: lease.connection.id,
			host: lease.connection.host,
			port: lease.connection.port
		});
		try {
			await control(lease, "begin " + mode.replace(/[^a-z ]/gi, ""));
			return await new Promise((resolve, reject) => {
				scope(fn).then(resolve, reject);
				lease.closed.then(null, reject);
			});
		} finally {
			lease.release();
		}
		async function scope(fn, name, inside, above = () => false, outer = () => false) {
			let uncaught, result, rolled = null, after = null, ending = false;
			if (above()) throw rolledBack();
			const stopped = () => !!rolled || above(), over = () => ending || outer(), scoped = Sql(Object.assign((q) => {
				if (stopped()) return q.reject(after || (after = rolledBack()));
				if (over()) return q.reject(Errors.generic("UNSAFE_TRANSACTION", "The transaction has ended"));
				q.watch(null, (e) => uncaught || (uncaught = e));
				lease.send(q);
			}, { cancel: pool.cancel }));
			scoped.savepoint = savepoint;
			scoped.begin = nested;
			scoped.rollback = () => rolled || (rolled = control(lease, name ? "rollback to " + identifier(name) : "rollback").then(() => {}));
			scoped.prepare = (x) => {
				if (inside) throw Errors.generic("NESTED_TRANSACTION_MODE", "A nested transaction can not be prepared, only the outermost one");
				prepare = x.replace(/[^a-z0-9$\-_. ]/gi, "");
			};
			name && await control(lease, "savepoint " + identifier(name));
			try {
				result = await new Promise((resolve, reject) => {
					const x = fn(scoped);
					Promise.resolve(Array.isArray(x) ? Promise.all(x) : x).then(resolve, reject);
				});
				if (uncaught && !stopped()) throw uncaught;
				if (lease.connection.closed) throw lease.error || lease.connection.closed;
			} catch (error) {
				ending = true;
				context && !name && (context.outcome = "rollback");
				stopped() ? rolled && await rolled.catch(() => {}) : lease.connection.closed || await control(lease, name ? "rollback to " + identifier(name) : "rollback");
				throw error instanceof PostgresError && error.code === "25P02" && uncaught || error;
			}
			if (stopped()) {
				rolled && await rolled;
				context && !name && (context.outcome = "rollback");
				if (after) throw after;
				return result;
			}
			if (!name) {
				ending = true;
				const done = await control(lease, prepare ? "prepare transaction '" + prepare.replace(/'/g, "''") + "'" : "commit");
				context && (context.outcome = prepare ? "prepare" : done.command === "COMMIT" ? "commit" : "rollback");
				if (!prepare && done.command !== "COMMIT") throw Errors.generic("TRANSACTION_ROLLED_BACK", "The server rolled back the transaction instead of committing it");
			}
			return result;
			function savepoint(name, fn) {
				if (name && Array.isArray(name.raw)) return savepoint((sql) => sql.apply(sql, arguments));
				arguments.length === 1 && (fn = name, name = null);
				return scope(fn, "s" + savepoints++ + (name ? "_" + name : ""), false, stopped, over);
			}
			async function nested(inner, fn) {
				!fn && (fn = inner, inner = "");
				if (normal(inner) && normal(inner) !== normal(mode)) throw Errors.generic("NESTED_TRANSACTION_MODE", "A nested transaction runs in a savepoint, which can not change the transaction mode");
				return scope(fn, "s" + savepoints++, true, stopped, over);
			}
		}
	}
	function rolledBack() {
		return Errors.generic("TRANSACTION_ROLLED_BACK", "The query was not sent, the transaction was rolled back with sql.rollback()");
	}
	function normal(x) {
		return (x || "").toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
	}
	function identifier(x) {
		return "\"" + x.replace(/"/g, "\"\"") + "\"";
	}
	function control(lease, text) {
		return new Query$1([text], [], Object.assign((q) => lease.send(q), {
			options,
			cancel: pool.cancel
		}), { simple: true }).execute();
	}
	async function end(options) {
		await Promise.all([listener.end(), subscribe.sql ? subscribe.sql.end({ timeout: 0 }) : null]);
		return pool.end(options);
	}
	function close() {
		return pool.close();
	}
}
function Listen(options) {
	const channels = /* @__PURE__ */ new Map();
	let sql = null, closing = null, alive = null, open = false;
	return {
		listen,
		end: () => {
			release();
			channels.forEach((channel) => channel.timer && options.timers.clearTimeout(channel.timer));
			return closing || (sql ? closing = sql.end({ timeout: 0 }) : Promise.resolve());
		}
	};
	function connection() {
		return sql || (sql = Postgres({
			...options,
			query_timeout: 0,
			max: 1,
			idle_timeout: null,
			max_lifetime: null,
			unref_sockets: true,
			fetch_types: false,
			no_subscribe: true,
			onclose() {
				open = false;
				if (closing) return;
				channels.forEach((channel, name) => relisten(channel, name));
			},
			onnotify(channel, payload) {
				channels.has(channel) && [...channels.get(channel).listeners].forEach((l) => l.fn(payload));
			}
		}));
	}
	function relisten(channel, name, retries = 0) {
		channel.timer = null;
		channel.result = start(name);
		channel.result.then((result) => {
			open = true;
			if (!channels.has(name)) return sql`unlisten ${sql.identifier(name)}`.catch(() => {});
			Object.assign(channel.state, result.state);
			channel.listeners.forEach((l) => l.onlisten && l.onlisten());
		}, () => {
			if (closing || channels.get(name) !== channel) return;
			retries++;
			const seconds = typeof options.backoff === "function" ? options.backoff(retries) : options.backoff;
			channel.timer = options.timers.setTimeout(() => !closing && channels.get(name) === channel && relisten(channel, name, retries), seconds * 1e3);
		});
	}
	function hold() {
		alive || (alive = setInterval(() => {}, 1 << 30));
	}
	function release() {
		alive && (clearInterval(alive), alive = null);
	}
	function start(name) {
		const x = connection();
		return x`listen ${x.identifier(name)}`;
	}
	async function listen(name, fn, onlisten) {
		const listener = {
			fn,
			onlisten
		};
		if (!channels.has(name)) channels.set(name, {
			listeners: /* @__PURE__ */ new Set(),
			result: start(name),
			state: {}
		});
		const channel = channels.get(name);
		channel.listeners.add(listener);
		hold();
		let result;
		try {
			result = await channel.result;
		} catch (error) {
			channel.listeners.delete(listener);
			channel.listeners.size || channels.delete(name);
			channels.size || release();
			throw error;
		}
		open = true;
		Object.assign(channel.state, result.state);
		listener.onlisten && listener.onlisten();
		return {
			state: channel.state,
			unlisten
		};
		async function unlisten() {
			if (!channel.listeners.delete(listener) || channel.listeners.size) return;
			if (channels.get(name) === channel) {
				channels.delete(name);
				channel.timer && options.timers.clearTimeout(channel.timer);
			}
			channels.size || release();
			const x = sql;
			if (closing || !x || !open) return;
			await x`unlisten ${x.identifier(name)}`.catch(() => {});
		}
	}
}
function parseOptions(a, b) {
	if (a && a.shared) return a;
	const env = process.env, o = (!a || typeof a === "string" ? b : a) || {}, url = parseUrl(a), query = [...url.url.searchParams].reduce((a, [b, c]) => (a[b] = c, a), {}), targets = hosts(o, query, url, env), port = o.port || query.port || env.PGPORT || 5432, user = o.user || o.username || url.url.username || env.PGUSERNAME || env.PGUSER || osUsername();
	o.no_prepare && (o.prepare = false);
	query.sslmode && (query.ssl = query.sslmode, delete query.sslmode);
	"timeout" in o && (console.log("The timeout option is deprecated, use idle_timeout instead"), o.idle_timeout = o.timeout);
	const files = certificates(query);
	const ints = [
		"idle_timeout",
		"connect_timeout",
		"max_lifetime",
		"max_pipeline",
		"backoff",
		"keep_alive",
		"max",
		"min",
		"queue_timeout",
		"query_timeout",
		"cancel_timeout"
	];
	const defaults = {
		max: globalThis.Cloudflare ? 3 : 10,
		min: 0,
		ssl: false,
		sslnegotiation: null,
		channel_binding: "prefer",
		require_auth: null,
		idle_timeout: null,
		connect_timeout: 30,
		queue_timeout: 0,
		query_timeout: 0,
		cancel_timeout: 5,
		max_lifetime,
		max_pipeline: 100,
		scheduler: true,
		backoff,
		keep_alive: 60,
		prepare: true,
		debug: false,
		fetch_types: true,
		infer: false,
		publications: "alltables",
		slot: null,
		target_session_attrs: null
	};
	const options = {
		host: targets.map((x) => x[0]),
		port: ports(port, targets, o.port || query.port),
		path: o.path || targets[0][0].indexOf("/") > -1 && targets[0][0] + "/.s.PGSQL." + (targets[0][1] || String(port).split(",")[0]),
		database: o.database || o.db || (url.url.pathname || "").slice(1) || env.PGDATABASE || (typeof user === "function" ? null : user),
		user,
		pass: o.pass || o.password || url.url.password || env.PGPASSWORD || "",
		...Object.entries(defaults).reduce((acc, [k, d]) => {
			const fromEnv = k === "ssl" && env.PGSSLMODE || env["PG" + k.toUpperCase()];
			const raw = k in query ? query[k] : fromEnv;
			const value = k in o && o[k] !== void 0 ? o[k] : k in query || fromEnv ? raw === "disable" || raw === "false" ? false : raw : d;
			acc[k] = typeof value === "string" && ints.includes(k) ? +value : value;
			return acc;
		}, {}),
		connection: {
			application_name: env.PGAPPNAME || "postgres.js",
			...o.connection,
			...Object.entries(query).reduce((acc, [k, v]) => (k in defaults || k === "host" || k === "port" || (acc[k] = v), acc), {})
		},
		types: o.types || {},
		target_session_attrs: tsa(o, url.url, env),
		channel_binding: binding(o, url.url, env),
		require_auth: requireAuth(o, url.url, env),
		onnotice: o.onnotice,
		onnotify: o.onnotify,
		onclose: o.onclose,
		onparameter: o.onparameter,
		socket: o.socket,
		onread: o.onread !== false,
		open: o.open,
		no_subscribe: o.no_subscribe,
		unref_sockets: !!o.unref_sockets,
		passfile: passfile(env),
		shared_types: o.shared_types,
		eager_types: !!o.eager_types,
		transform: parseTransform(o.transform || { undefined: void 0 }),
		parameters: {},
		shared: { retries: 0 },
		timers: o.timers || {
			setTimeout,
			clearTimeout,
			setImmediate,
			clearImmediate,
			now: () => performance.now()
		}
	};
	options.ssl = withCertificates(options.ssl, files);
	options.infer = options.infer === true || options.infer === "true";
	options.max === 1 && (options.scheduler = false);
	return options;
}
function certificates(query) {
	const { sslrootcert, sslcert, sslkey } = query, files = {};
	delete query.sslrootcert;
	delete query.sslcert;
	delete query.sslkey;
	sslrootcert === "system" && (query.ssl = "verify-full");
	sslrootcert && sslrootcert !== "system" && (files.ca = fs.readFileSync(sslrootcert));
	sslcert && (files.cert = fs.readFileSync(sslcert));
	sslkey && (files.key = fs.readFileSync(sslkey));
	Object.keys(files).length && !query.ssl && (query.ssl = process.env.PGSSLMODE || process.env.PGSSL || "require");
	return files;
}
function withCertificates(ssl, files) {
	if (!ssl || ssl === "disable" || !Object.keys(files).length) return ssl;
	return typeof ssl === "object" ? {
		...files,
		...ssl
	} : ssl === true || ssl === "true" || ssl === "verify-full" ? files : files.ca ? {
		...files,
		checkServerIdentity: () => void 0
	} : {
		...files,
		rejectUnauthorized: false
	};
}
function tsa(o, url, env) {
	const x = o.target_session_attrs || url.searchParams.get("target_session_attrs") || env.PGTARGETSESSIONATTRS;
	if (!x || [
		"read-write",
		"read-only",
		"primary",
		"standby",
		"prefer-standby"
	].includes(x)) return x;
	throw new Error("target_session_attrs " + x + " is not supported");
}
function binding(o, url, env) {
	const x = o.channel_binding || url.searchParams.get("channel_binding") || env.PGCHANNELBINDING || "prefer";
	if ([
		"disable",
		"prefer",
		"require"
	].includes(x)) return x;
	throw new Error("channel_binding " + x + " is not supported");
}
var authMethods = [
	"password",
	"md5",
	"gss",
	"sspi",
	"scram-sha-256",
	"none"
];
function requireAuth(o, url, env) {
	const x = o.require_auth || url.searchParams.get("require_auth") || env.PGREQUIREAUTH || null;
	if (!x) return null;
	const methods = x.split(",").map((x) => x.trim()), negated = methods[0][0] === "!";
	if (methods.every((m) => m[0] === "!" === negated && authMethods.includes(negated ? m.slice(1) : m))) return x;
	throw new Error("require_auth " + x + " is not supported");
}
function backoff(retries) {
	return (.5 + Math.random() / 2) * Math.min(3 ** retries / 100, 20);
}
function max_lifetime() {
	return 60 * (30 + Math.random() * 30);
}
function parseTransform(x) {
	const value = typeof x.value === "function" ? x.value : x.value && x.value.from;
	return {
		undefined: x.undefined,
		json: x.json === true || (x.json === false ? false : void 0),
		column: {
			from: typeof x.column === "function" ? x.column : x.column && x.column.from,
			to: x.column && x.column.to
		},
		value: {
			from: x.json === false && value && value.keys ? void 0 : value,
			to: x.value && x.value.to
		},
		row: {
			from: typeof x.row === "function" ? x.row : x.row && x.row.from,
			to: x.row && x.row.to
		}
	};
}
function parseUrl(url) {
	if (!url || typeof url !== "string") return {
		url: { searchParams: /* @__PURE__ */ new Map() },
		targets: []
	};
	const rest = url.slice(url.indexOf("://") + 3), end = rest.search(/[/?]/), authority = end === -1 ? rest : rest.slice(0, end), at = authority.lastIndexOf("@"), userinfo = at === -1 ? "" : authority.slice(0, at), colon = userinfo.indexOf(":"), tail = new URL("postgres://x" + (end === -1 ? "" : rest.slice(end)));
	return {
		url: {
			username: decode(colon === -1 ? userinfo : userinfo.slice(0, colon)),
			password: colon === -1 ? "" : decode(userinfo.slice(colon + 1)),
			pathname: decode(tail.pathname),
			searchParams: tail.searchParams
		},
		targets: authority.slice(at + 1) ? split(authority.slice(at + 1), decode) : []
	};
}
function decode(x) {
	try {
		return decodeURIComponent(x);
	} catch (_) {
		return x;
	}
}
function ports(port, targets, given) {
	if (Array.isArray(port)) return port;
	const list = String(port).split(",").map((x) => +x);
	if (list.length > 1 && list.length !== targets.length) throw new Error("could not match " + list.length + " port numbers to " + targets.length + " hosts");
	return targets.map((x, i) => {
		const p = list.length > 1 ? list[i] : list[0];
		return given ? p : x[1] || p;
	});
}
function hosts(o, query, url, env) {
	const given = o.hostname || o.host || query.host;
	if (given) return Array.isArray(given) ? given.map((x) => [x, null]) : split(given);
	if (url.targets.some(([x]) => x)) return url.targets;
	return split(env.PGHOST || "localhost").map(([x, p], i) => [x, p || url.targets[i] && url.targets[i][1] || null]);
}
function split(x, decoded = (x) => x) {
	return x.split(",").filter(Boolean).map((x) => {
		const m = x.match(/^\[([^\]]*)\](?::(\d*))?$/) || x.match(/^([^:]*)(?::(\d*))?$/) || [x, x];
		return [decoded(m[1]), m[2] ? +m[2] : null];
	});
}
function passfile(env) {
	try {
		return env.PGPASSFILE || (process.platform === "win32" ? (env.APPDATA || "") + "\\postgresql\\pgpass.conf" : os.homedir() + "/.pgpass");
	} catch (_) {
		return null;
	}
}
function osUsername() {
	try {
		return os.userInfo().username;
	} catch (_) {
		return process.env.USERNAME || process.env.USER || process.env.LOGNAME;
	}
}
function view(known, get) {
	return new Proxy(known, { get: (x, oid) => typeof oid === "symbol" ? x[oid] : get(+oid) });
}
// node_modules/drizzle-orm/selection-proxy.js
var SelectionProxyHandler = class SelectionProxyHandler {
	static [entityKind] = "SelectionProxyHandler";
	config;
	constructor(config) {
		this.config = { ...config };
	}
	get(subquery, prop) {
		if (prop === "_") return {
			...subquery["_"],
			selectedFields: new Proxy(subquery._.selectedFields, this)
		};
		if (prop === ViewBaseConfig) return {
			...subquery[ViewBaseConfig],
			selectedFields: new Proxy(subquery[ViewBaseConfig].selectedFields, this)
		};
		if (typeof prop === "symbol") return subquery[prop];
		const value = (is(subquery, Subquery) ? subquery._.selectedFields : is(subquery, View) ? subquery[ViewBaseConfig].selectedFields : subquery)[prop];
		if (is(value, SQL.Aliased)) {
			if (this.config.sqlAliasedBehavior === "sql" && !value.isSelectionField) return value.sql;
			const newValue = value.clone();
			newValue.isSelectionField = true;
			return newValue;
		}
		if (is(value, SQL)) {
			if (this.config.sqlBehavior === "sql") return value;
			throw new Error(`You tried to reference "${prop}" field from a subquery, which is a raw SQL field, but it doesn't have an alias declared. Please add an alias to the field using ".as('alias')" method.`);
		}
		if (is(value, Column)) {
			if (this.config.alias) return new Proxy(value, new ColumnAliasProxyHandler(new Proxy(value.table, new TableAliasProxyHandler(this.config.alias, this.config.replaceOriginalName ?? false))));
			return value;
		}
		if (typeof value !== "object" || value === null) return value;
		return new Proxy(value, new SelectionProxyHandler(this.config));
	}
};
// node_modules/drizzle-orm/pg-core/checks.js
var CheckBuilder = class {
	constructor(name, value) {
		this.name = name;
		this.value = value;
	}
	static [entityKind] = "PgCheckBuilder";
	brand;
	/** @internal */
	build(table) {
		return new Check(table, this);
	}
};
var Check = class {
	constructor(table, builder) {
		this.table = table;
		this.name = builder.name;
		this.value = builder.value;
	}
	static [entityKind] = "PgCheck";
	name;
	value;
};
function check(name, value) {
	return new CheckBuilder(name, value);
}
// node_modules/drizzle-orm/pg-core/indexes.js
var IndexBuilderOn = class {
	constructor(unique, name) {
		this.unique = unique;
		this.name = name;
	}
	static [entityKind] = "PgIndexBuilderOn";
	on(...columns) {
		return new IndexBuilder(columns.map((it) => {
			if (is(it, SQL)) return it;
			it = it;
			const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
			it.indexConfig = JSON.parse(JSON.stringify(it.defaultConfig));
			return clonedIndexedColumn;
		}), this.unique, false, this.name);
	}
	onOnly(...columns) {
		return new IndexBuilder(columns.map((it) => {
			if (is(it, SQL)) return it;
			it = it;
			const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
			it.indexConfig = it.defaultConfig;
			return clonedIndexedColumn;
		}), this.unique, true, this.name);
	}
	/**
	* Specify what index method to use. Choices are `btree`, `hash`, `gist`, `spgist`, `gin`, `brin`, or user-installed access methods like `bloom`. The default method is `btree.
	*
	* If you have the `pg_vector` extension installed in your database, you can use the `hnsw` and `ivfflat` options, which are predefined types.
	*
	* **You can always specify any string you want in the method, in case Drizzle doesn't have it natively in its types**
	*
	* @param method The name of the index method to be used
	* @param columns
	* @returns
	*/
	using(method, ...columns) {
		return new IndexBuilder(columns.map((it) => {
			if (is(it, SQL)) return it;
			it = it;
			const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
			it.indexConfig = JSON.parse(JSON.stringify(it.defaultConfig));
			return clonedIndexedColumn;
		}), this.unique, true, this.name, method);
	}
};
var IndexBuilder = class {
	static [entityKind] = "PgIndexBuilder";
	/** @internal */
	config;
	constructor(columns, unique, only, name, method = "btree") {
		this.config = {
			name,
			columns,
			unique,
			only,
			method
		};
	}
	concurrently() {
		this.config.concurrently = true;
		return this;
	}
	with(obj) {
		this.config.with = obj;
		return this;
	}
	where(condition) {
		this.config.where = condition;
		return this;
	}
	/** @internal */
	build(table) {
		return new Index(this.config, table);
	}
};
var Index = class {
	static [entityKind] = "PgIndex";
	config;
	constructor(config, table) {
		this.config = {
			...config,
			table
		};
	}
};
function index(name) {
	return new IndexBuilderOn(false, name);
}
function uniqueIndex(name) {
	return new IndexBuilderOn(true, name);
}
// node_modules/drizzle-orm/casing.js
function toSnakeCase(input) {
	return (input.replace(/['\u2019]/g, "").match(/[\da-z]+|[A-Z]+(?![a-z])|[A-Z][\da-z]+/g) ?? []).map((word) => word.toLowerCase()).join("_");
}
function toCamelCase(input) {
	return (input.replace(/['\u2019]/g, "").match(/[\da-z]+|[A-Z]+(?![a-z])|[A-Z][\da-z]+/g) ?? []).reduce((acc, word, i) => {
		return acc + (i === 0 ? word.toLowerCase() : `${word[0].toUpperCase()}${word.slice(1)}`);
	}, "");
}
function noopCase(input) {
	return input;
}
var CasingCache = class {
	static [entityKind] = "CasingCache";
	/** @internal */
	cache = {};
	cachedTables = {};
	convert;
	constructor(casing) {
		this.convert = casing === "snake_case" ? toSnakeCase : casing === "camelCase" ? toCamelCase : noopCase;
	}
	getColumnCasing(column) {
		if (!column.keyAsName) return column.name;
		const key = `${column.table[Table.Symbol.Schema] ?? "public"}.${column.table[Table.Symbol.OriginalName]}.${column.name}`;
		if (!this.cache[key]) this.cacheTable(column.table);
		return this.cache[key];
	}
	cacheTable(table) {
		const tableKey = `${table[Table.Symbol.Schema] ?? "public"}.${table[Table.Symbol.OriginalName]}`;
		if (!this.cachedTables[tableKey]) {
			for (const column of Object.values(table[Table.Symbol.Columns])) {
				const columnKey = `${tableKey}.${column.name}`;
				this.cache[columnKey] = this.convert(column.name);
			}
			this.cachedTables[tableKey] = true;
		}
	}
	clearCache() {
		this.cache = {};
		this.cachedTables = {};
	}
};
// node_modules/drizzle-orm/pg-core/view-base.js
var PgViewBase = class extends View {
	static [entityKind] = "PgViewBase";
};
// node_modules/drizzle-orm/pg-core/dialect.js
var PgDialect = class {
	static [entityKind] = "PgDialect";
	/** @internal */
	casing;
	constructor(config) {
		this.casing = new CasingCache(config?.casing);
	}
	async migrate(migrations, session, config) {
		const migrationsTable = typeof config === "string" ? "__drizzle_migrations" : config.migrationsTable ?? "__drizzle_migrations";
		const migrationsSchema = typeof config === "string" ? "drizzle" : config.migrationsSchema ?? "drizzle";
		const migrationTableCreate = sql`
			CREATE TABLE IF NOT EXISTS ${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)} (
				id SERIAL PRIMARY KEY,
				hash text NOT NULL,
				created_at bigint
			)
		`;
		await session.execute(sql`CREATE SCHEMA IF NOT EXISTS ${sql.identifier(migrationsSchema)}`);
		await session.execute(migrationTableCreate);
		const lastDbMigration = (await session.all(sql`select id, hash, created_at from ${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)} order by created_at desc limit 1`))[0];
		await session.transaction(async (tx) => {
			for await (const migration of migrations) if (!lastDbMigration || Number(lastDbMigration.created_at) < migration.folderMillis) {
				for (const stmt of migration.sql) await tx.execute(sql.raw(stmt));
				await tx.execute(sql`insert into ${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)} ("hash", "created_at") values(${migration.hash}, ${migration.folderMillis})`);
			}
		});
	}
	escapeName(name) {
		return `"${name.replace(/"/g, "\"\"")}"`;
	}
	escapeParam(num) {
		return `$${num + 1}`;
	}
	escapeString(str) {
		return `'${str.replace(/'/g, "''")}'`;
	}
	buildWithCTE(queries) {
		if (!queries?.length) return void 0;
		const withSqlChunks = [sql`with `];
		for (const [i, w] of queries.entries()) {
			withSqlChunks.push(sql`${sql.identifier(w._.alias)} as (${w._.sql})`);
			if (i < queries.length - 1) withSqlChunks.push(sql`, `);
		}
		withSqlChunks.push(sql` `);
		return sql.join(withSqlChunks);
	}
	buildDeleteQuery({ table, where, returning, withList }) {
		const withSql = this.buildWithCTE(withList);
		const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
		const whereSql = where ? sql` where ${where}` : void 0;
		return sql`${withSql}delete from ${table}${whereSql}${returningSql}`;
	}
	buildUpdateSet(table, set) {
		const tableColumns = table[Table.Symbol.Columns];
		const columnNames = Object.keys(tableColumns).filter((colName) => set[colName] !== void 0 || tableColumns[colName]?.onUpdateFn !== void 0);
		const setSize = columnNames.length;
		return sql.join(columnNames.flatMap((colName, i) => {
			const col = tableColumns[colName];
			const onUpdateFnResult = col.onUpdateFn?.();
			const value = set[colName] ?? (is(onUpdateFnResult, SQL) ? onUpdateFnResult : sql.param(onUpdateFnResult, col));
			const res = sql`${sql.identifier(this.casing.getColumnCasing(col))} = ${value}`;
			if (i < setSize - 1) return [res, sql.raw(", ")];
			return [res];
		}));
	}
	buildUpdateQuery({ table, set, where, returning, withList, from, joins }) {
		const withSql = this.buildWithCTE(withList);
		const tableName = table[PgTable.Symbol.Name];
		const tableSchema = table[PgTable.Symbol.Schema];
		const origTableName = table[PgTable.Symbol.OriginalName];
		const alias = tableName === origTableName ? void 0 : tableName;
		const tableSql = sql`${tableSchema ? sql`${sql.identifier(tableSchema)}.` : void 0}${sql.identifier(origTableName)}${alias && sql` ${sql.identifier(alias)}`}`;
		const setSql = this.buildUpdateSet(table, set);
		const fromSql = from && sql.join([sql.raw(" from "), this.buildFromTable(from)]);
		const joinsSql = this.buildJoins(joins);
		const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: !from })}` : void 0;
		const whereSql = where ? sql` where ${where}` : void 0;
		return sql`${withSql}update ${tableSql} set ${setSql}${fromSql}${joinsSql}${whereSql}${returningSql}`;
	}
	/**
	* Builds selection SQL with provided fields/expressions
	*
	* Examples:
	*
	* `select <selection> from`
	*
	* `insert ... returning <selection>`
	*
	* If `isSingleTable` is true, then columns won't be prefixed with table name
	*/
	buildSelection(fields, { isSingleTable = false } = {}) {
		const columnsLen = fields.length;
		const chunks = fields.flatMap(({ field }, i) => {
			const chunk = [];
			if (is(field, SQL.Aliased) && field.isSelectionField) chunk.push(sql.identifier(field.fieldAlias));
			else if (is(field, SQL.Aliased) || is(field, SQL)) {
				const query = is(field, SQL.Aliased) ? field.sql : field;
				if (isSingleTable) chunk.push(new SQL(query.queryChunks.map((c) => {
					if (is(c, PgColumn)) return sql.identifier(this.casing.getColumnCasing(c));
					return c;
				})));
				else chunk.push(query);
				if (is(field, SQL.Aliased)) chunk.push(sql` as ${sql.identifier(field.fieldAlias)}`);
			} else if (is(field, Column)) {
				if (isSingleTable) chunk.push(sql.identifier(this.casing.getColumnCasing(field)));
				else chunk.push(field);
			} else if (is(field, Subquery)) {
				const entries = Object.entries(field._.selectedFields);
				if (entries.length === 1) {
					const entry = entries[0][1];
					const fieldDecoder = is(entry, SQL) ? entry.decoder : is(entry, Column) ? { mapFromDriverValue: (v) => entry.mapFromDriverValue(v) } : entry.sql.decoder;
					if (fieldDecoder) field._.sql.decoder = fieldDecoder;
				}
				chunk.push(field);
			}
			if (i < columnsLen - 1) chunk.push(sql`, `);
			return chunk;
		});
		return sql.join(chunks);
	}
	buildJoins(joins) {
		if (!joins || joins.length === 0) return;
		const joinsArray = [];
		for (const [index, joinMeta] of joins.entries()) {
			if (index === 0) joinsArray.push(sql` `);
			const table = joinMeta.table;
			const lateralSql = joinMeta.lateral ? sql` lateral` : void 0;
			const onSql = joinMeta.on ? sql` on ${joinMeta.on}` : void 0;
			if (is(table, PgTable)) {
				const tableName = table[PgTable.Symbol.Name];
				const tableSchema = table[PgTable.Symbol.Schema];
				const origTableName = table[PgTable.Symbol.OriginalName];
				const alias = tableName === origTableName ? void 0 : joinMeta.alias;
				joinsArray.push(sql`${sql.raw(joinMeta.joinType)} join${lateralSql} ${tableSchema ? sql`${sql.identifier(tableSchema)}.` : void 0}${sql.identifier(origTableName)}${alias && sql` ${sql.identifier(alias)}`}${onSql}`);
			} else if (is(table, View)) {
				const viewName = table[ViewBaseConfig].name;
				const viewSchema = table[ViewBaseConfig].schema;
				const origViewName = table[ViewBaseConfig].originalName;
				const alias = viewName === origViewName ? void 0 : joinMeta.alias;
				joinsArray.push(sql`${sql.raw(joinMeta.joinType)} join${lateralSql} ${viewSchema ? sql`${sql.identifier(viewSchema)}.` : void 0}${sql.identifier(origViewName)}${alias && sql` ${sql.identifier(alias)}`}${onSql}`);
			} else joinsArray.push(sql`${sql.raw(joinMeta.joinType)} join${lateralSql} ${table}${onSql}`);
			if (index < joins.length - 1) joinsArray.push(sql` `);
		}
		return sql.join(joinsArray);
	}
	buildFromTable(table) {
		if (is(table, Table) && table[Table.Symbol.IsAlias]) {
			let fullName = sql`${sql.identifier(table[Table.Symbol.OriginalName])}`;
			if (table[Table.Symbol.Schema]) fullName = sql`${sql.identifier(table[Table.Symbol.Schema])}.${fullName}`;
			return sql`${fullName} ${sql.identifier(table[Table.Symbol.Name])}`;
		}
		return table;
	}
	buildSelectQuery({ withList, fields, fieldsFlat, where, having, table, joins, orderBy, groupBy, limit, offset, lockingClause, distinct, setOperators }) {
		const fieldsList = fieldsFlat ?? orderSelectedFields(fields);
		for (const f of fieldsList) if (is(f.field, Column) && getTableName(f.field.table) !== (is(table, Subquery) ? table._.alias : is(table, PgViewBase) ? table[ViewBaseConfig].name : is(table, SQL) ? void 0 : getTableName(table)) && !((table2) => joins?.some(({ alias }) => alias === (table2[Table.Symbol.IsAlias] ? getTableName(table2) : table2[Table.Symbol.BaseName])))(f.field.table)) {
			const tableName = getTableName(f.field.table);
			throw new Error(`Your "${f.path.join("->")}" field references a column "${tableName}"."${f.field.name}", but the table "${tableName}" is not part of the query! Did you forget to join it?`);
		}
		const isSingleTable = !joins || joins.length === 0;
		const withSql = this.buildWithCTE(withList);
		let distinctSql;
		if (distinct) distinctSql = distinct === true ? sql` distinct` : sql` distinct on (${sql.join(distinct.on, sql`, `)})`;
		const selection = this.buildSelection(fieldsList, { isSingleTable });
		const tableSql = this.buildFromTable(table);
		const joinsSql = this.buildJoins(joins);
		const whereSql = where ? sql` where ${where}` : void 0;
		const havingSql = having ? sql` having ${having}` : void 0;
		let orderBySql;
		if (orderBy && orderBy.length > 0) orderBySql = sql` order by ${sql.join(orderBy, sql`, `)}`;
		let groupBySql;
		if (groupBy && groupBy.length > 0) groupBySql = sql` group by ${sql.join(groupBy, sql`, `)}`;
		const limitSql = typeof limit === "object" || typeof limit === "number" && limit >= 0 ? sql` limit ${limit}` : void 0;
		const offsetSql = offset ? sql` offset ${offset}` : void 0;
		const lockingClauseSql = sql.empty();
		if (lockingClause) {
			const clauseSql = sql` for ${sql.raw(lockingClause.strength)}`;
			if (lockingClause.config.of) clauseSql.append(sql` of ${sql.join(Array.isArray(lockingClause.config.of) ? lockingClause.config.of : [lockingClause.config.of], sql`, `)}`);
			if (lockingClause.config.noWait) clauseSql.append(sql` nowait`);
			else if (lockingClause.config.skipLocked) clauseSql.append(sql` skip locked`);
			lockingClauseSql.append(clauseSql);
		}
		const finalQuery = sql`${withSql}select${distinctSql} ${selection} from ${tableSql}${joinsSql}${whereSql}${groupBySql}${havingSql}${orderBySql}${limitSql}${offsetSql}${lockingClauseSql}`;
		if (setOperators.length > 0) return this.buildSetOperations(finalQuery, setOperators);
		return finalQuery;
	}
	buildSetOperations(leftSelect, setOperators) {
		const [setOperator, ...rest] = setOperators;
		if (!setOperator) throw new Error("Cannot pass undefined values to any set operator");
		if (rest.length === 0) return this.buildSetOperationQuery({
			leftSelect,
			setOperator
		});
		return this.buildSetOperations(this.buildSetOperationQuery({
			leftSelect,
			setOperator
		}), rest);
	}
	buildSetOperationQuery({ leftSelect, setOperator: { type, isAll, rightSelect, limit, orderBy, offset } }) {
		const leftChunk = sql`(${leftSelect.getSQL()}) `;
		const rightChunk = sql`(${rightSelect.getSQL()})`;
		let orderBySql;
		if (orderBy && orderBy.length > 0) {
			const orderByValues = [];
			for (const singleOrderBy of orderBy) if (is(singleOrderBy, PgColumn)) orderByValues.push(sql.identifier(singleOrderBy.name));
			else if (is(singleOrderBy, SQL)) {
				for (let i = 0; i < singleOrderBy.queryChunks.length; i++) {
					const chunk = singleOrderBy.queryChunks[i];
					if (is(chunk, PgColumn)) singleOrderBy.queryChunks[i] = sql.identifier(chunk.name);
				}
				orderByValues.push(sql`${singleOrderBy}`);
			} else orderByValues.push(sql`${singleOrderBy}`);
			orderBySql = sql` order by ${sql.join(orderByValues, sql`, `)} `;
		}
		const limitSql = typeof limit === "object" || typeof limit === "number" && limit >= 0 ? sql` limit ${limit}` : void 0;
		const operatorChunk = sql.raw(`${type} ${isAll ? "all " : ""}`);
		const offsetSql = offset ? sql` offset ${offset}` : void 0;
		return sql`${leftChunk}${operatorChunk}${rightChunk}${orderBySql}${limitSql}${offsetSql}`;
	}
	buildInsertQuery({ table, values: valuesOrSelect, onConflict, returning, withList, select, overridingSystemValue_ }) {
		const valuesSqlList = [];
		const columns = table[Table.Symbol.Columns];
		const colEntries = Object.entries(columns).filter(([_, col]) => !col.shouldDisableInsert());
		const insertOrder = colEntries.map(([, column]) => sql.identifier(this.casing.getColumnCasing(column)));
		if (select) {
			const select2 = valuesOrSelect;
			if (is(select2, SQL)) valuesSqlList.push(select2);
			else valuesSqlList.push(select2.getSQL());
		} else {
			const values = valuesOrSelect;
			valuesSqlList.push(sql.raw("values "));
			for (const [valueIndex, value] of values.entries()) {
				const valueList = [];
				for (const [fieldName, col] of colEntries) {
					const colValue = value[fieldName];
					if (colValue === void 0 || is(colValue, Param) && colValue.value === void 0) {
						if (col.defaultFn !== void 0) {
							const defaultFnResult = col.defaultFn();
							const defaultValue = is(defaultFnResult, SQL) ? defaultFnResult : sql.param(defaultFnResult, col);
							valueList.push(defaultValue);
						} else if (!col.default && col.onUpdateFn !== void 0) {
							const onUpdateFnResult = col.onUpdateFn();
							const newValue = is(onUpdateFnResult, SQL) ? onUpdateFnResult : sql.param(onUpdateFnResult, col);
							valueList.push(newValue);
						} else valueList.push(sql`default`);
					} else valueList.push(colValue);
				}
				valuesSqlList.push(valueList);
				if (valueIndex < values.length - 1) valuesSqlList.push(sql`, `);
			}
		}
		const withSql = this.buildWithCTE(withList);
		const valuesSql = sql.join(valuesSqlList);
		const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
		const onConflictSql = onConflict ? sql` on conflict ${onConflict}` : void 0;
		const overridingSql = overridingSystemValue_ === true ? sql`overriding system value ` : void 0;
		return sql`${withSql}insert into ${table} ${insertOrder} ${overridingSql}${valuesSql}${onConflictSql}${returningSql}`;
	}
	buildRefreshMaterializedViewQuery({ view, concurrently, withNoData }) {
		const concurrentlySql = concurrently ? sql` concurrently` : void 0;
		const withNoDataSql = withNoData ? sql` with no data` : void 0;
		return sql`refresh materialized view${concurrentlySql} ${view}${withNoDataSql}`;
	}
	prepareTyping(encoder) {
		if (is(encoder, PgJsonb) || is(encoder, PgJson)) return "json";
		else if (is(encoder, PgNumeric)) return "decimal";
		else if (is(encoder, PgTime)) return "time";
		else if (is(encoder, PgTimestamp) || is(encoder, PgTimestampString)) return "timestamp";
		else if (is(encoder, PgDate) || is(encoder, PgDateString)) return "date";
		else if (is(encoder, PgUUID)) return "uuid";
		else return "none";
	}
	sqlToQuery(sql2, invokeSource) {
		return sql2.toQuery({
			casing: this.casing,
			escapeName: this.escapeName,
			escapeParam: this.escapeParam,
			escapeString: this.escapeString,
			prepareTyping: this.prepareTyping,
			invokeSource
		});
	}
	buildRelationalQueryWithoutPK({ fullSchema, schema, tableNamesMap, table, tableConfig, queryConfig: config, tableAlias, nestedQueryRelation, joinOn }) {
		let selection = [];
		let limit, offset, orderBy = [], where;
		const joins = [];
		if (config === true) selection = Object.entries(tableConfig.columns).map(([key, value]) => ({
			dbKey: value.name,
			tsKey: key,
			field: aliasedTableColumn(value, tableAlias),
			relationTableTsKey: void 0,
			isJson: false,
			selection: []
		}));
		else {
			const aliasedColumns = Object.fromEntries(Object.entries(tableConfig.columns).map(([key, value]) => [key, aliasedTableColumn(value, tableAlias)]));
			if (config.where) {
				const whereSql = typeof config.where === "function" ? config.where(aliasedColumns, getOperators()) : config.where;
				where = whereSql && mapColumnsInSQLToAlias(whereSql, tableAlias);
			}
			const fieldsSelection = [];
			let selectedColumns = [];
			if (config.columns) {
				let isIncludeMode = false;
				for (const [field, value] of Object.entries(config.columns)) {
					if (value === void 0) continue;
					if (field in tableConfig.columns) {
						if (!isIncludeMode && value === true) isIncludeMode = true;
						selectedColumns.push(field);
					}
				}
				if (selectedColumns.length > 0) selectedColumns = isIncludeMode ? selectedColumns.filter((c) => config.columns?.[c] === true) : Object.keys(tableConfig.columns).filter((key) => !selectedColumns.includes(key));
			} else selectedColumns = Object.keys(tableConfig.columns);
			for (const field of selectedColumns) {
				const column = tableConfig.columns[field];
				fieldsSelection.push({
					tsKey: field,
					value: column
				});
			}
			let selectedRelations = [];
			if (config.with) selectedRelations = Object.entries(config.with).filter((entry) => !!entry[1]).map(([tsKey, queryConfig]) => ({
				tsKey,
				queryConfig,
				relation: tableConfig.relations[tsKey]
			}));
			let extras;
			if (config.extras) {
				extras = typeof config.extras === "function" ? config.extras(aliasedColumns, { sql }) : config.extras;
				for (const [tsKey, value] of Object.entries(extras)) fieldsSelection.push({
					tsKey,
					value: mapColumnsInAliasedSQLToAlias(value, tableAlias)
				});
			}
			for (const { tsKey, value } of fieldsSelection) selection.push({
				dbKey: is(value, SQL.Aliased) ? value.fieldAlias : tableConfig.columns[tsKey].name,
				tsKey,
				field: is(value, Column) ? aliasedTableColumn(value, tableAlias) : value,
				relationTableTsKey: void 0,
				isJson: false,
				selection: []
			});
			let orderByOrig = typeof config.orderBy === "function" ? config.orderBy(aliasedColumns, getOrderByOperators()) : config.orderBy ?? [];
			if (!Array.isArray(orderByOrig)) orderByOrig = [orderByOrig];
			orderBy = orderByOrig.map((orderByValue) => {
				if (is(orderByValue, Column)) return aliasedTableColumn(orderByValue, tableAlias);
				return mapColumnsInSQLToAlias(orderByValue, tableAlias);
			});
			limit = config.limit;
			offset = config.offset;
			for (const { tsKey: selectedRelationTsKey, queryConfig: selectedRelationConfigValue, relation } of selectedRelations) {
				const normalizedRelation = normalizeRelation(schema, tableNamesMap, relation);
				const relationTableTsName = tableNamesMap[getTableUniqueName(relation.referencedTable)];
				const relationTableAlias = `${tableAlias}_${selectedRelationTsKey}`;
				const joinOn2 = and(...normalizedRelation.fields.map((field2, i) => eq(aliasedTableColumn(normalizedRelation.references[i], relationTableAlias), aliasedTableColumn(field2, tableAlias))));
				const builtRelation = this.buildRelationalQueryWithoutPK({
					fullSchema,
					schema,
					tableNamesMap,
					table: fullSchema[relationTableTsName],
					tableConfig: schema[relationTableTsName],
					queryConfig: is(relation, One) ? selectedRelationConfigValue === true ? { limit: 1 } : {
						...selectedRelationConfigValue,
						limit: 1
					} : selectedRelationConfigValue,
					tableAlias: relationTableAlias,
					joinOn: joinOn2,
					nestedQueryRelation: relation
				});
				const field = sql`${sql.identifier(relationTableAlias)}.${sql.identifier("data")}`.as(selectedRelationTsKey);
				joins.push({
					on: sql`true`,
					table: new Subquery(builtRelation.sql, {}, relationTableAlias),
					alias: relationTableAlias,
					joinType: "left",
					lateral: true
				});
				selection.push({
					dbKey: selectedRelationTsKey,
					tsKey: selectedRelationTsKey,
					field,
					relationTableTsKey: relationTableTsName,
					isJson: true,
					selection: builtRelation.selection
				});
			}
		}
		if (selection.length === 0) throw new DrizzleError({ message: `No fields selected for table "${tableConfig.tsName}" ("${tableAlias}")` });
		let result;
		where = and(joinOn, where);
		if (nestedQueryRelation) {
			let field = sql`json_build_array(${sql.join(selection.map(({ field: field2, tsKey, isJson }) => isJson ? sql`${sql.identifier(`${tableAlias}_${tsKey}`)}.${sql.identifier("data")}` : is(field2, SQL.Aliased) ? field2.sql : field2), sql`, `)})`;
			if (is(nestedQueryRelation, Many)) field = sql`coalesce(json_agg(${field}${orderBy.length > 0 ? sql` order by ${sql.join(orderBy, sql`, `)}` : void 0}), '[]'::json)`;
			const nestedSelection = [{
				dbKey: "data",
				tsKey: "data",
				field: field.as("data"),
				isJson: true,
				relationTableTsKey: tableConfig.tsName,
				selection
			}];
			if (limit !== void 0 || offset !== void 0 || orderBy.length > 0) {
				result = this.buildSelectQuery({
					table: aliasedTable(table, tableAlias),
					fields: {},
					fieldsFlat: [{
						path: [],
						field: sql.raw("*")
					}],
					where,
					limit,
					offset,
					orderBy,
					setOperators: []
				});
				where = void 0;
				limit = void 0;
				offset = void 0;
				orderBy = [];
			} else result = aliasedTable(table, tableAlias);
			result = this.buildSelectQuery({
				table: is(result, PgTable) ? result : new Subquery(result, {}, tableAlias),
				fields: {},
				fieldsFlat: nestedSelection.map(({ field: field2 }) => ({
					path: [],
					field: is(field2, Column) ? aliasedTableColumn(field2, tableAlias) : field2
				})),
				joins,
				where,
				limit,
				offset,
				orderBy,
				setOperators: []
			});
		} else result = this.buildSelectQuery({
			table: aliasedTable(table, tableAlias),
			fields: {},
			fieldsFlat: selection.map(({ field }) => ({
				path: [],
				field: is(field, Column) ? aliasedTableColumn(field, tableAlias) : field
			})),
			joins,
			where,
			limit,
			offset,
			orderBy,
			setOperators: []
		});
		return {
			tableTsKey: tableConfig.tsName,
			sql: result,
			selection
		};
	}
};
// node_modules/drizzle-orm/query-builders/query-builder.js
var TypedQueryBuilder = class {
	static [entityKind] = "TypedQueryBuilder";
	/** @internal */
	getSelectedFields() {
		return this._.selectedFields;
	}
};
// node_modules/drizzle-orm/pg-core/query-builders/select.js
var PgSelectBuilder = class {
	static [entityKind] = "PgSelectBuilder";
	fields;
	session;
	dialect;
	withList = [];
	distinct;
	constructor(config) {
		this.fields = config.fields;
		this.session = config.session;
		this.dialect = config.dialect;
		if (config.withList) this.withList = config.withList;
		this.distinct = config.distinct;
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	/**
	* Specify the table, subquery, or other target that you're
	* building a select query against.
	*
	* {@link https://www.postgresql.org/docs/current/sql-select.html#SQL-FROM | Postgres from documentation}
	*/
	from(source) {
		const isPartialSelect = !!this.fields;
		const src = source;
		let fields;
		if (this.fields) fields = this.fields;
		else if (is(src, Subquery)) fields = Object.fromEntries(Object.keys(src._.selectedFields).map((key) => [key, src[key]]));
		else if (is(src, PgViewBase)) fields = src[ViewBaseConfig].selectedFields;
		else if (is(src, SQL)) fields = {};
		else fields = getTableColumns(src);
		return new PgSelectBase({
			table: src,
			fields,
			isPartialSelect,
			session: this.session,
			dialect: this.dialect,
			withList: this.withList,
			distinct: this.distinct
		}).setToken(this.authToken);
	}
};
var PgSelectQueryBuilderBase = class extends TypedQueryBuilder {
	static [entityKind] = "PgSelectQueryBuilder";
	_;
	config;
	joinsNotNullableMap;
	tableName;
	isPartialSelect;
	session;
	dialect;
	cacheConfig = void 0;
	usedTables = /* @__PURE__ */ new Set();
	constructor({ table, fields, isPartialSelect, session, dialect, withList, distinct }) {
		super();
		this.config = {
			withList,
			table,
			fields: { ...fields },
			distinct,
			setOperators: []
		};
		this.isPartialSelect = isPartialSelect;
		this.session = session;
		this.dialect = dialect;
		this._ = {
			selectedFields: fields,
			config: this.config
		};
		this.tableName = getTableLikeName(table);
		this.joinsNotNullableMap = typeof this.tableName === "string" ? { [this.tableName]: true } : {};
		for (const item of extractUsedTable(table)) this.usedTables.add(item);
	}
	/** @internal */
	getUsedTables() {
		return [...this.usedTables];
	}
	createJoin(joinType, lateral) {
		return (table, on) => {
			const baseTableName = this.tableName;
			const tableName = getTableLikeName(table);
			for (const item of extractUsedTable(table)) this.usedTables.add(item);
			if (typeof tableName === "string" && this.config.joins?.some((join) => join.alias === tableName)) throw new Error(`Alias "${tableName}" is already used in this query`);
			if (!this.isPartialSelect) {
				if (Object.keys(this.joinsNotNullableMap).length === 1 && typeof baseTableName === "string") this.config.fields = { [baseTableName]: this.config.fields };
				if (typeof tableName === "string" && !is(table, SQL)) {
					const selection = is(table, Subquery) ? table._.selectedFields : is(table, View) ? table[ViewBaseConfig].selectedFields : table[Table.Symbol.Columns];
					this.config.fields[tableName] = selection;
				}
			}
			if (typeof on === "function") on = on(new Proxy(this.config.fields, new SelectionProxyHandler({
				sqlAliasedBehavior: "sql",
				sqlBehavior: "sql"
			})));
			if (!this.config.joins) this.config.joins = [];
			this.config.joins.push({
				on,
				table,
				joinType,
				alias: tableName,
				lateral
			});
			if (typeof tableName === "string") switch (joinType) {
				case "left":
					this.joinsNotNullableMap[tableName] = false;
					break;
				case "right":
					this.joinsNotNullableMap = Object.fromEntries(Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false]));
					this.joinsNotNullableMap[tableName] = true;
					break;
				case "cross":
				case "inner":
					this.joinsNotNullableMap[tableName] = true;
					break;
				case "full":
					this.joinsNotNullableMap = Object.fromEntries(Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false]));
					this.joinsNotNullableMap[tableName] = false;
			}
			return this;
		};
	}
	/**
	* Executes a `left join` operation by adding another table to the current query.
	*
	* Calling this method associates each row of the table with the corresponding row from the joined table, if a match is found. If no matching row exists, it sets all columns of the joined table to null.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#left-join}
	*
	* @param table the table to join.
	* @param on the `on` clause.
	*
	* @example
	*
	* ```ts
	* // Select all users and their pets
	* const usersWithPets: { user: User; pets: Pet | null; }[] = await db.select()
	*   .from(users)
	*   .leftJoin(pets, eq(users.id, pets.ownerId))
	*
	* // Select userId and petId
	* const usersIdsAndPetIds: { userId: number; petId: number | null; }[] = await db.select({
	*   userId: users.id,
	*   petId: pets.id,
	* })
	*   .from(users)
	*   .leftJoin(pets, eq(users.id, pets.ownerId))
	* ```
	*/
	leftJoin = this.createJoin("left", false);
	/**
	* Executes a `left join lateral` operation by adding subquery to the current query.
	*
	* A `lateral` join allows the right-hand expression to refer to columns from the left-hand side.
	*
	* Calling this method associates each row of the table with the corresponding row from the joined table, if a match is found. If no matching row exists, it sets all columns of the joined table to null.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#left-join-lateral}
	*
	* @param table the subquery to join.
	* @param on the `on` clause.
	*/
	leftJoinLateral = this.createJoin("left", true);
	/**
	* Executes a `right join` operation by adding another table to the current query.
	*
	* Calling this method associates each row of the joined table with the corresponding row from the main table, if a match is found. If no matching row exists, it sets all columns of the main table to null.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#right-join}
	*
	* @param table the table to join.
	* @param on the `on` clause.
	*
	* @example
	*
	* ```ts
	* // Select all users and their pets
	* const usersWithPets: { user: User | null; pets: Pet; }[] = await db.select()
	*   .from(users)
	*   .rightJoin(pets, eq(users.id, pets.ownerId))
	*
	* // Select userId and petId
	* const usersIdsAndPetIds: { userId: number | null; petId: number; }[] = await db.select({
	*   userId: users.id,
	*   petId: pets.id,
	* })
	*   .from(users)
	*   .rightJoin(pets, eq(users.id, pets.ownerId))
	* ```
	*/
	rightJoin = this.createJoin("right", false);
	/**
	* Executes an `inner join` operation, creating a new table by combining rows from two tables that have matching values.
	*
	* Calling this method retrieves rows that have corresponding entries in both joined tables. Rows without matching entries in either table are excluded, resulting in a table that includes only matching pairs.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#inner-join}
	*
	* @param table the table to join.
	* @param on the `on` clause.
	*
	* @example
	*
	* ```ts
	* // Select all users and their pets
	* const usersWithPets: { user: User; pets: Pet; }[] = await db.select()
	*   .from(users)
	*   .innerJoin(pets, eq(users.id, pets.ownerId))
	*
	* // Select userId and petId
	* const usersIdsAndPetIds: { userId: number; petId: number; }[] = await db.select({
	*   userId: users.id,
	*   petId: pets.id,
	* })
	*   .from(users)
	*   .innerJoin(pets, eq(users.id, pets.ownerId))
	* ```
	*/
	innerJoin = this.createJoin("inner", false);
	/**
	* Executes an `inner join lateral` operation, creating a new table by combining rows from two queries that have matching values.
	*
	* A `lateral` join allows the right-hand expression to refer to columns from the left-hand side.
	*
	* Calling this method retrieves rows that have corresponding entries in both joined tables. Rows without matching entries in either table are excluded, resulting in a table that includes only matching pairs.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#inner-join-lateral}
	*
	* @param table the subquery to join.
	* @param on the `on` clause.
	*/
	innerJoinLateral = this.createJoin("inner", true);
	/**
	* Executes a `full join` operation by combining rows from two tables into a new table.
	*
	* Calling this method retrieves all rows from both main and joined tables, merging rows with matching values and filling in `null` for non-matching columns.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#full-join}
	*
	* @param table the table to join.
	* @param on the `on` clause.
	*
	* @example
	*
	* ```ts
	* // Select all users and their pets
	* const usersWithPets: { user: User | null; pets: Pet | null; }[] = await db.select()
	*   .from(users)
	*   .fullJoin(pets, eq(users.id, pets.ownerId))
	*
	* // Select userId and petId
	* const usersIdsAndPetIds: { userId: number | null; petId: number | null; }[] = await db.select({
	*   userId: users.id,
	*   petId: pets.id,
	* })
	*   .from(users)
	*   .fullJoin(pets, eq(users.id, pets.ownerId))
	* ```
	*/
	fullJoin = this.createJoin("full", false);
	/**
	* Executes a `cross join` operation by combining rows from two tables into a new table.
	*
	* Calling this method retrieves all rows from both main and joined tables, merging all rows from each table.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#cross-join}
	*
	* @param table the table to join.
	*
	* @example
	*
	* ```ts
	* // Select all users, each user with every pet
	* const usersWithPets: { user: User; pets: Pet; }[] = await db.select()
	*   .from(users)
	*   .crossJoin(pets)
	*
	* // Select userId and petId
	* const usersIdsAndPetIds: { userId: number; petId: number; }[] = await db.select({
	*   userId: users.id,
	*   petId: pets.id,
	* })
	*   .from(users)
	*   .crossJoin(pets)
	* ```
	*/
	crossJoin = this.createJoin("cross", false);
	/**
	* Executes a `cross join lateral` operation by combining rows from two queries into a new table.
	*
	* A `lateral` join allows the right-hand expression to refer to columns from the left-hand side.
	*
	* Calling this method retrieves all rows from both main and joined queries, merging all rows from each query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/joins#cross-join-lateral}
	*
	* @param table the query to join.
	*/
	crossJoinLateral = this.createJoin("cross", true);
	createSetOperator(type, isAll) {
		return (rightSelection) => {
			const rightSelect = typeof rightSelection === "function" ? rightSelection(getPgSetOperators()) : rightSelection;
			if (!haveSameKeys(this.getSelectedFields(), rightSelect.getSelectedFields())) throw new Error("Set operator error (union / intersect / except): selected fields are not the same or are in a different order");
			this.config.setOperators.push({
				type,
				isAll,
				rightSelect
			});
			return this;
		};
	}
	/**
	* Adds `union` set operator to the query.
	*
	* Calling this method will combine the result sets of the `select` statements and remove any duplicate rows that appear across them.
	*
	* See docs: {@link https://orm.drizzle.team/docs/set-operations#union}
	*
	* @example
	*
	* ```ts
	* // Select all unique names from customers and users tables
	* await db.select({ name: users.name })
	*   .from(users)
	*   .union(
	*     db.select({ name: customers.name }).from(customers)
	*   );
	* // or
	* import { union } from 'drizzle-orm/pg-core'
	*
	* await union(
	*   db.select({ name: users.name }).from(users),
	*   db.select({ name: customers.name }).from(customers)
	* );
	* ```
	*/
	union = this.createSetOperator("union", false);
	/**
	* Adds `union all` set operator to the query.
	*
	* Calling this method will combine the result-set of the `select` statements and keep all duplicate rows that appear across them.
	*
	* See docs: {@link https://orm.drizzle.team/docs/set-operations#union-all}
	*
	* @example
	*
	* ```ts
	* // Select all transaction ids from both online and in-store sales
	* await db.select({ transaction: onlineSales.transactionId })
	*   .from(onlineSales)
	*   .unionAll(
	*     db.select({ transaction: inStoreSales.transactionId }).from(inStoreSales)
	*   );
	* // or
	* import { unionAll } from 'drizzle-orm/pg-core'
	*
	* await unionAll(
	*   db.select({ transaction: onlineSales.transactionId }).from(onlineSales),
	*   db.select({ transaction: inStoreSales.transactionId }).from(inStoreSales)
	* );
	* ```
	*/
	unionAll = this.createSetOperator("union", true);
	/**
	* Adds `intersect` set operator to the query.
	*
	* Calling this method will retain only the rows that are present in both result sets and eliminate duplicates.
	*
	* See docs: {@link https://orm.drizzle.team/docs/set-operations#intersect}
	*
	* @example
	*
	* ```ts
	* // Select course names that are offered in both departments A and B
	* await db.select({ courseName: depA.courseName })
	*   .from(depA)
	*   .intersect(
	*     db.select({ courseName: depB.courseName }).from(depB)
	*   );
	* // or
	* import { intersect } from 'drizzle-orm/pg-core'
	*
	* await intersect(
	*   db.select({ courseName: depA.courseName }).from(depA),
	*   db.select({ courseName: depB.courseName }).from(depB)
	* );
	* ```
	*/
	intersect = this.createSetOperator("intersect", false);
	/**
	* Adds `intersect all` set operator to the query.
	*
	* Calling this method will retain only the rows that are present in both result sets including all duplicates.
	*
	* See docs: {@link https://orm.drizzle.team/docs/set-operations#intersect-all}
	*
	* @example
	*
	* ```ts
	* // Select all products and quantities that are ordered by both regular and VIP customers
	* await db.select({
	*   productId: regularCustomerOrders.productId,
	*   quantityOrdered: regularCustomerOrders.quantityOrdered
	* })
	* .from(regularCustomerOrders)
	* .intersectAll(
	*   db.select({
	*     productId: vipCustomerOrders.productId,
	*     quantityOrdered: vipCustomerOrders.quantityOrdered
	*   })
	*   .from(vipCustomerOrders)
	* );
	* // or
	* import { intersectAll } from 'drizzle-orm/pg-core'
	*
	* await intersectAll(
	*   db.select({
	*     productId: regularCustomerOrders.productId,
	*     quantityOrdered: regularCustomerOrders.quantityOrdered
	*   })
	*   .from(regularCustomerOrders),
	*   db.select({
	*     productId: vipCustomerOrders.productId,
	*     quantityOrdered: vipCustomerOrders.quantityOrdered
	*   })
	*   .from(vipCustomerOrders)
	* );
	* ```
	*/
	intersectAll = this.createSetOperator("intersect", true);
	/**
	* Adds `except` set operator to the query.
	*
	* Calling this method will retrieve all unique rows from the left query, except for the rows that are present in the result set of the right query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/set-operations#except}
	*
	* @example
	*
	* ```ts
	* // Select all courses offered in department A but not in department B
	* await db.select({ courseName: depA.courseName })
	*   .from(depA)
	*   .except(
	*     db.select({ courseName: depB.courseName }).from(depB)
	*   );
	* // or
	* import { except } from 'drizzle-orm/pg-core'
	*
	* await except(
	*   db.select({ courseName: depA.courseName }).from(depA),
	*   db.select({ courseName: depB.courseName }).from(depB)
	* );
	* ```
	*/
	except = this.createSetOperator("except", false);
	/**
	* Adds `except all` set operator to the query.
	*
	* Calling this method will retrieve all rows from the left query, except for the rows that are present in the result set of the right query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/set-operations#except-all}
	*
	* @example
	*
	* ```ts
	* // Select all products that are ordered by regular customers but not by VIP customers
	* await db.select({
	*   productId: regularCustomerOrders.productId,
	*   quantityOrdered: regularCustomerOrders.quantityOrdered,
	* })
	* .from(regularCustomerOrders)
	* .exceptAll(
	*   db.select({
	*     productId: vipCustomerOrders.productId,
	*     quantityOrdered: vipCustomerOrders.quantityOrdered,
	*   })
	*   .from(vipCustomerOrders)
	* );
	* // or
	* import { exceptAll } from 'drizzle-orm/pg-core'
	*
	* await exceptAll(
	*   db.select({
	*     productId: regularCustomerOrders.productId,
	*     quantityOrdered: regularCustomerOrders.quantityOrdered
	*   })
	*   .from(regularCustomerOrders),
	*   db.select({
	*     productId: vipCustomerOrders.productId,
	*     quantityOrdered: vipCustomerOrders.quantityOrdered
	*   })
	*   .from(vipCustomerOrders)
	* );
	* ```
	*/
	exceptAll = this.createSetOperator("except", true);
	/** @internal */
	addSetOperators(setOperators) {
		this.config.setOperators.push(...setOperators);
		return this;
	}
	/**
	* Adds a `where` clause to the query.
	*
	* Calling this method will select only those rows that fulfill a specified condition.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#filtering}
	*
	* @param where the `where` clause.
	*
	* @example
	* You can use conditional operators and `sql function` to filter the rows to be selected.
	*
	* ```ts
	* // Select all cars with green color
	* await db.select().from(cars).where(eq(cars.color, 'green'));
	* // or
	* await db.select().from(cars).where(sql`${cars.color} = 'green'`)
	* ```
	*
	* You can logically combine conditional operators with `and()` and `or()` operators:
	*
	* ```ts
	* // Select all BMW cars with a green color
	* await db.select().from(cars).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
	*
	* // Select all cars with the green or blue color
	* await db.select().from(cars).where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
	* ```
	*/
	where(where) {
		if (typeof where === "function") where = where(new Proxy(this.config.fields, new SelectionProxyHandler({
			sqlAliasedBehavior: "sql",
			sqlBehavior: "sql"
		})));
		this.config.where = where;
		return this;
	}
	/**
	* Adds a `having` clause to the query.
	*
	* Calling this method will select only those rows that fulfill a specified condition. It is typically used with aggregate functions to filter the aggregated data based on a specified condition.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#aggregations}
	*
	* @param having the `having` clause.
	*
	* @example
	*
	* ```ts
	* // Select all brands with more than one car
	* await db.select({
	* 	brand: cars.brand,
	* 	count: sql<number>`cast(count(${cars.id}) as int)`,
	* })
	*   .from(cars)
	*   .groupBy(cars.brand)
	*   .having(({ count }) => gt(count, 1));
	* ```
	*/
	having(having) {
		if (typeof having === "function") having = having(new Proxy(this.config.fields, new SelectionProxyHandler({
			sqlAliasedBehavior: "sql",
			sqlBehavior: "sql"
		})));
		this.config.having = having;
		return this;
	}
	groupBy(...columns) {
		if (typeof columns[0] === "function") {
			const groupBy = columns[0](new Proxy(this.config.fields, new SelectionProxyHandler({
				sqlAliasedBehavior: "alias",
				sqlBehavior: "sql"
			})));
			this.config.groupBy = Array.isArray(groupBy) ? groupBy : [groupBy];
		} else this.config.groupBy = columns;
		return this;
	}
	orderBy(...columns) {
		if (typeof columns[0] === "function") {
			const orderBy = columns[0](new Proxy(this.config.fields, new SelectionProxyHandler({
				sqlAliasedBehavior: "alias",
				sqlBehavior: "sql"
			})));
			const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];
			if (this.config.setOperators.length > 0) this.config.setOperators.at(-1).orderBy = orderByArray;
			else this.config.orderBy = orderByArray;
		} else {
			const orderByArray = columns;
			if (this.config.setOperators.length > 0) this.config.setOperators.at(-1).orderBy = orderByArray;
			else this.config.orderBy = orderByArray;
		}
		return this;
	}
	/**
	* Adds a `limit` clause to the query.
	*
	* Calling this method will set the maximum number of rows that will be returned by this query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#limit--offset}
	*
	* @param limit the `limit` clause.
	*
	* @example
	*
	* ```ts
	* // Get the first 10 people from this query.
	* await db.select().from(people).limit(10);
	* ```
	*/
	limit(limit) {
		if (this.config.setOperators.length > 0) this.config.setOperators.at(-1).limit = limit;
		else this.config.limit = limit;
		return this;
	}
	/**
	* Adds an `offset` clause to the query.
	*
	* Calling this method will skip a number of rows when returning results from this query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#limit--offset}
	*
	* @param offset the `offset` clause.
	*
	* @example
	*
	* ```ts
	* // Get the 10th-20th people from this query.
	* await db.select().from(people).offset(10).limit(10);
	* ```
	*/
	offset(offset) {
		if (this.config.setOperators.length > 0) this.config.setOperators.at(-1).offset = offset;
		else this.config.offset = offset;
		return this;
	}
	/**
	* Adds a `for` clause to the query.
	*
	* Calling this method will specify a lock strength for this query that controls how strictly it acquires exclusive access to the rows being queried.
	*
	* See docs: {@link https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE}
	*
	* @param strength the lock strength.
	* @param config the lock configuration.
	*/
	for(strength, config = {}) {
		this.config.lockingClause = {
			strength,
			config
		};
		return this;
	}
	/** @internal */
	getSQL() {
		return this.dialect.buildSelectQuery(this.config);
	}
	toSQL() {
		const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
		return rest;
	}
	as(alias) {
		const usedTables = [];
		usedTables.push(...extractUsedTable(this.config.table));
		if (this.config.joins) for (const it of this.config.joins) usedTables.push(...extractUsedTable(it.table));
		return new Proxy(new Subquery(this.getSQL(), this.config.fields, alias, false, [...new Set(usedTables)]), new SelectionProxyHandler({
			alias,
			sqlAliasedBehavior: "alias",
			sqlBehavior: "error"
		}));
	}
	/** @internal */
	getSelectedFields() {
		return new Proxy(this.config.fields, new SelectionProxyHandler({
			alias: this.tableName,
			sqlAliasedBehavior: "alias",
			sqlBehavior: "error"
		}));
	}
	$dynamic() {
		return this;
	}
	$withCache(config) {
		this.cacheConfig = config === void 0 ? {
			config: {},
			enable: true,
			autoInvalidate: true
		} : config === false ? { enable: false } : {
			enable: true,
			autoInvalidate: true,
			...config
		};
		return this;
	}
};
var PgSelectBase = class extends PgSelectQueryBuilderBase {
	static [entityKind] = "PgSelect";
	/** @internal */
	_prepare(name) {
		const { session, config, dialect, joinsNotNullableMap, authToken, cacheConfig, usedTables } = this;
		if (!session) throw new Error("Cannot execute a query on a query builder. Please use a database instance instead.");
		const { fields } = config;
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			const fieldsList = orderSelectedFields(fields);
			const query = session.prepareQuery(dialect.sqlToQuery(this.getSQL()), fieldsList, name, true, void 0, {
				type: "select",
				tables: [...usedTables]
			}, cacheConfig);
			query.joinsNotNullableMap = joinsNotNullableMap;
			return query.setToken(authToken);
		});
	}
	/**
	* Create a prepared statement for this query. This allows
	* the database to remember this query for the given session
	* and call it by name, rather than specifying the full query.
	*
	* {@link https://www.postgresql.org/docs/current/sql-prepare.html | Postgres prepare documentation}
	*/
	prepare(name) {
		return this._prepare(name);
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	execute = (placeholderValues) => {
		return tracer.startActiveSpan("drizzle.operation", () => {
			return this._prepare().execute(placeholderValues, this.authToken);
		});
	};
};
applyMixins(PgSelectBase, [QueryPromise]);
function createSetOperator(type, isAll) {
	return (leftSelect, rightSelect, ...restSelects) => {
		const setOperators = [rightSelect, ...restSelects].map((select) => ({
			type,
			isAll,
			rightSelect: select
		}));
		for (const setOperator of setOperators) if (!haveSameKeys(leftSelect.getSelectedFields(), setOperator.rightSelect.getSelectedFields())) throw new Error("Set operator error (union / intersect / except): selected fields are not the same or are in a different order");
		return leftSelect.addSetOperators(setOperators);
	};
}
var getPgSetOperators = () => ({
	union,
	unionAll,
	intersect,
	intersectAll,
	except,
	exceptAll
});
var union = createSetOperator("union", false);
var unionAll = createSetOperator("union", true);
var intersect = createSetOperator("intersect", false);
var intersectAll = createSetOperator("intersect", true);
var except = createSetOperator("except", false);
var exceptAll = createSetOperator("except", true);
// node_modules/drizzle-orm/pg-core/query-builders/query-builder.js
var QueryBuilder = class {
	static [entityKind] = "PgQueryBuilder";
	dialect;
	dialectConfig;
	constructor(dialect) {
		this.dialect = is(dialect, PgDialect) ? dialect : void 0;
		this.dialectConfig = is(dialect, PgDialect) ? void 0 : dialect;
	}
	$with = (alias, selection) => {
		const queryBuilder = this;
		const as = (qb) => {
			if (typeof qb === "function") qb = qb(queryBuilder);
			return new Proxy(new WithSubquery(qb.getSQL(), selection ?? ("getSelectedFields" in qb ? qb.getSelectedFields() ?? {} : {}), alias, true), new SelectionProxyHandler({
				alias,
				sqlAliasedBehavior: "alias",
				sqlBehavior: "error"
			}));
		};
		return { as };
	};
	with(...queries) {
		const self = this;
		function select(fields) {
			return new PgSelectBuilder({
				fields: fields ?? void 0,
				session: void 0,
				dialect: self.getDialect(),
				withList: queries
			});
		}
		function selectDistinct(fields) {
			return new PgSelectBuilder({
				fields: fields ?? void 0,
				session: void 0,
				dialect: self.getDialect(),
				distinct: true
			});
		}
		function selectDistinctOn(on, fields) {
			return new PgSelectBuilder({
				fields: fields ?? void 0,
				session: void 0,
				dialect: self.getDialect(),
				distinct: { on }
			});
		}
		return {
			select,
			selectDistinct,
			selectDistinctOn
		};
	}
	select(fields) {
		return new PgSelectBuilder({
			fields: fields ?? void 0,
			session: void 0,
			dialect: this.getDialect()
		});
	}
	selectDistinct(fields) {
		return new PgSelectBuilder({
			fields: fields ?? void 0,
			session: void 0,
			dialect: this.getDialect(),
			distinct: true
		});
	}
	selectDistinctOn(on, fields) {
		return new PgSelectBuilder({
			fields: fields ?? void 0,
			session: void 0,
			dialect: this.getDialect(),
			distinct: { on }
		});
	}
	getDialect() {
		if (!this.dialect) this.dialect = new PgDialect(this.dialectConfig);
		return this.dialect;
	}
};
// node_modules/drizzle-orm/pg-core/utils.js
function extractUsedTable(table) {
	if (is(table, PgTable)) return [table[Schema] ? `${table[Schema]}.${table[Table.Symbol.BaseName]}` : table[Table.Symbol.BaseName]];
	if (is(table, Subquery)) return table._.usedTables ?? [];
	if (is(table, SQL)) return table.usedTables ?? [];
	return [];
}
// node_modules/drizzle-orm/pg-core/query-builders/delete.js
var PgDeleteBase = class extends QueryPromise {
	constructor(table, session, dialect, withList) {
		super();
		this.session = session;
		this.dialect = dialect;
		this.config = {
			table,
			withList
		};
	}
	static [entityKind] = "PgDelete";
	config;
	cacheConfig;
	/**
	* Adds a `where` clause to the query.
	*
	* Calling this method will delete only those rows that fulfill a specified condition.
	*
	* See docs: {@link https://orm.drizzle.team/docs/delete}
	*
	* @param where the `where` clause.
	*
	* @example
	* You can use conditional operators and `sql function` to filter the rows to be deleted.
	*
	* ```ts
	* // Delete all cars with green color
	* await db.delete(cars).where(eq(cars.color, 'green'));
	* // or
	* await db.delete(cars).where(sql`${cars.color} = 'green'`)
	* ```
	*
	* You can logically combine conditional operators with `and()` and `or()` operators:
	*
	* ```ts
	* // Delete all BMW cars with a green color
	* await db.delete(cars).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
	*
	* // Delete all cars with the green or blue color
	* await db.delete(cars).where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
	* ```
	*/
	where(where) {
		this.config.where = where;
		return this;
	}
	returning(fields = this.config.table[Table.Symbol.Columns]) {
		this.config.returningFields = fields;
		this.config.returning = orderSelectedFields(fields);
		return this;
	}
	/** @internal */
	getSQL() {
		return this.dialect.buildDeleteQuery(this.config);
	}
	toSQL() {
		const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
		return rest;
	}
	/** @internal */
	_prepare(name) {
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			return this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), this.config.returning, name, true, void 0, {
				type: "delete",
				tables: extractUsedTable(this.config.table)
			}, this.cacheConfig);
		});
	}
	prepare(name) {
		return this._prepare(name);
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	execute = (placeholderValues) => {
		return tracer.startActiveSpan("drizzle.operation", () => {
			return this._prepare().execute(placeholderValues, this.authToken);
		});
	};
	/** @internal */
	getSelectedFields() {
		return this.config.returningFields ? new Proxy(this.config.returningFields, new SelectionProxyHandler({
			alias: getTableName(this.config.table),
			sqlAliasedBehavior: "alias",
			sqlBehavior: "error"
		})) : void 0;
	}
	$dynamic() {
		return this;
	}
};
// node_modules/drizzle-orm/pg-core/query-builders/insert.js
var PgInsertBuilder = class {
	constructor(table, session, dialect, withList, overridingSystemValue_) {
		this.table = table;
		this.session = session;
		this.dialect = dialect;
		this.withList = withList;
		this.overridingSystemValue_ = overridingSystemValue_;
	}
	static [entityKind] = "PgInsertBuilder";
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	overridingSystemValue() {
		this.overridingSystemValue_ = true;
		return this;
	}
	values(values) {
		values = Array.isArray(values) ? values : [values];
		if (values.length === 0) throw new Error("values() must be called with at least one value");
		const mappedValues = values.map((entry) => {
			const result = {};
			const cols = this.table[Table.Symbol.Columns];
			for (const colKey of Object.keys(entry)) {
				const colValue = entry[colKey];
				result[colKey] = is(colValue, SQL) ? colValue : new Param(colValue, cols[colKey]);
			}
			return result;
		});
		return new PgInsertBase(this.table, mappedValues, this.session, this.dialect, this.withList, false, this.overridingSystemValue_).setToken(this.authToken);
	}
	select(selectQuery) {
		const select = typeof selectQuery === "function" ? selectQuery(new QueryBuilder()) : selectQuery;
		if (!is(select, SQL) && !haveSameKeys(this.table[Columns], select._.selectedFields)) throw new Error("Insert select error: selected fields are not the same or are in a different order compared to the table definition");
		return new PgInsertBase(this.table, select, this.session, this.dialect, this.withList, true);
	}
};
var PgInsertBase = class extends QueryPromise {
	constructor(table, values, session, dialect, withList, select, overridingSystemValue_) {
		super();
		this.session = session;
		this.dialect = dialect;
		this.config = {
			table,
			values,
			withList,
			select,
			overridingSystemValue_
		};
	}
	static [entityKind] = "PgInsert";
	config;
	cacheConfig;
	returning(fields = this.config.table[Table.Symbol.Columns]) {
		this.config.returningFields = fields;
		this.config.returning = orderSelectedFields(fields);
		return this;
	}
	/**
	* Adds an `on conflict do nothing` clause to the query.
	*
	* Calling this method simply avoids inserting a row as its alternative action.
	*
	* See docs: {@link https://orm.drizzle.team/docs/insert#on-conflict-do-nothing}
	*
	* @param config The `target` and `where` clauses.
	*
	* @example
	* ```ts
	* // Insert one row and cancel the insert if there's a conflict
	* await db.insert(cars)
	*   .values({ id: 1, brand: 'BMW' })
	*   .onConflictDoNothing();
	*
	* // Explicitly specify conflict target
	* await db.insert(cars)
	*   .values({ id: 1, brand: 'BMW' })
	*   .onConflictDoNothing({ target: cars.id });
	* ```
	*/
	onConflictDoNothing(config = {}) {
		if (config.target === void 0) this.config.onConflict = sql`do nothing`;
		else {
			let targetColumn = "";
			targetColumn = Array.isArray(config.target) ? config.target.map((it) => this.dialect.escapeName(this.dialect.casing.getColumnCasing(it))).join(",") : this.dialect.escapeName(this.dialect.casing.getColumnCasing(config.target));
			const whereSql = config.where ? sql` where ${config.where}` : void 0;
			this.config.onConflict = sql`(${sql.raw(targetColumn)})${whereSql} do nothing`;
		}
		return this;
	}
	/**
	* Adds an `on conflict do update` clause to the query.
	*
	* Calling this method will update the existing row that conflicts with the row proposed for insertion as its alternative action.
	*
	* See docs: {@link https://orm.drizzle.team/docs/insert#upserts-and-conflicts}
	*
	* @param config The `target`, `set` and `where` clauses.
	*
	* @example
	* ```ts
	* // Update the row if there's a conflict
	* await db.insert(cars)
	*   .values({ id: 1, brand: 'BMW' })
	*   .onConflictDoUpdate({
	*     target: cars.id,
	*     set: { brand: 'Porsche' }
	*   });
	*
	* // Upsert with 'where' clause
	* await db.insert(cars)
	*   .values({ id: 1, brand: 'BMW' })
	*   .onConflictDoUpdate({
	*     target: cars.id,
	*     set: { brand: 'newBMW' },
	*     targetWhere: sql`${cars.createdAt} > '2023-01-01'::date`,
	*   });
	* ```
	*/
	onConflictDoUpdate(config) {
		if (config.where && (config.targetWhere || config.setWhere)) throw new Error("You cannot use both \"where\" and \"targetWhere\"/\"setWhere\" at the same time - \"where\" is deprecated, use \"targetWhere\" or \"setWhere\" instead.");
		const whereSql = config.where ? sql` where ${config.where}` : void 0;
		const targetWhereSql = config.targetWhere ? sql` where ${config.targetWhere}` : void 0;
		const setWhereSql = config.setWhere ? sql` where ${config.setWhere}` : void 0;
		const setSql = this.dialect.buildUpdateSet(this.config.table, mapUpdateSet(this.config.table, config.set));
		let targetColumn = "";
		targetColumn = Array.isArray(config.target) ? config.target.map((it) => this.dialect.escapeName(this.dialect.casing.getColumnCasing(it))).join(",") : this.dialect.escapeName(this.dialect.casing.getColumnCasing(config.target));
		this.config.onConflict = sql`(${sql.raw(targetColumn)})${targetWhereSql} do update set ${setSql}${whereSql}${setWhereSql}`;
		return this;
	}
	/** @internal */
	getSQL() {
		return this.dialect.buildInsertQuery(this.config);
	}
	toSQL() {
		const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
		return rest;
	}
	/** @internal */
	_prepare(name) {
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			return this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), this.config.returning, name, true, void 0, {
				type: "insert",
				tables: extractUsedTable(this.config.table)
			}, this.cacheConfig);
		});
	}
	prepare(name) {
		return this._prepare(name);
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	execute = (placeholderValues) => {
		return tracer.startActiveSpan("drizzle.operation", () => {
			return this._prepare().execute(placeholderValues, this.authToken);
		});
	};
	/** @internal */
	getSelectedFields() {
		return this.config.returningFields ? new Proxy(this.config.returningFields, new SelectionProxyHandler({
			alias: getTableName(this.config.table),
			sqlAliasedBehavior: "alias",
			sqlBehavior: "error"
		})) : void 0;
	}
	$dynamic() {
		return this;
	}
};
// node_modules/drizzle-orm/pg-core/query-builders/refresh-materialized-view.js
var PgRefreshMaterializedView = class extends QueryPromise {
	constructor(view, session, dialect) {
		super();
		this.session = session;
		this.dialect = dialect;
		this.config = { view };
	}
	static [entityKind] = "PgRefreshMaterializedView";
	config;
	concurrently() {
		if (this.config.withNoData !== void 0) throw new Error("Cannot use concurrently and withNoData together");
		this.config.concurrently = true;
		return this;
	}
	withNoData() {
		if (this.config.concurrently !== void 0) throw new Error("Cannot use concurrently and withNoData together");
		this.config.withNoData = true;
		return this;
	}
	/** @internal */
	getSQL() {
		return this.dialect.buildRefreshMaterializedViewQuery(this.config);
	}
	toSQL() {
		const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
		return rest;
	}
	/** @internal */
	_prepare(name) {
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			return this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), void 0, name, true);
		});
	}
	prepare(name) {
		return this._prepare(name);
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	execute = (placeholderValues) => {
		return tracer.startActiveSpan("drizzle.operation", () => {
			return this._prepare().execute(placeholderValues, this.authToken);
		});
	};
};
// node_modules/drizzle-orm/pg-core/query-builders/update.js
var PgUpdateBuilder = class {
	constructor(table, session, dialect, withList) {
		this.table = table;
		this.session = session;
		this.dialect = dialect;
		this.withList = withList;
	}
	static [entityKind] = "PgUpdateBuilder";
	authToken;
	setToken(token) {
		this.authToken = token;
		return this;
	}
	set(values) {
		return new PgUpdateBase(this.table, mapUpdateSet(this.table, values), this.session, this.dialect, this.withList).setToken(this.authToken);
	}
};
var PgUpdateBase = class extends QueryPromise {
	constructor(table, set, session, dialect, withList) {
		super();
		this.session = session;
		this.dialect = dialect;
		this.config = {
			set,
			table,
			withList,
			joins: []
		};
		this.tableName = getTableLikeName(table);
		this.joinsNotNullableMap = typeof this.tableName === "string" ? { [this.tableName]: true } : {};
	}
	static [entityKind] = "PgUpdate";
	config;
	tableName;
	joinsNotNullableMap;
	cacheConfig;
	from(source) {
		const src = source;
		const tableName = getTableLikeName(src);
		if (typeof tableName === "string") this.joinsNotNullableMap[tableName] = true;
		this.config.from = src;
		return this;
	}
	getTableLikeFields(table) {
		if (is(table, PgTable)) return table[Table.Symbol.Columns];
		else if (is(table, Subquery)) return table._.selectedFields;
		return table[ViewBaseConfig].selectedFields;
	}
	createJoin(joinType) {
		return (table, on) => {
			const tableName = getTableLikeName(table);
			if (typeof tableName === "string" && this.config.joins.some((join) => join.alias === tableName)) throw new Error(`Alias "${tableName}" is already used in this query`);
			if (typeof on === "function") {
				const from = this.config.from && !is(this.config.from, SQL) ? this.getTableLikeFields(this.config.from) : void 0;
				on = on(new Proxy(this.config.table[Table.Symbol.Columns], new SelectionProxyHandler({
					sqlAliasedBehavior: "sql",
					sqlBehavior: "sql"
				})), from && new Proxy(from, new SelectionProxyHandler({
					sqlAliasedBehavior: "sql",
					sqlBehavior: "sql"
				})));
			}
			this.config.joins.push({
				on,
				table,
				joinType,
				alias: tableName
			});
			if (typeof tableName === "string") switch (joinType) {
				case "left":
					this.joinsNotNullableMap[tableName] = false;
					break;
				case "right":
					this.joinsNotNullableMap = Object.fromEntries(Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false]));
					this.joinsNotNullableMap[tableName] = true;
					break;
				case "inner":
					this.joinsNotNullableMap[tableName] = true;
					break;
				case "full":
					this.joinsNotNullableMap = Object.fromEntries(Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false]));
					this.joinsNotNullableMap[tableName] = false;
			}
			return this;
		};
	}
	leftJoin = this.createJoin("left");
	rightJoin = this.createJoin("right");
	innerJoin = this.createJoin("inner");
	fullJoin = this.createJoin("full");
	/**
	* Adds a 'where' clause to the query.
	*
	* Calling this method will update only those rows that fulfill a specified condition.
	*
	* See docs: {@link https://orm.drizzle.team/docs/update}
	*
	* @param where the 'where' clause.
	*
	* @example
	* You can use conditional operators and `sql function` to filter the rows to be updated.
	*
	* ```ts
	* // Update all cars with green color
	* await db.update(cars).set({ color: 'red' })
	*   .where(eq(cars.color, 'green'));
	* // or
	* await db.update(cars).set({ color: 'red' })
	*   .where(sql`${cars.color} = 'green'`)
	* ```
	*
	* You can logically combine conditional operators with `and()` and `or()` operators:
	*
	* ```ts
	* // Update all BMW cars with a green color
	* await db.update(cars).set({ color: 'red' })
	*   .where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
	*
	* // Update all cars with the green or blue color
	* await db.update(cars).set({ color: 'red' })
	*   .where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
	* ```
	*/
	where(where) {
		this.config.where = where;
		return this;
	}
	returning(fields) {
		if (!fields) {
			fields = Object.assign({}, this.config.table[Table.Symbol.Columns]);
			if (this.config.from) {
				const tableName = getTableLikeName(this.config.from);
				if (typeof tableName === "string" && this.config.from && !is(this.config.from, SQL)) {
					const fromFields = this.getTableLikeFields(this.config.from);
					fields[tableName] = fromFields;
				}
				for (const join of this.config.joins) {
					const tableName2 = getTableLikeName(join.table);
					if (typeof tableName2 === "string" && !is(join.table, SQL)) {
						const fromFields = this.getTableLikeFields(join.table);
						fields[tableName2] = fromFields;
					}
				}
			}
		}
		this.config.returningFields = fields;
		this.config.returning = orderSelectedFields(fields);
		return this;
	}
	/** @internal */
	getSQL() {
		return this.dialect.buildUpdateQuery(this.config);
	}
	toSQL() {
		const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
		return rest;
	}
	/** @internal */
	_prepare(name) {
		const query = this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), this.config.returning, name, true, void 0, {
			type: "insert",
			tables: extractUsedTable(this.config.table)
		}, this.cacheConfig);
		query.joinsNotNullableMap = this.joinsNotNullableMap;
		return query;
	}
	prepare(name) {
		return this._prepare(name);
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	execute = (placeholderValues) => {
		return this._prepare().execute(placeholderValues, this.authToken);
	};
	/** @internal */
	getSelectedFields() {
		return this.config.returningFields ? new Proxy(this.config.returningFields, new SelectionProxyHandler({
			alias: getTableName(this.config.table),
			sqlAliasedBehavior: "alias",
			sqlBehavior: "error"
		})) : void 0;
	}
	$dynamic() {
		return this;
	}
};
// node_modules/drizzle-orm/pg-core/query-builders/count.js
var PgCountBuilder = class PgCountBuilder extends SQL {
	constructor(params) {
		super(PgCountBuilder.buildEmbeddedCount(params.source, params.filters).queryChunks);
		this.params = params;
		this.mapWith(Number);
		this.session = params.session;
		this.sql = PgCountBuilder.buildCount(params.source, params.filters);
	}
	sql;
	token;
	static [entityKind] = "PgCountBuilder";
	[Symbol.toStringTag] = "PgCountBuilder";
	session;
	static buildEmbeddedCount(source, filters) {
		return sql`(select count(*) from ${source}${sql.raw(" where ").if(filters)}${filters})`;
	}
	static buildCount(source, filters) {
		return sql`select count(*) as count from ${source}${sql.raw(" where ").if(filters)}${filters};`;
	}
	/** @intrnal */
	setToken(token) {
		this.token = token;
		return this;
	}
	then(onfulfilled, onrejected) {
		return Promise.resolve(this.session.count(this.sql, this.token)).then(onfulfilled, onrejected);
	}
	catch(onRejected) {
		return this.then(void 0, onRejected);
	}
	finally(onFinally) {
		return this.then((value) => {
			onFinally?.();
			return value;
		}, (reason) => {
			onFinally?.();
			throw reason;
		});
	}
};
// node_modules/drizzle-orm/pg-core/query-builders/query.js
var RelationalQueryBuilder = class {
	constructor(fullSchema, schema, tableNamesMap, table, tableConfig, dialect, session) {
		this.fullSchema = fullSchema;
		this.schema = schema;
		this.tableNamesMap = tableNamesMap;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
	}
	static [entityKind] = "PgRelationalQueryBuilder";
	findMany(config) {
		return new PgRelationalQuery(this.fullSchema, this.schema, this.tableNamesMap, this.table, this.tableConfig, this.dialect, this.session, config ? config : {}, "many");
	}
	findFirst(config) {
		return new PgRelationalQuery(this.fullSchema, this.schema, this.tableNamesMap, this.table, this.tableConfig, this.dialect, this.session, config ? {
			...config,
			limit: 1
		} : { limit: 1 }, "first");
	}
};
var PgRelationalQuery = class extends QueryPromise {
	constructor(fullSchema, schema, tableNamesMap, table, tableConfig, dialect, session, config, mode) {
		super();
		this.fullSchema = fullSchema;
		this.schema = schema;
		this.tableNamesMap = tableNamesMap;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
		this.config = config;
		this.mode = mode;
	}
	static [entityKind] = "PgRelationalQuery";
	/** @internal */
	_prepare(name) {
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			const { query, builtQuery } = this._toSQL();
			return this.session.prepareQuery(builtQuery, void 0, name, true, (rawRows, mapColumnValue) => {
				const rows = rawRows.map((row) => mapRelationalRow(this.schema, this.tableConfig, row, query.selection, mapColumnValue));
				if (this.mode === "first") return rows[0];
				return rows;
			});
		});
	}
	prepare(name) {
		return this._prepare(name);
	}
	_getQuery() {
		return this.dialect.buildRelationalQueryWithoutPK({
			fullSchema: this.fullSchema,
			schema: this.schema,
			tableNamesMap: this.tableNamesMap,
			table: this.table,
			tableConfig: this.tableConfig,
			queryConfig: this.config,
			tableAlias: this.tableConfig.tsName
		});
	}
	/** @internal */
	getSQL() {
		return this._getQuery().sql;
	}
	_toSQL() {
		const query = this._getQuery();
		return {
			query,
			builtQuery: this.dialect.sqlToQuery(query.sql)
		};
	}
	toSQL() {
		return this._toSQL().builtQuery;
	}
	authToken;
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	execute() {
		return tracer.startActiveSpan("drizzle.operation", () => {
			return this._prepare().execute(void 0, this.authToken);
		});
	}
};
// node_modules/drizzle-orm/pg-core/query-builders/raw.js
var PgRaw = class extends QueryPromise {
	constructor(execute, sql, query, mapBatchResult) {
		super();
		this.execute = execute;
		this.sql = sql;
		this.query = query;
		this.mapBatchResult = mapBatchResult;
	}
	static [entityKind] = "PgRaw";
	/** @internal */
	getSQL() {
		return this.sql;
	}
	getQuery() {
		return this.query;
	}
	mapResult(result, isFromBatch) {
		return isFromBatch ? this.mapBatchResult(result) : result;
	}
	_prepare() {
		return this;
	}
	/** @internal */
	isResponseInArrayMode() {
		return false;
	}
};
// node_modules/drizzle-orm/pg-core/db.js
var PgDatabase = class {
	constructor(dialect, session, schema) {
		this.dialect = dialect;
		this.session = session;
		this._ = schema ? {
			schema: schema.schema,
			fullSchema: schema.fullSchema,
			tableNamesMap: schema.tableNamesMap,
			session
		} : {
			schema: void 0,
			fullSchema: {},
			tableNamesMap: {},
			session
		};
		this.query = {};
		if (this._.schema) for (const [tableName, columns] of Object.entries(this._.schema)) this.query[tableName] = new RelationalQueryBuilder(schema.fullSchema, this._.schema, this._.tableNamesMap, schema.fullSchema[tableName], columns, dialect, session);
		this.$cache = { invalidate: async (_params) => {} };
	}
	static [entityKind] = "PgDatabase";
	query;
	/**
	* Creates a subquery that defines a temporary named result set as a CTE.
	*
	* It is useful for breaking down complex queries into simpler parts and for reusing the result set in subsequent parts of the query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
	*
	* @param alias The alias for the subquery.
	*
	* Failure to provide an alias will result in a DrizzleTypeError, preventing the subquery from being referenced in other queries.
	*
	* @example
	*
	* ```ts
	* // Create a subquery with alias 'sq' and use it in the select query
	* const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
	*
	* const result = await db.with(sq).select().from(sq);
	* ```
	*
	* To select arbitrary SQL values as fields in a CTE and reference them in other CTEs or in the main query, you need to add aliases to them:
	*
	* ```ts
	* // Select an arbitrary SQL value as a field in a CTE and reference it in the main query
	* const sq = db.$with('sq').as(db.select({
	*   name: sql<string>`upper(${users.name})`.as('name'),
	* })
	* .from(users));
	*
	* const result = await db.with(sq).select({ name: sq.name }).from(sq);
	* ```
	*/
	$with = (alias, selection) => {
		const self = this;
		const as = (qb) => {
			if (typeof qb === "function") qb = qb(new QueryBuilder(self.dialect));
			return new Proxy(new WithSubquery(qb.getSQL(), selection ?? ("getSelectedFields" in qb ? qb.getSelectedFields() ?? {} : {}), alias, true), new SelectionProxyHandler({
				alias,
				sqlAliasedBehavior: "alias",
				sqlBehavior: "error"
			}));
		};
		return { as };
	};
	$count(source, filters) {
		return new PgCountBuilder({
			source,
			filters,
			session: this.session
		});
	}
	$cache;
	/**
	* Incorporates a previously defined CTE (using `$with`) into the main query.
	*
	* This method allows the main query to reference a temporary named result set.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
	*
	* @param queries The CTEs to incorporate into the main query.
	*
	* @example
	*
	* ```ts
	* // Define a subquery 'sq' as a CTE using $with
	* const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
	*
	* // Incorporate the CTE 'sq' into the main query and select from it
	* const result = await db.with(sq).select().from(sq);
	* ```
	*/
	with(...queries) {
		const self = this;
		function select(fields) {
			return new PgSelectBuilder({
				fields: fields ?? void 0,
				session: self.session,
				dialect: self.dialect,
				withList: queries
			});
		}
		function selectDistinct(fields) {
			return new PgSelectBuilder({
				fields: fields ?? void 0,
				session: self.session,
				dialect: self.dialect,
				withList: queries,
				distinct: true
			});
		}
		function selectDistinctOn(on, fields) {
			return new PgSelectBuilder({
				fields: fields ?? void 0,
				session: self.session,
				dialect: self.dialect,
				withList: queries,
				distinct: { on }
			});
		}
		function update(table) {
			return new PgUpdateBuilder(table, self.session, self.dialect, queries);
		}
		function insert(table) {
			return new PgInsertBuilder(table, self.session, self.dialect, queries);
		}
		function delete_(table) {
			return new PgDeleteBase(table, self.session, self.dialect, queries);
		}
		return {
			select,
			selectDistinct,
			selectDistinctOn,
			update,
			insert,
			delete: delete_
		};
	}
	select(fields) {
		return new PgSelectBuilder({
			fields: fields ?? void 0,
			session: this.session,
			dialect: this.dialect
		});
	}
	selectDistinct(fields) {
		return new PgSelectBuilder({
			fields: fields ?? void 0,
			session: this.session,
			dialect: this.dialect,
			distinct: true
		});
	}
	selectDistinctOn(on, fields) {
		return new PgSelectBuilder({
			fields: fields ?? void 0,
			session: this.session,
			dialect: this.dialect,
			distinct: { on }
		});
	}
	/**
	* Creates an update query.
	*
	* Calling this method without `.where()` clause will update all rows in a table. The `.where()` clause specifies which rows should be updated.
	*
	* Use `.set()` method to specify which values to update.
	*
	* See docs: {@link https://orm.drizzle.team/docs/update}
	*
	* @param table The table to update.
	*
	* @example
	*
	* ```ts
	* // Update all rows in the 'cars' table
	* await db.update(cars).set({ color: 'red' });
	*
	* // Update rows with filters and conditions
	* await db.update(cars).set({ color: 'red' }).where(eq(cars.brand, 'BMW'));
	*
	* // Update with returning clause
	* const updatedCar: Car[] = await db.update(cars)
	*   .set({ color: 'red' })
	*   .where(eq(cars.id, 1))
	*   .returning();
	* ```
	*/
	update(table) {
		return new PgUpdateBuilder(table, this.session, this.dialect);
	}
	/**
	* Creates an insert query.
	*
	* Calling this method will create new rows in a table. Use `.values()` method to specify which values to insert.
	*
	* See docs: {@link https://orm.drizzle.team/docs/insert}
	*
	* @param table The table to insert into.
	*
	* @example
	*
	* ```ts
	* // Insert one row
	* await db.insert(cars).values({ brand: 'BMW' });
	*
	* // Insert multiple rows
	* await db.insert(cars).values([{ brand: 'BMW' }, { brand: 'Porsche' }]);
	*
	* // Insert with returning clause
	* const insertedCar: Car[] = await db.insert(cars)
	*   .values({ brand: 'BMW' })
	*   .returning();
	* ```
	*/
	insert(table) {
		return new PgInsertBuilder(table, this.session, this.dialect);
	}
	/**
	* Creates a delete query.
	*
	* Calling this method without `.where()` clause will delete all rows in a table. The `.where()` clause specifies which rows should be deleted.
	*
	* See docs: {@link https://orm.drizzle.team/docs/delete}
	*
	* @param table The table to delete from.
	*
	* @example
	*
	* ```ts
	* // Delete all rows in the 'cars' table
	* await db.delete(cars);
	*
	* // Delete rows with filters and conditions
	* await db.delete(cars).where(eq(cars.color, 'green'));
	*
	* // Delete with returning clause
	* const deletedCar: Car[] = await db.delete(cars)
	*   .where(eq(cars.id, 1))
	*   .returning();
	* ```
	*/
	delete(table) {
		return new PgDeleteBase(table, this.session, this.dialect);
	}
	refreshMaterializedView(view) {
		return new PgRefreshMaterializedView(view, this.session, this.dialect);
	}
	authToken;
	execute(query) {
		const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
		const builtQuery = this.dialect.sqlToQuery(sequel);
		const prepared = this.session.prepareQuery(builtQuery, void 0, void 0, false);
		return new PgRaw(() => prepared.execute(void 0, this.authToken), sequel, builtQuery, (result) => prepared.mapResult(result, true));
	}
	transaction(transaction, config) {
		return this.session.transaction(transaction, config);
	}
};
// node_modules/drizzle-orm/cache/core/cache.js
var Cache = class {
	static [entityKind] = "Cache";
};
var NoopCache = class extends Cache {
	strategy() {
		return "all";
	}
	static [entityKind] = "NoopCache";
	async get(_key) {}
	async put(_hashedQuery, _response, _tables, _config) {}
	async onMutate(_params) {}
};
async function hashQuery(sql, params) {
	const dataToHash = `${sql}-${JSON.stringify(params)}`;
	const data = new TextEncoder().encode(dataToHash);
	const hashBuffer = await crypto.subtle.digest("SHA-256", data);
	return [...new Uint8Array(hashBuffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// node_modules/drizzle-orm/pg-core/session.js
var PgPreparedQuery = class {
	constructor(query, cache, queryMetadata, cacheConfig) {
		this.query = query;
		this.cache = cache;
		this.queryMetadata = queryMetadata;
		this.cacheConfig = cacheConfig;
		if (cache && cache.strategy() === "all" && cacheConfig === void 0) this.cacheConfig = {
			enable: true,
			autoInvalidate: true
		};
		if (!this.cacheConfig?.enable) this.cacheConfig = void 0;
	}
	authToken;
	getQuery() {
		return this.query;
	}
	mapResult(response, _isFromBatch) {
		return response;
	}
	/** @internal */
	setToken(token) {
		this.authToken = token;
		return this;
	}
	static [entityKind] = "PgPreparedQuery";
	/** @internal */
	joinsNotNullableMap;
	/** @internal */
	async queryWithCache(queryString, params, query) {
		if (this.cache === void 0 || is(this.cache, NoopCache) || this.queryMetadata === void 0) try {
			return await query();
		} catch (e) {
			throw new DrizzleQueryError(queryString, params, e);
		}
		if (this.cacheConfig && !this.cacheConfig.enable) try {
			return await query();
		} catch (e) {
			throw new DrizzleQueryError(queryString, params, e);
		}
		if ((this.queryMetadata.type === "insert" || this.queryMetadata.type === "update" || this.queryMetadata.type === "delete") && this.queryMetadata.tables.length > 0) try {
			const [res] = await Promise.all([query(), this.cache.onMutate({ tables: this.queryMetadata.tables })]);
			return res;
		} catch (e) {
			throw new DrizzleQueryError(queryString, params, e);
		}
		if (!this.cacheConfig) try {
			return await query();
		} catch (e) {
			throw new DrizzleQueryError(queryString, params, e);
		}
		if (this.queryMetadata.type === "select") {
			const fromCache = await this.cache.get(this.cacheConfig.tag ?? await hashQuery(queryString, params), this.queryMetadata.tables, this.cacheConfig.tag !== void 0, this.cacheConfig.autoInvalidate);
			if (fromCache === void 0) {
				let result;
				try {
					result = await query();
				} catch (e) {
					throw new DrizzleQueryError(queryString, params, e);
				}
				await this.cache.put(this.cacheConfig.tag ?? await hashQuery(queryString, params), result, this.cacheConfig.autoInvalidate ? this.queryMetadata.tables : [], this.cacheConfig.tag !== void 0, this.cacheConfig.config);
				return result;
			}
			return fromCache;
		}
		try {
			return await query();
		} catch (e) {
			throw new DrizzleQueryError(queryString, params, e);
		}
	}
};
var PgSession = class {
	constructor(dialect) {
		this.dialect = dialect;
	}
	static [entityKind] = "PgSession";
	/** @internal */
	execute(query, token) {
		return tracer.startActiveSpan("drizzle.operation", () => {
			return tracer.startActiveSpan("drizzle.prepareQuery", () => {
				return this.prepareQuery(this.dialect.sqlToQuery(query), void 0, void 0, false);
			}).setToken(token).execute(void 0, token);
		});
	}
	all(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), void 0, void 0, false).all();
	}
	/** @internal */
	async count(sql2, token) {
		const res = await this.execute(sql2, token);
		return Number(res[0]["count"]);
	}
};
var PgTransaction = class extends PgDatabase {
	constructor(dialect, session, schema, nestedIndex = 0) {
		super(dialect, session, schema);
		this.schema = schema;
		this.nestedIndex = nestedIndex;
	}
	static [entityKind] = "PgTransaction";
	rollback() {
		throw new TransactionRollbackError();
	}
	/** @internal */
	getTransactionConfigSQL(config) {
		const chunks = [];
		if (config.isolationLevel) chunks.push(`isolation level ${config.isolationLevel}`);
		if (config.accessMode) chunks.push(config.accessMode);
		if (typeof config.deferrable === "boolean") chunks.push(config.deferrable ? "deferrable" : "not deferrable");
		return sql.raw(chunks.join(" "));
	}
	setTransaction(config) {
		return this.session.execute(sql`set transaction ${this.getTransactionConfigSQL(config)}`);
	}
};
// node_modules/drizzle-orm/postgres-js/session.js
var PostgresJsPreparedQuery = class extends PgPreparedQuery {
	constructor(client, queryString, params, logger, cache, queryMetadata, cacheConfig, fields, _isResponseInArrayMode, prepare, customResultMapper) {
		super({
			sql: queryString,
			params
		}, cache, queryMetadata, cacheConfig);
		this.client = client;
		this.queryString = queryString;
		this.params = params;
		this.logger = logger;
		this.fields = fields;
		this._isResponseInArrayMode = _isResponseInArrayMode;
		this.prepare = prepare;
		this.customResultMapper = customResultMapper;
	}
	static [entityKind] = "PostgresJsPreparedQuery";
	async execute(placeholderValues = {}) {
		return tracer.startActiveSpan("drizzle.execute", async (span) => {
			const params = fillPlaceholders(this.params, placeholderValues);
			span?.setAttributes({
				"drizzle.query.text": this.queryString,
				"drizzle.query.params": JSON.stringify(params)
			});
			this.logger.logQuery(this.queryString, params);
			const { fields, queryString: query, client, joinsNotNullableMap, customResultMapper } = this;
			if (!fields && !customResultMapper) return tracer.startActiveSpan("drizzle.driver.execute", () => {
				return this.queryWithCache(query, params, async () => {
					return await client.unsafe(query, params, { prepare: this.prepare });
				});
			});
			const rows = await tracer.startActiveSpan("drizzle.driver.execute", () => {
				span?.setAttributes({
					"drizzle.query.text": query,
					"drizzle.query.params": JSON.stringify(params)
				});
				return this.queryWithCache(query, params, async () => {
					return await client.unsafe(query, params, { prepare: this.prepare }).values();
				});
			});
			return tracer.startActiveSpan("drizzle.mapResponse", () => {
				return customResultMapper ? customResultMapper(rows) : rows.map((row) => mapResultRow(fields, row, joinsNotNullableMap));
			});
		});
	}
	all(placeholderValues = {}) {
		return tracer.startActiveSpan("drizzle.execute", async (span) => {
			const params = fillPlaceholders(this.params, placeholderValues);
			span?.setAttributes({
				"drizzle.query.text": this.queryString,
				"drizzle.query.params": JSON.stringify(params)
			});
			this.logger.logQuery(this.queryString, params);
			return tracer.startActiveSpan("drizzle.driver.execute", () => {
				span?.setAttributes({
					"drizzle.query.text": this.queryString,
					"drizzle.query.params": JSON.stringify(params)
				});
				return this.queryWithCache(this.queryString, params, async () => {
					return this.client.unsafe(this.queryString, params, { prepare: this.prepare });
				});
			});
		});
	}
	/** @internal */
	isResponseInArrayMode() {
		return this._isResponseInArrayMode;
	}
};
var PostgresJsSession = class PostgresJsSession extends PgSession {
	constructor(client, dialect, schema, options = {}) {
		super(dialect);
		this.client = client;
		this.schema = schema;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
		this.cache = options.cache ?? new NoopCache();
	}
	static [entityKind] = "PostgresJsSession";
	logger;
	cache;
	prepareQuery(query, fields, name, isResponseInArrayMode, customResultMapper, queryMetadata, cacheConfig) {
		return new PostgresJsPreparedQuery(this.client, query.sql, query.params, this.logger, this.cache, queryMetadata, cacheConfig, fields, isResponseInArrayMode, name !== void 0, customResultMapper);
	}
	query(query, params) {
		this.logger.logQuery(query, params);
		return this.client.unsafe(query, params).values();
	}
	queryObjects(query, params) {
		return this.client.unsafe(query, params);
	}
	transaction(transaction, config) {
		return this.client.begin(async (client) => {
			const session = new PostgresJsSession(client, this.dialect, this.schema, this.options);
			const tx = new PostgresJsTransaction(this.dialect, session, this.schema);
			if (config) await tx.setTransaction(config);
			return transaction(tx);
		});
	}
};
var PostgresJsTransaction = class PostgresJsTransaction extends PgTransaction {
	constructor(dialect, session, schema, nestedIndex = 0) {
		super(dialect, session, schema, nestedIndex);
		this.session = session;
	}
	static [entityKind] = "PostgresJsTransaction";
	transaction(transaction) {
		return this.session.client.savepoint((client) => {
			const session = new PostgresJsSession(client, this.dialect, this.schema, this.session.options);
			return transaction(new PostgresJsTransaction(this.dialect, session, this.schema));
		});
	}
};
// node_modules/drizzle-orm/postgres-js/driver.js
var PostgresJsDatabase = class extends PgDatabase {
	static [entityKind] = "PostgresJsDatabase";
};
function construct(client, config = {}) {
	const transparentParser = (val) => val;
	for (const type of [
		"1184",
		"1082",
		"1083",
		"1114",
		"1182",
		"1185",
		"1115",
		"1231"
	]) {
		client.options.parsers[type] = transparentParser;
		client.options.serializers[type] = transparentParser;
	}
	client.options.serializers["114"] = transparentParser;
	client.options.serializers["3802"] = transparentParser;
	const dialect = new PgDialect({ casing: config.casing });
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	let schema;
	if (config.schema) {
		const tablesConfig = extractTablesRelationalConfig(config.schema, createTableRelationsHelpers);
		schema = {
			fullSchema: config.schema,
			schema: tablesConfig.tables,
			tableNamesMap: tablesConfig.tableNamesMap
		};
	}
	const db = new PostgresJsDatabase(dialect, new PostgresJsSession(client, dialect, schema, {
		logger,
		cache: config.cache
	}), schema);
	db.$client = client;
	db.$cache = config.cache;
	if (db.$cache) db.$cache["invalidate"] = config.cache?.onMutate;
	return db;
}
function drizzle(...params) {
	if (typeof params[0] === "string") return construct(src_default(params[0]), params[1]);
	if (isConfig(params[0])) {
		const { connection, client, ...drizzleConfig } = params[0];
		if (client) return construct(client, drizzleConfig);
		if (typeof connection === "object" && connection.url !== void 0) {
			const { url, ...config } = connection;
			return construct(src_default(url, config), drizzleConfig);
		}
		return construct(src_default(connection), drizzleConfig);
	}
	return construct(params[0], params[1]);
}
((drizzle2) => {
	function mock(config) {
		return construct({ options: {
			parsers: {},
			serializers: {}
		} }, config);
	}
	drizzle2.mock = mock;
})(drizzle || (drizzle = {}));
export { boolean$1 as boolean, check, drizzle, index, integer$1 as integer, pgTable, primaryKey, relations, smallint, src_default, text$2 as text, timestamp$1 as timestamp, unionAll, uniqueIndex, uuid };
