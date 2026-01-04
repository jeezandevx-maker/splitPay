// Save a record to a specific “database”
export function saveRecord(dbName, record) {
  const db = JSON.parse(localStorage.getItem(dbName) || '[]');
  db.push(record);
  localStorage.setItem(dbName, JSON.stringify(db));
  return record;
}

// Get all records from a database
export function getAllRecords(dbName) {
  return JSON.parse(localStorage.getItem(dbName) || '[]');
}

// Find a record by a key
export function findRecord(dbName, key, value) {
  const db = getAllRecords(dbName);
  return db.find(item => item[key] === value);
}

// Update a record by a key
export function updateRecord(dbName, key, value, updatedRecord) {
  let db = getAllRecords(dbName);
  db = db.map(item => (item[key] === value ? { ...item, ...updatedRecord } : item));
  localStorage.setItem(dbName, JSON.stringify(db));
}

// Delete a record by a key
export function deleteRecord(dbName, key, value) {
  let db = getAllRecords(dbName);
  db = db.filter(item => item[key] !== value);
  localStorage.setItem(dbName, JSON.stringify(db));
}

// Clear the entire database
export function clearDB(dbName) {
  localStorage.removeItem(dbName);
}
