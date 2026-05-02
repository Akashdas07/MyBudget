import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let db: any;

export const initDatabase = async () => {
  db = await SQLite.openDatabase({ name: 'budget.db', location: 'default' });
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      note TEXT
    );
  `);
};

export const saveExpenseDB = async (amount: number, category: string, note: string, date: string) => {
  return await db.executeSql(
    "INSERT INTO expenses (amount, category, date, note) VALUES (?, ?, ?, ?)",
    [amount, category, date, note]
  );
};

export const fetchExpensesDB = async () => {
  const [results] = await db.executeSql("SELECT * FROM expenses ORDER BY date DESC");
  let temp = [];
  for (let i = 0; i < results.rows.length; i++) {
    temp.push(results.rows.item(i));
  }
  return temp;
};

export const deleteExpenseDB = async (id: number) => {
  return await db.executeSql("DELETE FROM expenses WHERE id = ?", [id]);
};