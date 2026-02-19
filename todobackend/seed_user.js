const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
    try {
        // Check if TestFriend already exists
        db.query('SELECT * FROM user WHERE username = ?', ['TestFriend'], async (err, results) => {
            if (results.length > 0) {
                console.log('TestFriend already exists');
                db.end();
                return;
            }

            const password = await bcrypt.hash('password123', 10);
            const query = 'INSERT INTO user (username, password) VALUES (?, ?)';
            db.query(query, ['TestFriend', password], (err, res) => {
                if (err) console.error(err);
                else console.log('Inserted User: TestFriend (password: password123)');
                db.end();
            });
        });
    } catch (e) {
        console.error(e);
        db.end();
    }
}
seed();
