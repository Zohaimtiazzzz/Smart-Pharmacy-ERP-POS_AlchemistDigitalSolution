require('dotenv').config();
const fs = require('fs');
const {pool} = require('./db');

(async()=>{
  try {
    let sql=fs.readFileSync('./operations_migration.sql','utf8').replace(/^\uFEFF/,'');
    const statements=sql.split(';').map(s=>s.trim()).filter(Boolean);
    console.log('SQL statements found:',statements.length);

    for(let i=0;i<statements.length;i++){
      try {
        await pool.query(statements[i]);
        console.log('OK:',i+1);
      } catch(e) {
        console.log('FAILED STATEMENT:',i+1);
        console.log(e.message);
        console.log(statements[i].slice(0,500));
        break;
      }
    }
  } catch(e) {
    console.log('ERROR:',e.message);
  } finally {
    await pool.end();
  }
})();
