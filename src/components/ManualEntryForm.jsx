import React, { useState } from 'react';
import { PlusCircle, Trash, SplitSquareHorizontal } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function ManualEntryForm({ onSubmit }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('expense'); // 'expense' or 'income'
  const [isSplit, setIsSplit] = useState(false);
  const [items, setItems] = useState([
    { id: uuidv4(), category: '', amount: '' }
  ]);
  const [error, setError] = useState('');

  const totalNum = parseFloat(amount) || 0;
  const currentSplitSum = items.reduce((acc, item) => acc + (parseFloat(item.amount) || 0), 0);
  const remainingAmount = totalNum - currentSplitSum;

  const EXPENSE_CATEGORIES = [
    "Groceries", "Dining", "Rent", "Utilities", "Internet", "Electronics", "Clothes", "Entertainment", "Transport", "Other"
  ];
  
  const INCOME_CATEGORIES = [
    "Salary", "Bonus", "Refund", "Gifts", "Investment", "Other"
  ];
  
  const PRESET_CATEGORIES = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleAddSubItem = () => {
    const defaultAmount = remainingAmount > 0 ? remainingAmount.toFixed(2) : '';
    setItems([...items, { id: uuidv4(), category: '', amount: defaultAmount }]);
  };

  const handleToggleSplit = (e) => {
    const checked = e.target.checked;
    setIsSplit(checked);
    // Auto-fill the first sub-item if it's currently empty
    if (checked && items.length === 1 && items[0].amount === '') {
       const totalNum = parseFloat(amount) || 0;
       if (totalNum > 0) {
          setItems([{ ...items[0], amount: totalNum.toFixed(2) }]);
       }
    }
  };

  const handleRemoveSubItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubItemChange = (id, field, value) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const totalNum = parseFloat(amount);
    if (!merchant || isNaN(totalNum) || totalNum <= 0) {
      setError("Please fill out merchant and valid total amount.");
      return;
    }

    let finalItems = [];
    if (isSplit) {
       let currentSum = 0;
       for (let item of items) {
          const splitAmt = parseFloat(item.amount);
          if (!item.category || isNaN(splitAmt) || splitAmt <= 0) {
             setError("All split amounts must be valid and categorized.");
             return;
          }
          currentSum += splitAmt;
          finalItems.push({ ...item, amount: splitAmt });
       }
       if (type === 'income') {
          setIsSplit(false);
          finalItems = [];
       } else if (Math.abs(currentSum - totalNum) > 0.01) {
          setError(`Split amounts sum to $${currentSum.toFixed(2)}, which doesn't match total $${totalNum.toFixed(2)}`);
          return;
       }
    } else {
       if (!category) {
          setError("Please select a category.");
          return;
       }
    }

    onSubmit({
      date,
      type,
      merchant,
      amount: totalNum,
      category: isSplit ? "Mixed" : category,
      items: isSplit ? finalItems : []
    });

    // Reset Form
    setMerchant('');
    setAmount('');
    setCategory('');
    setIsSplit(false);
    setItems([{ id: uuidv4(), category: '', amount: '' }]);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group" style={{display: 'flex', gap: '1rem', marginBottom: '1.5rem'}}>
         <button type="button" className={`btn ${type === 'expense' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => {setType('expense'); setCategory(''); setIsSplit(false);}} style={{background: type==='expense' ? 'var(--danger)' : ''}}>
            Expense
         </button>
         <button type="button" className={`btn ${type === 'income' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => {setType('income'); setCategory(''); setIsSplit(false);}} style={{background: type==='income' ? 'var(--success)' : ''}}>
            Income
         </button>
      </div>

      <div className="form-group">
        <label>Date</label>
        <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} required />
      </div>

      <div className="form-group">
        <label>{type === 'expense' ? 'Merchant (e.g. Walmart)' : 'Source (e.g. Employer, Bank)'}</label>
        <input type="text" className="form-control" placeholder={type === 'expense' ? "Walmart" : "Acme Corp"} value={merchant} onChange={e => setMerchant(e.target.value)} required />
      </div>

      <div className="form-group">
        <label>Total Amount ($)</label>
        <input type="number" step="0.01" className="form-control" placeholder="150.00" value={amount} onChange={e => setAmount(e.target.value)} required />
      </div>

      {!isSplit && (
        <div className="form-group">
          <label>Category</label>
          <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Select Category</option>
            {PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}

      {type === 'expense' && (
         <div className="split-toggle">
           <input type="checkbox" id="split" checked={isSplit} onChange={handleToggleSplit} />
           <label htmlFor="split" style={{margin:0, display:'flex', alignItems:'center', gap:'0.5rem', cursor: 'pointer'}}>
              <SplitSquareHorizontal size={18}/> Itemize this purchase (Split Total)
           </label>
         </div>
      )}

      {isSplit && type === 'expense' && (
        <div style={{background: 'var(--bg-secondary)', border: '1px solid var(--border)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem'}}>
           <h4 style={{marginBottom: '1rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span>Split Breakdown</span>
              <span style={{ 
                 fontSize: '0.9rem',
                 color: remainingAmount === 0 ? 'var(--success)' : remainingAmount > 0 ? 'var(--warning)' : 'var(--danger)' 
              }}>
                {remainingAmount === 0 ? 'Fully Allocated ✓' : `Remaining: $${Math.abs(remainingAmount).toFixed(2)} ${remainingAmount < 0 ? '(Over)' : ''}`}
              </span>
           </h4>
           {items.map(item => (
              <div key={item.id} className="sub-item-row">
                 <div>
                    <label style={{fontSize: '0.75rem'}}>Category</label>
                    <select className="form-control" value={item.category} onChange={e => handleSubItemChange(item.id, 'category', e.target.value)}>
                      <option value="">Select</option>
                      {PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                 </div>
                 <div>
                    <label style={{fontSize: '0.75rem'}}>$ Amount</label>
                    <input type="number" step="0.01" className="form-control" placeholder="0.00" value={item.amount} onChange={e => handleSubItemChange(item.id, 'amount', e.target.value)} />
                 </div>
                 <button type="button" className="btn btn-ghost" onClick={() => handleRemoveSubItem(item.id)} disabled={items.length === 1} style={{marginBottom: '0.2rem'}}>
                    <Trash size={18}/>
                 </button>
              </div>
           ))}
           <button type="button" className="btn btn-ghost" style={{width: 'auto', marginTop: '0.5rem'}} onClick={handleAddSubItem}>
             <PlusCircle size={18} /> Add Item
           </button>
        </div>
      )}

      {error && <div style={{color: 'var(--danger)', marginBottom: '1rem', fontWeight: '500'}}>{error}</div>}

      <button type="submit" className="btn btn-primary">Save Transaction</button>
    </form>
  );
}
