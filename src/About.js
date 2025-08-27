import React from "react";

function About() {
  return (
    <div style={{ padding: "20px", backgroundColor: "black", minHeight: "100vh", color: "#f5f5f5" }}>
      <h1 style={{ color: "#f5f5f5", textAlign: "center" }}>About Expense Tracker 📊</h1>
      <p style={{ color: "#ddd", marginTop: "20px", fontSize: "18px" }}>
        The Expense Tracker is a simple and powerful tool designed to help you
        manage your finances with ease. Whether you’re tracking your daily
        coffee spending ☕, planning monthly budgets 📅, or saving for your
        dream vacation ✈️ – this app has got you covered.
      </p>

      <h2 style={{ marginTop: "30px", color: "#f5f5f5" }}>✨ Key Features</h2>
      <ul style={{ color: "#ddd", fontSize: "16px", lineHeight: "1.8" }}>
        <li>✅ Add, edit, and delete expenses in seconds</li>
        <li>✅ View a summary of your spending</li>
        <li>✅ Stay organized with categories</li>
        <li>✅ Simple and user-friendly interface</li>
      </ul>

      <p style={{ marginTop: "30px", color: "#bbb", fontSize: "16px" }}>
        Our mission is to make personal finance tracking easy, accessible, and
        stress-free for everyone 💡.
      </p>
    </div>
  );
}

export default About;
