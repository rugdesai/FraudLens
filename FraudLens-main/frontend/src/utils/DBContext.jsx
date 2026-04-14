import { createContext, useContext, useState } from 'react';
import { db, calcRisk, getTriggeredRules } from '../data/mockDb';

const DBContext = createContext(null);

export function DBProvider({ children }) {
  const [transactions, setTransactions]  = useState(db.transactions);
  const [fraudAlerts,  setFraudAlerts]   = useState(db.fraud_alerts);
  const [customers]                       = useState(db.customers);
  const [rules,        setRules]          = useState(db.rules);
  const [txCounter,    setTxCounter]      = useState(db.nextTxId);
  const [alertCounter, setAlertCounter]   = useState(db.nextAlertId);

  function addTransaction(fields) {
    const cust = customers.find(c => c.id === fields.customer_id);
    const tx   = {
      id:            'TX' + txCounter,
      customer_name: cust.name,
      account_id:    cust.account,
      tx_time:       new Date(),
      flagged:       false,
      risk_score:    0,
      merchant_cat:  'retail',
      ...fields,
    };
    tx.risk_score = calcRisk(tx, cust);
    tx.flagged    = tx.risk_score >= 40;
    setTxCounter(c => c + 1);
    setTransactions(prev => [tx, ...prev]);

    if (tx.flagged) {
      const alert = {
        id:            'FA' + alertCounter,
        tx_id:         tx.id,
        customer_id:   cust.id,
        customer_name: cust.name,
        rule:          getTriggeredRules(tx, cust)[0] || 'Manual Check',
        risk_score:    tx.risk_score,
        amount:        tx.amount,
        status:        'OPEN',
        severity:      tx.risk_score >= 80 ? 'HIGH' : tx.risk_score >= 55 ? 'MEDIUM' : 'LOW',
        tx_time:       tx.tx_time,
      };
      setAlertCounter(c => c + 1);
      setFraudAlerts(prev => [alert, ...prev]);
    }
    return tx;
  }

  function resolveAlert(id) {
    setFraudAlerts(prev =>
      prev.map(a => a.id === id ? { ...a, status: 'RESOLVED' } : a)
    );
  }

  function resolveAllAlerts() {
    setFraudAlerts(prev => prev.map(a => ({ ...a, status: 'RESOLVED' })));
  }

  function toggleRule(id) {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  }

  const openAlerts = fraudAlerts.filter(a => a.status === 'OPEN').length;

  return (
    <DBContext.Provider value={{
      transactions, fraudAlerts, customers, rules,
      openAlerts, addTransaction, resolveAlert, resolveAllAlerts, toggleRule,
    }}>
      {children}
    </DBContext.Provider>
  );
}

export const useDB = () => useContext(DBContext);
