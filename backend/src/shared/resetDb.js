const fs = require('fs');
const path = require('path');

const dbFile = path.join(__dirname, '../../storage/db.json');
const seedFile = path.join(__dirname, '../../storage/seed.json');

fs.copyFileSync(seedFile, dbFile);
console.log('Databaza u rikthye ne gjendjen fillestare.');
