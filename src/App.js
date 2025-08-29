import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import { useState } from "react";
import ExpenseForm from "./ExpenseForm";
import Home from "./Home";
import About from "./About";
import LoanCalculator from "./LoanCalculator";
import "./App.css";

function App() {
  const [expenses, setExpenses] = useState([]);

  // Function to add expense from form
  const addExpense = (expense) => {
    setExpenses((prev) => [...prev, expense]);
  };

  // Calculate total
  const total = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
 return (
    <Router>
      <div>
        {/* Tabs (navigation links) */}
        <nav className="tab-nav">
          <NavLink to="/" end className="tab-link">
            Home
          </NavLink>
          <NavLink to="/about" className="tab-link">
            About
          </NavLink>
          <NavLink to="/expense" className="tab-link">
            Expense Tracker
          </NavLink>
           <NavLink to="/loancalculator" className="tab-link">
            Loan Calculator
          </NavLink>
        </nav>

        {/* Routes section with background */}
        <div className="routes-wrapper">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/expense" element={<ExpenseForm />} />
             <Route path="/loancalculator" element={<LoanCalculator />} />
          </Routes>
        </div>
      </div>
    </Router>
  );

  return (
    <div className="app-container">
      <h1>💰 Expense Tracker</h1>
      <ExpenseForm onAddExpense={addExpense} />

      <h2>📋 Expense List</h2>
      {expenses.length === 0 ? (
        <p>No expenses yet. Add one above 👆</p>
      ) : (
        <ul className="expense-list">
          {expenses.map((exp, index) => (
            <li key={index}>
              <span>{exp.title}</span>
              <span>₹{exp.amount}</span>
            </li>
          ))}
        </ul>
      )}

      <h3>🔢 Total: ₹{total}</h3>
    </div>
  );
}

export default App;
