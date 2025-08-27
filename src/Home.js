import React from "react";

function Home() {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h1 style={{ color: "#f5f5f5" }}>Welcome to Expense Tracker 💰</h1>
      <p>
        Take control of your personal finances with our simple expense tracker.
        Easily add your daily expenses, view reports, and manage your budget in
        one place.
      </p>

      <div style={{ marginTop: "30px" }}>
        <h2 style={{ color: "#f5f5f5" }}>📊 Features</h2>
        <ul style={{ listStyleType: "none", padding: 0 }}>
          <li>✔ Add, edit, and delete expenses</li>
          <li>✔ Categorize your spending</li>
          <li>✔ Track monthly and yearly budgets</li>
          <li>✔ Get insights into your saving habits</li>
        </ul>
      </div>

      <div style={{ marginTop: "40px" }}>
        <h2 style={{ color: "#f5f5f5" }}>🚀 Get Started</h2>
        <p>
          Go to the <b>Expense Tracker</b> tab and start adding your expenses
          today!
        </p>
      </div>
    </div>
  );
}

export default Home;
