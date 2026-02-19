const db = require("./db");

db.query('SELECT * FROM user', (err, results) => {
    if (err) {
        console.error('Error fetching users:', err);
    } else {
        console.log('Users in DB:', results);
    }
    db.end();
});
