import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isVersionId } from '../src/versions.js';

const FORMAT_VERSION = 1;
const SCHEMAS_DIR = new URL('../data/schemas/', import.meta.url);

const errors = [];
const check = (ok, message) => ok || errors.push(message);
const isString = (value) => typeof value === 'string';
const isStringArray = (value) => Array.isArray(value) && value.every(isString);

const validateSchema = (schema) => {
  check(schema?.formatVersion === FORMAT_VERSION, `schema.formatVersion must be ${FORMAT_VERSION}, got ${JSON.stringify(schema?.formatVersion)}`);
  check(isStringArray(schema?.migrations), 'schema.migrations must be an array of strings');
  if (!Array.isArray(schema?.tables) || schema.tables.length === 0) {
    errors.push('schema.tables must be a non-empty array');
    return;
  }

  const tableNames = new Set(schema.tables.map((t) => t?.name));
  check(tableNames.size === schema.tables.length, 'table names must be unique');

  for (const [i, table] of schema.tables.entries()) {
    const at = `tables[${i}]${isString(table?.name) ? ` (${table.name})` : ''}`;
    check(isString(table?.name) && table.name !== '', `${at}.name must be a non-empty string`);
    check(typeof table?.withoutRowid === 'boolean', `${at}.withoutRowid must be a boolean`);

    const columns = Array.isArray(table?.columns) ? table.columns : [];
    check(columns.length > 0, `${at}.columns must be a non-empty array`);
    for (const [j, c] of columns.entries()) {
      const col = `${at}.columns[${j}]`;
      check(isString(c?.name) && c.name !== '', `${col}.name must be a non-empty string`);
      check(isString(c?.type), `${col}.type must be a string`);
      check(typeof c?.notNull === 'boolean', `${col}.notNull must be a boolean`);
      check(c?.default === null || isString(c?.default), `${col}.default must be a string or null`);
      check(Number.isInteger(c?.pk) && c.pk >= 0, `${col}.pk must be an integer >= 0`);
    }
    const columnNames = new Set(columns.map((c) => c?.name));

    check(Array.isArray(table?.foreignKeys), `${at}.foreignKeys must be an array`);
    for (const [j, fk] of (table?.foreignKeys ?? []).entries()) {
      const key = `${at}.foreignKeys[${j}]`;
      check(columnNames.has(fk?.from), `${key}.from must be a column of this table`);
      check(tableNames.has(fk?.table), `${key}.table must be a table in the schema`);
      check(fk?.to === null || isString(fk?.to), `${key}.to must be a string or null`);
    }

    check(Array.isArray(table?.indexes), `${at}.indexes must be an array`);
    for (const [j, index] of (table?.indexes ?? []).entries()) {
      const idx = `${at}.indexes[${j}]`;
      check(isString(index?.name) && index.name !== '', `${idx}.name must be a non-empty string`);
      check(typeof index?.unique === 'boolean', `${idx}.unique must be a boolean`);
      check(isStringArray(index?.columns) && index.columns.length > 0, `${idx}.columns must be a non-empty array of strings`);
    }
  }
};

const [payloadFile] = process.argv.slice(2);
if (!payloadFile) throw new Error('Usage: node scripts/ingest-schema.mjs <payload.json>');

const { version, commit, date, schema } = JSON.parse(readFileSync(payloadFile, 'utf8'));
check(isVersionId(version), `version must be "main" or vX.Y.Z, got ${JSON.stringify(version)}`);
check(/^[0-9a-f]{7,40}$/.test(commit ?? ''), `commit must be a git SHA, got ${JSON.stringify(commit)}`);
check(/^\d{4}-\d{2}-\d{2}$/.test(date ?? ''), `date must be YYYY-MM-DD, got ${JSON.stringify(date)}`);
validateSchema(schema);

if (errors.length > 0) {
  console.error(`Rejected payload:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

mkdirSync(SCHEMAS_DIR, { recursive: true });
writeFileSync(
  new URL(`${version}.json`, SCHEMAS_DIR),
  `${JSON.stringify({ id: version, commit: commit.slice(0, 7), date, ...schema }, null, 2)}\n`
);
console.log(`Wrote ${version} (${schema.tables.length} tables, ${schema.migrations.length} migrations)`);
