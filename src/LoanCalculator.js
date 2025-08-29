import React, { useState } from "react";

function Loan() {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [schedule, setSchedule] = useState([]);
  const [extraPayments, setExtraPayments] = useState({});

  const calculateEMI = () => {
    const principal = parseFloat(loanAmount);
    const rate = parseFloat(interestRate) / 100 / 12;
    const n = parseInt(tenure);

    if (!principal || !rate || !n) return;

    const emi =
      (principal * rate * Math.pow(1 + rate, n)) /
      (Math.pow(1 + rate, n) - 1);

    let balance = principal;
    let result = [];

    for (let i = 1; i <= n; i++) {
      let interest = balance * rate;
      let principalPaid = emi - interest;

      // Apply extra payment entered for this month
      let extra = extraPayments[i] ? parseFloat(extraPayments[i]) : 0;
      principalPaid += extra;

      balance -= principalPaid;
      if (balance < 0) balance = 0;

      result.push({
        loanNumber: i,
        emiAmount: emi.toFixed(2),
        principalPaid: (emi - interest).toFixed(2),
        interestPaid: interest.toFixed(2),
        extraPayment: extra.toFixed(2),
        balanceRemaining: balance.toFixed(2),
      });

      if (balance <= 0) break; // Loan finished early if prepaid
    }

    setSchedule(result);
  };

  const handleExtraChange = (month, value) => {
    setExtraPayments({
      ...extraPayments,
      [month]: value,
    });
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      backgroundColor: "#f4f4f4"
    }}>
      <div style={{
        width: "80%",
        maxWidth: "1000px",
        background: "white",
        borderRadius: "16px",
        boxShadow: "0px 6px 16px rgba(0,0,0,0.2)",
        padding: "30px"
      }}>
        
        <h2 style={{ textAlign: "center", marginBottom: "20px", color: "#333" }}>
          Loan EMI Calculator
        </h2>

        {/* Form Section */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr auto",
          gap: "15px",
          marginBottom: "25px"
        }}>
          <input
            type="number"
            placeholder="Loan Amount"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Interest Rate (%)"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Tenure (months)"
            value={tenure}
            onChange={(e) => setTenure(e.target.value)}
            style={inputStyle}
          />
          <button
            onClick={calculateEMI}
            style={{
              background: "#4CAF50",
              color: "white",
              padding: "12px 18px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            Calculate
          </button>
        </div>

        {/* Results Table */}
        {schedule.length > 0 && (
          <>
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#222", color: "white" }}>
                    <th style={thStyle}>Loan No.</th>
                    <th style={thStyle}>EMI Amount</th>
                    <th style={thStyle}>Principal Paid</th>
                    <th style={thStyle}>Interest Paid</th>
                    <th style={thStyle}>Extra Payment</th>
                    <th style={thStyle}>Remaining Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row, index) => (
                    <tr
                      key={row.loanNumber}
                      style={{
                        background: index % 2 === 0 ? "#f9f9f9" : "#e8e8e8",
                        color: "#333",
                        textAlign: "center"
                      }}
                    >
                      <td style={tdStyle}>{row.loanNumber}</td>
                      <td style={tdStyle}>₹{row.emiAmount}</td>
                      <td style={tdStyle}>₹{row.principalPaid}</td>
                      <td style={tdStyle}>₹{row.interestPaid}</td>
                      <td style={tdStyle}>
                        <input
                          type="number"
                          value={extraPayments[row.loanNumber] || ""}
                          onChange={(e) =>
                            handleExtraChange(row.loanNumber, e.target.value)
                          }
                          style={{ width: "90px", padding: "5px" }}
                        />
                      </td>
                      <td style={tdStyle}>₹{row.balanceRemaining}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Loan Tenure Reduction Line (only show if extra payment done) */}
            {Object.values(extraPayments).some((val) => parseFloat(val) > 0) && (
              <p
                style={{
                  marginTop: "20px",
                  textAlign: "center",
                  fontWeight: "bold",
                  color: "green",
                  background: "#f0fff0",
                  padding: "12px",
                  borderRadius: "8px",
                  boxShadow: "0px 2px 6px rgba(0,0,0,0.1)"
                }}
              >
                🎉 With extra payments, your loan tenure reduced from{" "}
                <span style={{ color: "#333" }}>
                  {tenure} months ({Math.floor(tenure / 12)} years {tenure % 12} months)
                </span>{" "}
                ➝{" "}
                <span style={{ color: "#4CAF50" }}>
                  {schedule.length} months ({Math.floor(schedule.length / 12)} years{" "}
                  {schedule.length % 12} months)
                </span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid #ccc",
  fontSize: "14px"
};

const thStyle = {
  padding: "12px",
  borderBottom: "2px solid #444",
  textAlign: "center"
};

const tdStyle = {
  padding: "10px",
  borderBottom: "1px solid #ddd"
};

export default Loan;
