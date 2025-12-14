const { faker } = require('@faker-js/faker');
const fs = require('fs');
const path = require('path');

// Generate terminals
const terminals = [];
const terminalStatuses = ['online', 'offline', 'maintenance'];
const locations = [
  'Downtown Branch', 'Airport Terminal', 'Shopping Mall', 'University Campus',
  'Hospital Lobby', 'Train Station', 'City Center', 'Business District'
];

for (let i = 0; i < 15; i++) {
  terminals.push({
    id: faker.string.uuid(),
    name: `Terminal-${String(i + 1).padStart(3, '0')}`,
    location: faker.helpers.arrayElement(locations),
    status: faker.helpers.arrayElement(terminalStatuses),
    lastSeen: faker.date.recent({ days: 7 }).toISOString(),
    transactionCount: faker.number.int({ min: 0, max: 1000 }),
    createdAt: faker.date.past({ years: 1 }).toISOString()
  });
}

// Generate transactions
const transactions = [];
const transactionStatuses = ['success', 'failed', 'pending'];
const paymentMethods = ['card', 'cash', 'mobile'];

for (let i = 0; i < 100; i++) {
  const terminal = faker.helpers.arrayElement(terminals);
  const status = faker.helpers.arrayElement(transactionStatuses);
  const isFailed = status === 'failed';
  
  transactions.push({
    id: faker.string.uuid(),
    terminalId: terminal.id,
    terminalName: terminal.name,
    amount: parseFloat(faker.finance.amount({ min: 10, max: 1000, dec: 2 })),
    status: status,
    timestamp: faker.date.recent({ days: 30 }).toISOString(),
    customerId: faker.string.uuid(),
    paymentMethod: faker.helpers.arrayElement(paymentMethods),
    errorMessage: isFailed ? faker.helpers.arrayElement([
      'Insufficient funds',
      'Network timeout',
      'Card declined',
      'Terminal error',
      'Connection lost'
    ]) : undefined
  });
}

// Generate alerts
const alerts = [];
const alertTypes = ['terminal_offline', 'transaction_failed', 'maintenance_required', 'system_error'];
const alertSeverities = ['low', 'medium', 'high', 'critical'];

// Generate alerts for offline terminals
terminals.filter(t => t.status === 'offline').forEach(terminal => {
  alerts.push({
    id: faker.string.uuid(),
    type: 'terminal_offline',
    severity: 'high',
    title: `Terminal Offline - ${terminal.name}`,
    message: `Terminal ${terminal.name} at ${terminal.location} is offline`,
    terminalId: terminal.id,
    timestamp: faker.date.recent({ days: 7 }).toISOString(),
    read: false
  });
});

// Generate alerts for failed transactions
transactions.filter(t => t.status === 'failed').slice(0, 10).forEach(transaction => {
  alerts.push({
    id: faker.string.uuid(),
    type: 'transaction_failed',
    severity: 'medium',
    title: `Transaction Failed - ${transaction.terminalName}`,
    message: transaction.errorMessage || 'Transaction failed',
    terminalId: transaction.terminalId,
    transactionId: transaction.id,
    timestamp: transaction.timestamp,
    read: false
  });
});

// Generate some random alerts
for (let i = 0; i < 5; i++) {
  alerts.push({
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(alertTypes),
    severity: faker.helpers.arrayElement(alertSeverities),
    title: faker.lorem.sentence(),
    message: faker.lorem.paragraph(),
    terminalId: faker.helpers.arrayElement(terminals).id,
    timestamp: faker.date.recent({ days: 14 }).toISOString(),
    read: faker.datatype.boolean()
  });
}

const db = {
  terminals,
  transactions,
  alerts
};

const dbPath = path.join(__dirname, '..', 'db.json');
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

console.log('✅ Generated mock data:');
console.log(`   - ${terminals.length} terminals`);
console.log(`   - ${transactions.length} transactions`);
console.log(`   - ${alerts.length} alerts`);
console.log(`\n📁 Data saved to: ${dbPath}`);

