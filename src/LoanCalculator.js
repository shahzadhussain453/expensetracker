import React, { useState } from "react";

function LoanCalculator() {
  const [loanAmount, setLoanAmount] = useState(""); // sanctioned loan
  const [interestRate, setInterestRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [disbursements, setDisbursements] = useState({});
  const [extraPayments, setExtraPayments] = useState({});
  const [schedule, setSchedule] = useState([]);
  const [originalTenure, setOriginalTenure] = useState(0);
  const [newTenure, setNewTenure] = useState(null); // calculated reduced tenure (months)
  const [calculatedAtLeastOnce, setCalculatedAtLeastOnce] = useState(false);
  const [error, setError] = useState("");

  const toNum = (v) => {
    const n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  };

  // Called only when user clicks Calculate/Submit
  const calculateEMI = () => {
    setSchedule([]);
    setNewTenure(null);
    setError("");

    const fullLoan = toNum(loanAmount);
    const annualRate = toNum(interestRate);
    const monthlyRate = annualRate / 100 / 12;
    const n = parseInt(tenure, 10);

    if (!fullLoan || !annualRate || !n) {
      setError("Please enter Loan Amount, Interest Rate and Tenure (months).");
      return;
    }

    // EMI on full sanctioned loan (handle zero-rate)
    const emi =
      monthlyRate === 0
        ? fullLoan / n
        : (fullLoan * monthlyRate * Math.pow(1 + monthlyRate, n)) /
          (Math.pow(1 + monthlyRate, n) - 1);

    // Validate disbursements don't exceed sanction
    const totalDisbursed = Object.values(disbursements).reduce(
      (acc, v) => acc + toNum(v),
      0
    );
    if (totalDisbursed > fullLoan) {
      setError("❌ Total disbursements cannot exceed sanctioned loan amount.");
      return;
    }

    // Snapshot inputs at calculation time (deterministic)
    const disbSnap = { ...disbursements };
    const extraSnap = { ...extraPayments };

    // Determine if any extras exist (we only show tenure banner when extras exist)
    const extrasPresent = Object.values(extraSnap).some((v) => toNum(v) > 0);
    // Last month with extra (to compute principal paid up to that point)
    const extraMonths = Object.keys(extraSnap)
      .map((k) => parseInt(k, 10))
      .filter((k) => !isNaN(k) && toNum(extraSnap[k]) > 0);
    const lastExtraMonth = extraMonths.length > 0 ? Math.max(...extraMonths) : null;

    // Build amortization schedule month-by-month
    let balance = 0;
    const rows = [];

    if (totalDisbursed === 0) balance = fullLoan;

    for (let month = 1; month <= n; month++) {
      const disbThis = toNum(disbSnap[month] || 0);
      balance += disbThis;

      const interestActual = balance > 0 ? balance * monthlyRate : 0;
      let principalFromEMI = emi - interestActual;
      if (principalFromEMI < 0) principalFromEMI = 0;
      principalFromEMI = Math.min(principalFromEMI, balance);

      const extraRaw = toNum(extraSnap[month] || 0);
      const extraApplied = Math.min(Math.max(0, balance - principalFromEMI), extraRaw);

      let balanceEnd = balance - principalFromEMI - extraApplied;
      if (balanceEnd < 0) balanceEnd = 0;

      rows.push({
        month,
        disbursed: disbThis,
        emiAmount: emi,
        interestPaid: interestActual,
        principalPaid: principalFromEMI,
        extraPayment: extraApplied,
        balanceRemaining: balanceEnd,
      });

      balance = balanceEnd;

      const futureDisbSum = Object.keys(disbSnap)
        .map((k) => parseInt(k, 10))
        .filter((k) => !isNaN(k) && k > month)
        .reduce((acc, k) => acc + toNum(disbSnap[k]), 0);

      const processedPastLastExtra = !lastExtraMonth || month >= lastExtraMonth;
      if (balance <= 0 && extrasPresent && futureDisbSum === 0 && processedPastLastExtra) {
        break;
      }
    }

    setSchedule(rows);
    setOriginalTenure(n);
    setCalculatedAtLeastOnce(true);

    if (extrasPresent && lastExtraMonth !== null) {
      let principalPaidSoFar = 0;
      let extraPaidSoFar = 0;
      for (let i = 0; i < Math.min(rows.length, lastExtraMonth); i++) {
        principalPaidSoFar += Number(rows[i].principalPaid);
        extraPaidSoFar += Number(rows[i].extraPayment);
      }

      let remainingPrincipal = fullLoan - principalPaidSoFar - extraPaidSoFar;
      if (remainingPrincipal <= 0) {
        setNewTenure(0);
        return;
      }

      let nNew;
      if (monthlyRate === 0) {
        nNew = Math.ceil(remainingPrincipal / emi);
      } else {
        const denom = emi - remainingPrincipal * monthlyRate;
        if (denom <= 0) {
          nNew = Infinity;
        } else {
          const numerator = Math.log(emi / denom);
          const denominator = Math.log(1 + monthlyRate);
          nNew = numerator / denominator;
        }
      }

      let nNewCeil = isFinite(nNew) ? Math.ceil(nNew) : Number.POSITIVE_INFINITY;
      if (!isFinite(nNewCeil)) {
        setNewTenure(null);
      } else {
        if (nNewCeil > n) nNewCeil = n;
        setNewTenure(nNewCeil);
      }
    } else {
      setNewTenure(null);
    }
  };

  const handleDisbursementChange = (month, value) => {
    setDisbursements((prev) => ({ ...prev, [month]: value }));
  };
  const handleExtraChange = (month, value) => {
    setExtraPayments((prev) => ({ ...prev, [month]: value }));
  };
  const clearExtra = (month) => {
    setExtraPayments((prev) => {
      const copy = { ...prev };
      delete copy[month];
      return copy;
    });
  };

  const formatMonths = (m) => {
    if (m === 0) return "0 months";
    const years = Math.floor(m / 12);
    const months = m % 12;
    return `${m} months (${years} years ${months} months)`;
  };

  // compute totals for summary
  const originalEMI =
    schedule.length > 0 ? schedule[0].emiAmount.toFixed(2) : 0;
  const totalInterestPaid = schedule.reduce((acc, r) => acc + r.interestPaid, 0);
  const originalInterest =
    schedule.length > 0 ? originalEMI * originalTenure - loanAmount : 0;

  return (
    <div style={{ display: "flex", justifyContent: "center", minHeight: "100vh", backgroundColor: "#0e0000ff" }}>
      <div style={{ width: "95%", maxWidth: 1200, background: "white", borderRadius: 16, boxShadow: "0 6px 16px rgba(0,0,0,0.2)", padding: 20, position: "relative" }}>
        <div style={{ position: "absolute", top: 10, right: 15, fontWeight: "bold", fontSize: 14, color: "#4CAF50", fontStyle: "italic" }}>
          Developed by Shahzad 💻
        </div>

        <h2 style={{ textAlign: "center", marginBottom: 20, color: "#333" }}>Loan EMI Calculator</h2>

        {/* Inputs */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 15, marginBottom: 20 }}>
          <div style={{ flex: 1, minWidth: "220px" }}>
            <label>Full Loan Amount (Sanctioned)</label>
            <input type="number" value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ flex: 1, minWidth: "220px" }}>
            <label>Interest Rate (% annually)</label>
            <input type="number" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ flex: 1, minWidth: "220px" }}>
            <label>Tenure (months)</label>
            <input type="number" value={tenure} onChange={(e) => setTenure(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button onClick={calculateEMI} style={{ background: "#4CAF50", color: "white", padding: "12px 18px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: "bold", height: 45 }}>
              Calculate
            </button>
          </div>
        </div>

        {error && (
          <div style={{ background: "#ffdddd", color: "red", padding: 10, borderRadius: 8, marginBottom: 15, fontWeight: "bold" }}>
            {error}
          </div>
        )}

        {/* 📊 Summary Box */}
        {calculatedAtLeastOnce && (
          <div style={{ background: "#010508ff", border: "1px solid #ccc", borderRadius: 10, padding: 15, marginBottom: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
            <div>
              <strong>Original EMI:</strong> ₹{originalEMI}
              <br />
              <strong>Original Tenure:</strong> {formatMonths(originalTenure)}
              <br />
              <strong>Total Interest (Original):</strong> ₹{Number(originalInterest).toFixed(2)}
            </div>
            <div>
              {newTenure ? (
                <>
                  <strong>New Tenure:</strong> {formatMonths(newTenure)}
                  <br />
                  <strong>Total Interest (After Extra):</strong> ₹{totalInterestPaid.toFixed(2)}
                  <br />
                  <strong style={{ color: "green" }}>Interest Saved:</strong> ₹{(originalInterest - totalInterestPaid).toFixed(2)}
                </>
              ) : (
                <em>No extra payment made</em>
              )}
            </div>
          </div>
        )}

        {/* Table */}
        {schedule.length > 0 && (
          <div style={{ maxHeight: 500, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead style={{ position: "sticky", top: 0, background: "#ddd", color: "#000", zIndex: 1 }}>
                <tr>
                  <th style={thStyle}>Month</th>
                  <th style={thStyle}>Disbursement</th>
                  <th style={thStyle}>EMI</th>
                  <th style={thStyle}>Interest</th>
                  <th style={thStyle}>Principal</th>
                  <th style={thStyle}>Extra Payment</th>
                  <th style={thStyle}>Remaining Balance</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((r, idx) => (
                  <tr key={r.month} style={{ background: idx % 2 === 0 ? "#f9f9f9" : "#e8e8e8", textAlign: "center", color: "#000" }}>
                    <td style={tdStyle}>{r.month}</td>
                    <td style={tdStyle}>
                      <input type="number" value={disbursements[r.month] || ""} onChange={(e) => handleDisbursementChange(r.month, e.target.value)} style={{ width: 100, padding: 5, borderRadius: 5 }} />
                    </td>
                    <td style={tdStyle}>₹{r.emiAmount.toFixed(2)}</td>
                    <td style={{ ...tdStyle, color: "red" }}>₹{r.interestPaid.toFixed(2)}</td>
                    <td style={{ ...tdStyle, color: "green" }}>₹{r.principalPaid.toFixed(2)}</td>
                    <td style={tdStyle}>
                      <input type="number" value={extraPayments[r.month] || ""} onChange={(e) => handleExtraChange(r.month, e.target.value)} style={{ width: 100, padding: 5, borderRadius: 5 }} />
                    </td>
                    <td style={tdStyle}>₹{r.balanceRemaining.toFixed(2)}</td>
                    <td style={tdStyle}>
                      <button onClick={() => clearExtra(r.month)} style={{ background: "red", color: "white", border: "none", borderRadius: 5, padding: "5px 8px", cursor: "pointer" }}>
                        Clear
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  padding: 10,
  borderRadius: 8,
  border: "1px solid #ccc",
  fontSize: 14,
  width: "100%",
};

const thStyle = {
  padding: 10,
  borderBottom: "2px solid #444",
  textAlign: "center",
};

const tdStyle = {
  padding: 8,
  borderBottom: "1px solid #ddd",
};

export default LoanCalculator;
