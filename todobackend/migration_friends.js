const db = require("./db");

const createFriendsTableQuery = `
  CREATE TABLE IF NOT EXISTS friends (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id_1 INT NOT NULL,
    user_id_2 INT NOT NULL,
    status ENUM('pending', 'accepted') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id_1) REFERENCES user(user_id),
    FOREIGN KEY (user_id_2) REFERENCES user(user_id)
  );
`;

db.query(createFriendsTableQuery, (err, results) => {
    if (err) {
        console.error('Error creating friends table:', err);
    } else {
        console.log('Friends table created or already exists');
    }
    db.end();
});
