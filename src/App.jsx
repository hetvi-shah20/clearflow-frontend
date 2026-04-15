import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import ManualEntryForm from './components/ManualEntryForm';
import { Wallet, PieChart, LayoutList, Trash2, Menu, X } from 'lucide-react';
import './index.css';

const API_URL = 'http://127.0.0.1:8000/api/transactions';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [view, setView] = useState('dashboard'); // 'add' or 'dashboard' or 'list'
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(API_URL);
      setTransactions(res.data);
    } catch (e) {
      console.error("Failed to fetch transactions:", e);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const addTransaction = async (txn) => {
    try {
      await axios.post(API_URL, txn);
      fetchTransactions();
      setView('list');
    } catch (e) {
      console.error("Failed to add transaction:", e);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTransactions();
    } catch (e) {
      console.error("Failed to delete:", e);
    }
  };

  return (
    <div className="app-container">
      <div className="header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h1>ClearFlow</h1>
        <div style={{position: 'relative'}}>
           <button className="btn btn-ghost" onClick={() => setIsMenuOpen(!isMenuOpen)} style={{padding: '0.5rem'}}>
              {isMenuOpen ? <X size={28}/> : <Menu size={28}/>}
           </button>
           {isMenuOpen && (
              <div className="dropdown-menu">
                 <button className={`btn ${view === 'dashboard' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => {setView('dashboard'); setIsMenuOpen(false);}} style={{justifyContent: 'flex-start'}}>
                    <PieChart size={18}/> Dashboard
                 </button>
                 <button className={`btn ${view === 'add' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => {setView('add'); setIsMenuOpen(false);}} style={{justifyContent: 'flex-start'}}>
                    <Wallet size={18}/> New Transaction
                 </button>
                 <button className={`btn ${view === 'list' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => {setView('list'); setIsMenuOpen(false);}} style={{justifyContent: 'flex-start'}}>
                    <LayoutList size={18}/> Transactions
                 </button>
              </div>
           )}
        </div>
      </div>

      <div className="main-content">
        {view === 'add' && (
          <div className="panel">
            <h2 className="panel-title"><Wallet size={20}/> Log Transaction</h2>
            <ManualEntryForm onSubmit={addTransaction} />
          </div>
        )}

        {view === 'dashboard' && (
          <div className="panel">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
               <h2 className="panel-title" style={{margin: 0}}><PieChart size={20}/> Spending Overview</h2>
               <button className="btn btn-primary" style={{width: 'auto', padding: '0.5rem 1rem'}} onClick={() => setView('add')}>
                  <Wallet size={18}/> Log Transaction
               </button>
            </div>
            <Dashboard transactions={transactions} />
          </div>
        )}

        {view === 'list' && (
          <div className="panel">
            <h2 className="panel-title"><LayoutList size={20}/> Recent Transactions</h2>
            <div className="transaction-list">
              {transactions.length === 0 ? (
                <p style={{color: 'var(--text-secondary)'}}>No transactions yet. Log a purchase!</p>
              ) : (
                transactions.map((t) => (
                  <div key={t.id} className="transaction-card">
                    <div className="txn-info">
                      <h3>{t.merchant}</h3>
                      <p>{t.date}</p>
                      {t.items && t.items.length > 0 ? (
                        <>
                           <span className="txn-badge">Split Transaction</span>
                           <div className="sub-items-list">
                             {t.items.map(item => (
                                <div className="sub-item" key={item.id}>
                                  <span>{item.category}</span>
                                  <span>${item.amount.toFixed(2)}</span>
                                </div>
                             ))}
                           </div>
                        </>
                      ) : (
                        <span className="txn-badge">{t.category}</span>
                      )}
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                       <div className="txn-amount" style={{color: t.type === 'expense' ? 'var(--text-primary)' : 'var(--success)'}}>
                          {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                       </div>
                       <button className="btn btn-ghost" onClick={() => deleteTransaction(t.id)}>
                          <Trash2 size={18} color="var(--danger)" />
                       </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right side summary panel */}
      {view !== 'dashboard' && (
         <div className="panel" style={{height: 'fit-content'}}>
            <h2 className="panel-title">Quick Stats</h2>
            <div className="stat-card" style={{marginBottom: '1rem'}}>
              <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>Total Income</p>
              <div className="stat-value" style={{color: 'var(--success)', fontSize: '1.5rem'}}>
                ${transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}
              </div>
            </div>
            <div className="stat-card" style={{marginBottom: '1rem'}}>
              <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>Total Expenses</p>
              <div className="stat-value" style={{color: 'var(--danger)', fontSize: '1.5rem'}}>
                ${transactions.filter(t => t.type !== 'income').reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}
              </div>
            </div>
            <div className="stat-card">
              <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>Net Savings</p>
              <div className="stat-value" style={{fontSize: '1.75rem'}}>
                ${(
                   transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0) - 
                   transactions.filter(t => t.type !== 'income').reduce((acc, curr) => acc + curr.amount, 0)
                ).toFixed(2)}
              </div>
            </div>
         </div>
      )}
    </div>
  );
}

export default App;
