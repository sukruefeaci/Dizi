import { db } from "../src/db";
import { tablolariKur } from "../src/db/kurulum";

tablolariKur(db)
  .then(() => {
    console.log("Veritabanı tabloları hazır.");
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
