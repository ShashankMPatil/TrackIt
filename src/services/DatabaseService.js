import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("trackit.db");

export const initDatabase = async () => {
	try {
		await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('income', 'expense'))
      );
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('credit', 'debit')),
        categoryId INTEGER,
        note TEXT,
        date INTEGER NOT NULL,
        merchant TEXT,
        rawSms TEXT,
        FOREIGN KEY (categoryId) REFERENCES categories (id)
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

		// Seed default categories if empty
		const result = await db.getAllAsync(
			"SELECT count(*) as count FROM categories"
		);
		if (result[0].count === 0) {
			await seedCategories();
		}

		console.log("Database initialized successfully");
	} catch (error) {
		console.error("Error initializing database:", error);
	}
};

const seedCategories = async () => {
	const defaults = [
		{ name: "Food", icon: "fastfood", color: "#FFB74D", type: "expense" },
		{
			name: "Travel",
			icon: "directions-bus",
			color: "#4FC3F7",
			type: "expense",
		},
		{
			name: "Shopping",
			icon: "shopping-bag",
			color: "#F06292",
			type: "expense",
		},
		{ name: "Bills", icon: "receipt", color: "#BA68C8", type: "expense" },
		{ name: "Salary", icon: "attach-money", color: "#81C784", type: "income" },
		{ name: "Other", icon: "category", color: "#90A4AE", type: "expense" },
	];

	for (const cat of defaults) {
		await db.runAsync(
			"INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)",
			[cat.name, cat.icon, cat.color, cat.type]
		);
	}
};

export const addTransaction = async (
	amount,
	type,
	categoryId,
	note,
	date,
	merchant,
	rawSms
) => {
	try {
		return await db.runAsync(
			"INSERT INTO transactions (amount, type, categoryId, note, date, merchant, rawSms) VALUES (?, ?, ?, ?, ?, ?, ?)",
			[amount, type, categoryId, note, date, merchant, rawSms]
		);
	} catch (error) {
		console.error("Error adding transaction:", error);
		throw error;
	}
};

export const getTransactions = async (limit = 50, offset = 0) => {
	try {
		return await db.getAllAsync(
			`SELECT t.*, c.name as categoryName, c.icon as categoryIcon, c.color as categoryColor 
			 FROM transactions t 
			 LEFT JOIN categories c ON t.categoryId = c.id 
			 ORDER BY t.date DESC 
			 LIMIT ? OFFSET ?`,
			[limit, offset]
		);
	} catch (error) {
		console.error("Error fetching transactions:", error);
		return [];
	}
};

export const getCategories = async () => {
	return await db.getAllAsync("SELECT * FROM categories");
};

export const getMonthlyStats = async (month, year) => {
	// Start and end of month timestamps
	const start = new Date(year, month, 1).getTime();
	const end = new Date(year, month + 1, 0, 23, 59, 59).getTime();

	const expenses = await db.getAllAsync(
		`SELECT SUM(amount) as total FROM transactions WHERE type = 'debit' AND date >= ? AND date <= ?`,
		[start, end]
	);
	const income = await db.getAllAsync(
		`SELECT SUM(amount) as total FROM transactions WHERE type = 'credit' AND date >= ? AND date <= ?`,
		[start, end]
	);

	return {
		expense: expenses[0]?.total || 0,
		income: income[0]?.total || 0,
	};
};
export const getExpenseByMonthRange = async (start, end) => {
	return await db.getAllAsync(
		`
		SELECT 
			strftime('%Y-%m', date / 1000, 'unixepoch') AS month,
			SUM(amount) AS total
		FROM transactions
		WHERE type = 'debit'
		  AND date BETWEEN ? AND ?
		GROUP BY month
		ORDER BY month ASC
		`,
		[start, end]
	);
};
export const getCategorySpendingsByRange = async (start, end) => {
	return await db.getAllAsync(
		`
		SELECT 
			c.name AS label,
			c.color AS color,
			SUM(t.amount) AS value
		FROM transactions t
		JOIN categories c ON t.categoryId = c.id
		WHERE t.type = 'debit'
		  AND t.date BETWEEN ? AND ?
		GROUP BY c.id
		ORDER BY value DESC
		`,
		[start, end]
	);
};

export const deleteAllData = async () => {
	try {
		await db.execAsync(`
			DELETE FROM transactions;
			DELETE FROM categories;
			DELETE FROM sqlite_sequence;
		`);

		// Re-seed default categories so app doesn't crash
		await seedCategories();

		return true;
	} catch (err) {
		console.error("Failed to wipe DB:", err);
		throw err;
	}
};
