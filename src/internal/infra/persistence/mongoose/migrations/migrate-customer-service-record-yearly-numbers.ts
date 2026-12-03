import { AnyBulkWriteOperation, Collection, Document } from 'mongodb';

import { formatCustomerServiceRecordServiceNumber } from '@domain/entities';

import {
  connectMigrationMongo,
  createMigrationLogger,
  loadMigrationEnv,
  parseMigrationMode,
} from './shared/mongoose-migration.utils';

const RECORDS = 'customer_service_records';
const COUNTERS = 'internal_sequence_counters';
const LEGACY_YEAR = 2026;
const LEGACY_INDEX = 'service_number_1';
const YEARLY_INDEX = 'service_number_year_1_service_number_1';
const DISPLAY_INDEX = 'service_number_display_1';
const COUNTER_KEY = `customer_service_records:${LEGACY_YEAR}`;

interface RecordDocument extends Document {
  service_number?: unknown;
  service_number_year?: unknown;
  service_number_display?: unknown;
}

interface CounterDocument extends Document {
  key: string;
  current_value: number;
}

interface Scan {
  total: number;
  pending: number;
  maximum2026: number;
}

function expectedYear(record: RecordDocument): number {
  const year = record.service_number_year ?? LEGACY_YEAR;
  if (!Number.isInteger(year) || Number(year) < 1000 || Number(year) > 9999)
    throw new Error(`Invalid service_number_year for record ${record._id}`);
  return Number(year);
}

function expectedNumber(record: RecordDocument): number {
  const number = record.service_number;
  if (typeof number !== 'number' || !Number.isSafeInteger(number) || number < 1)
    throw new Error(`Invalid service_number for record ${record._id}`);
  return number;
}

async function scan(records: Collection<RecordDocument>): Promise<Scan> {
  let total = 0;
  let pending = 0;
  let maximum2026 = 0;
  const seen = new Set<string>();
  for await (const record of records.find(
    {},
    {
      projection: {
        service_number: 1,
        service_number_year: 1,
        service_number_display: 1,
      },
    },
  )) {
    total += 1;
    const year = expectedYear(record);
    const number = expectedNumber(record);
    const pair = `${year}:${number}`;
    if (seen.has(pair)) throw new Error(`Duplicate yearly number ${pair}`);
    seen.add(pair);
    if (year === LEGACY_YEAR) maximum2026 = Math.max(maximum2026, number);
    if (
      record.service_number_year !== year ||
      record.service_number_display !==
        formatCustomerServiceRecordServiceNumber(number, year)
    )
      pending += 1;
  }
  return { total, pending, maximum2026 };
}

async function materialize(
  records: Collection<RecordDocument>,
): Promise<number> {
  let updated = 0;
  let operations: AnyBulkWriteOperation<RecordDocument>[] = [];
  for await (const record of records.find(
    {},
    {
      projection: {
        service_number: 1,
        service_number_year: 1,
        service_number_display: 1,
      },
    },
  )) {
    const year = expectedYear(record);
    const display = formatCustomerServiceRecordServiceNumber(
      expectedNumber(record),
      year,
    );
    if (
      record.service_number_year === year &&
      record.service_number_display === display
    )
      continue;
    operations.push({
      updateOne: {
        filter: { _id: record._id },
        update: {
          $set: { service_number_year: year, service_number_display: display },
        },
      },
    });
    if (operations.length === 500) {
      await records.bulkWrite(operations, { ordered: true });
      updated += operations.length;
      operations = [];
    }
  }
  if (operations.length) {
    await records.bulkWrite(operations, { ordered: true });
    updated += operations.length;
  }
  return updated;
}

async function bootstrap(): Promise<void> {
  const mode = parseMigrationMode(process.argv.slice(2));
  const logger = createMigrationLogger();
  const connection = await connectMigrationMongo(loadMigrationEnv());
  try {
    const records = connection.db!.collection<RecordDocument>(RECORDS);
    const counters = connection.db!.collection<CounterDocument>(COUNTERS);
    const before = await scan(records);
    const indexes = await records.indexes();
    const legacyIndex = indexes.find((index) => index.name === LEGACY_INDEX);
    const yearlyIndex = indexes.find((index) => index.name === YEARLY_INDEX);
    const displayIndex = indexes.find((index) => index.name === DISPLAY_INDEX);
    const counter = await counters.findOne({ key: COUNTER_KEY });
    if (legacyIndex && legacyIndex.unique !== true)
      throw new Error('Legacy service_number index is not unique.');
    if (yearlyIndex && yearlyIndex.unique !== true)
      throw new Error('Yearly service number index is not unique.');
    if (displayIndex && displayIndex.unique !== true)
      throw new Error('Service number display index is not unique.');
    logger.info(`Mode: ${mode}`);
    logger.info(`Records total (including soft deleted): ${before.total}`);
    logger.info(`Records pending: ${before.pending}`);
    logger.info(`Maximum 2026 service number: ${before.maximum2026}`);
    logger.info(
      `Current yearly counter: ${counter?.current_value ?? 'missing'}`,
    );
    logger.info(`Legacy unique index: ${Boolean(legacyIndex)}`);
    logger.info(`Yearly unique index: ${Boolean(yearlyIndex)}`);
    logger.info(`Display unique index: ${Boolean(displayIndex)}`);
    if (mode === 'dry-run') {
      logger.info('Dry run finished without writes.');
      return;
    }

    const updated = await materialize(records);
    // Keep the new counter at least as high as every historical folio.
    await counters.updateOne(
      { key: COUNTER_KEY },
      {
        $max: { current_value: before.maximum2026 },
        $setOnInsert: { key: COUNTER_KEY },
      },
      { upsert: true },
    );
    if (!yearlyIndex)
      await records.createIndex(
        { service_number_year: 1, service_number: 1 },
        { name: YEARLY_INDEX, unique: true },
      );
    if (!displayIndex)
      await records.createIndex(
        { service_number_display: 1 },
        { name: DISPLAY_INDEX, unique: true },
      );
    if (legacyIndex) await records.dropIndex(LEGACY_INDEX);

    const after = await scan(records);
    const finalIndexes = await records.indexes();
    const finalCounter = await counters.findOne({ key: COUNTER_KEY });
    if (
      after.pending !== 0 ||
      after.total !== before.total ||
      !finalCounter ||
      finalCounter.current_value < after.maximum2026 ||
      !finalIndexes.some(
        (index) => index.name === YEARLY_INDEX && index.unique === true,
      ) ||
      !finalIndexes.some(
        (index) => index.name === DISPLAY_INDEX && index.unique === true,
      ) ||
      finalIndexes.some((index) => index.name === LEGACY_INDEX)
    )
      throw new Error('Post-migration integrity check failed.');
    logger.info(`Records updated: ${updated}`);
    logger.info('Integrity check: OK');
    logger.info('Result: SUCCESS');
  } finally {
    await connection.close();
    logger.info('MongoDB connection closed.');
  }
}

void bootstrap();
