// src/components/payments/ManagePayments.js
import React, { useEffect, useState } from "react";
import { Table, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import api from "../../api";

const ManagePayments = () => {
  const [payments, setPayments] = useState([]);

  // ✅ Fetch all payment records
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await api.get("/payments");
        setPayments(res.data || []);
      } catch (err) {
        console.error("Error fetching payments:", err);
      }
    };
    fetchPayments();
  }, []);

  // ✅ Handle delete (optional backend integration)
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this payment record?")) {
      try {
        await api.delete(`/payments/${id}`);
        setPayments(payments.filter((p) => p.id !== id));
      } catch (err) {
        console.error("Error deleting payment:", err);
      }
    }
  };

  return (
    <div className="container mt-4">
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="text-primary fw-bold">Manage Payments Made</h4>
        <Link to="/payments/add">
          <Button variant="success">+ Record New Payment</Button>
        </Link>
      </div>

      {/* Payment Table */}
      <Table striped bordered hover responsive className="shadow-sm">
        <thead className="table-primary">
          <tr>
            <th>S.No</th>
            <th>Payment Date</th>
            <th>Payment #</th>
            <th>Reference #</th>
            <th>Supplier Name</th>
            <th>Bill #</th>
            <th>Mode</th>
            <th>Amount</th>
            <th>TDS</th>
            <th>Advance</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.length > 0 ? (
            payments.map((p, index) => (
              <tr key={p.id}>
                <td>{index + 1}</td>
                <td>{p.paymentDate || "-"}</td>
                <td>
                  <Link
                    to={`/payments/view/${p.id}`}
                    className="text-decoration-none text-primary fw-semibold"
                  >
                    {p.paymentNumber}
                  </Link>
                </td>
                <td>{p.reference || "-"}</td>
                <td>{p.supplierName || "-"}</td>
                <td>{p.billNumber || "-"}</td>
                <td>{p.paymentMode || "-"}</td>
                <td>{p.amount || "0.00"}</td>
                <td>{p.tds || "0.00"}</td>
                <td>{p.advanceAmount || "0.00"}</td>
                <td>
                  <div className="d-flex gap-2">
                    <Link to={`/payments/view/${p.id}`}>
                      <Button size="sm" variant="info">
                        View
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(p.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="11" className="text-center text-muted py-4">
                No payment records found.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default ManagePayments;
