import { getAllRecords, clearDB } from "../../fakeDB";
import React, { useState, useEffect } from 'react';

const DB_NAME = 'SplitSession';

export default function DummyCode() {
  const [sessions, setSessions] = useState([]);

  // Load all sessions
  // const loadSessions = () => {
  //   const data = getAllRecords(DB_NAME);
  //   setSessions(data);
  // };

  const DB_NAME = 'SplitSession';
const loadSessions = async () => {
  const data = await getAllRecords(DB_NAME);
  const filtered = data.filter(item => Number(item.id) === 1765800725047);
  console.log('FILTERED:', filtered);
  setSessions(filtered);
};


  // Clear database
  const handleClear = () => {
    console.log("working")
    clearDB(DB_NAME);
    loadSessions(); // refresh state to show empty
    console.log(`${DB_NAME} cleared!`);
  };

  useEffect(() => {
    loadSessions(); // load sessions on mount
  }, []);

  return (
    <div>
      <h2>All Split Sessions</h2>
      {sessions.length === 0 && <p>No sessions found</p>}
      {sessions.map(session => (
        <p key={session.id}>
          {session.id} - {session.merchant_name} - {session.merchant_name} QAR - {session.merchant_name}
        </p>
      ))}

      <button onClick={loadSessions}>Refresh</button>
      <button onClick={handleClear}>Clear Database</button>
    </div>
  );
}
