import { useEffect, useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function request(path, options = {}) {
    const headers = options.body ? { 'Content-Type': 'application/json' } : {};
    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  useEffect(() => {
    request('/api/expenses')
      .then(setExpenses)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const created = await request('/api/expenses', {
        method: 'POST',
        body: JSON.stringify({ title, amount: Number(amount) }),
      });
      setExpenses((prev) => [created, ...prev]);
      setTitle('');
      setAmount('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await request(`/api/expenses/${id}`, { method: 'DELETE' });
      setExpenses((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const total = expenses.reduce((sum, x) => sum + Number(x.amount), 0);

  return (
    <main className="container">
      <h1>Expense Tracker</h1>

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          aria-label="Title"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="number"
          aria-label="Amount"
          step="0.01"
          min="0.01"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && expenses.length === 0 && <p className="empty">No expenses yet.</p>}

      <ul className="list">
        {expenses.map((x) => (
          <li key={x.id} className="item">
            <span className="title">{x.title}</span>
            <span className="amount">${Number(x.amount).toFixed(2)}</span>
            <button onClick={() => handleDelete(x.id)}>Delete</button>
          </li>
        ))}
      </ul>

      <p className="total">Total: ${total.toFixed(2)}</p>
    </main>
  );
}
