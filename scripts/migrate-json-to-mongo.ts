import 'dotenv/config';
import { migrateJsonToMongo } from '../server/db.js';

async function main() {
  const result = await migrateJsonToMongo();
  console.log(
    `[migrate] Synced sunflora_db (${result.dbName}) — products=${result.products}, categories=${result.categories}, orders=${result.migratedOrders}, payments=${result.payments}, inventory=${result.inventory}, coupons=${result.coupons}, deliverySlots=${result.deliverySlots}, contacts=${result.contacts}, reviews=${result.reviews}.`
  );
}

main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(
    `[migrate] Failed: ${msg.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://***:***@')}`
  );
  process.exit(1);
});
