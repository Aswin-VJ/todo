const db = require("./db");

const createTodoTableQuery = `
  CREATE TABLE IF NOT EXISTS todoData (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(600),
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  );
`;

db.query(createTodoTableQuery , (err, results) => {
    if(err){
        console.error('Error creating todoData table:', err);
    }
    else{
        console.log('connect sussfully');
    }
    db.end();
})
