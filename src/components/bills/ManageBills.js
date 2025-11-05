// src/components/bills/ManageBills.js
import React, { useEffect, useState } from "react";
import { Table, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

const ManageBills = () => {
  const [bills, setBills] = useState([]);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/bills");
      setBills(res.data);
    } catch (err) {
      console.error("Error fetching bills:", err);
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="text-primary">Manage Bills</h4>
        <Link to="/bills/create">
          <Button variant="success">+ Create Bill</Button>
        </Link>
      </div>

      <Table bordered hover responsive>
        <thead className="table-light">
          <tr>
            <th>Date</th>
            <th>Bill No#</th>
            <th>Reference#</th>
            <th>Supplier</th>
            <th>Status</th>
            <th>Due Date</th>
            <th>Amount</th>
            <th>Paid</th>
            <th>Balance</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bills.length > 0 ? (
            bills.map((bill, index) => (
              <tr key={index}>
                <td>{bill.billDate}</td>
                <td>
                  <Link to={`/bills/view/${bill.id}`}>{bill.billNo}</Link>
                </td>
                <td>{bill.referenceNo}</td>
                <td>{bill.supplierName}</td>
                <td>
                  {bill.balanceDue > 0 ? (
                    <span className="badge bg-warning text-dark">Unpaid</span>
                  ) : (
                    <span className="badge bg-success">Paid</span>
                  )}
                </td>
                <td>{bill.dueDate}</td>
                <td>{bill.amount}</td>
                <td>{bill.amountPaid}</td>
                <td>{bill.balanceDue}</td>
                <td>
                  <Link to={`/bills/view/${bill.id}`}>
                    <Button variant="outline-primary" size="sm">
                      View
                    </Button>
                  </Link>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="10" className="text-center">
                No Bills Found
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default ManageBills;
