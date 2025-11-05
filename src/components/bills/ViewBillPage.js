// src/components/bills/ViewBillPage.js
import React, { useEffect, useState } from "react";
import { Table, Button } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import "./ViewBillPage.css"; // 👈 new CSS file for styling

const ViewBillPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState({});

  useEffect(() => {
    const fetchBill = async () => {
      try {
        const res = await api.get(`/bills/${id}`);
        setBill(res.data || {});
      } catch (err) {
        console.error("Error fetching bill:", err);
      }
    };
    fetchBill();
  }, [id]);

  const handleRecordPayment = () => {
    navigate(`/payments/add?billId=${bill.id}`);
  };

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="text-primary">View Bill</h4>
        <div>
          <Link to="/bills" className="btn btn-secondary me-2">
            All Bills
          </Link>
          <Link to="/bills/add" className="btn btn-primary">
            + New Bill
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="d-flex align-items-center gap-2 mb-3 p-2 bg-light border rounded">
        <Button variant="outline-primary" size="sm" onClick={() => navigate(`/bills/edit/${id}`)}>✏️</Button>
        <Button variant="outline-danger" size="sm">🗑️</Button>
        <Button variant="outline-success" size="sm">📄</Button>
        <Button variant="outline-dark" size="sm" onClick={() => window.print()}>🖨️</Button>
        <Button variant="outline-warning" size="sm">🧾</Button>
        <Button variant="outline-secondary" size="sm">📎</Button>
        <Button variant="outline-success" size="sm" onClick={handleRecordPayment}>💰 Record Payment</Button>
        <Button variant="outline-secondary" size="sm">More ▾</Button>
      </div>

      {/* Bill Container */}
      <div className="bill-container p-4 bg-white shadow-sm">
        <div className="text-center mb-4">
          <h5 className="fw-bold text-uppercase mb-1">
            {bill.companyName || "Transcold Air Conditioner Spare Parts Trading LLC"}
          </h5>
          <p className="mb-0 small">{bill.companyLocation || "Abu Dhabi, UAE"}</p>
        </div>

        {/* Bill Info Table */}
        <Table bordered size="sm" className="bill-table mb-4">
          <tbody>
            <tr>
              <td><b>Bill No.</b></td>
              <td>{bill.billNo || `BILL-${bill.id}`}</td>
              <td><b>Bill Date</b></td>
              <td>{bill.billDate ? new Date(bill.billDate).toLocaleDateString() : "-"}</td>
            </tr>
            <tr>
              <td><b>Reference No.</b></td>
              <td>{bill.referenceNo || "-"}</td>
              <td><b>Due Date</b></td>
              <td>{bill.dueDate ? new Date(bill.dueDate).toLocaleDateString() : "-"}</td>
            </tr>
            <tr>
              <td><b>Supplier</b></td>
              <td colSpan="3">{bill.supplierName || "N/A"}</td>
            </tr>
          </tbody>
        </Table>

        {/* Items Table */}
        <Table bordered responsive size="sm" className="bill-table">
          <thead className="table-light text-center">
            <tr>
              <th>S.N</th>
              <th>Item & Description</th>
              <th>Qty (Unit)</th>
              <th>Rate</th>
              <th>Discount</th>
              <th>VAT (%)</th>
              <th>VAT Amount</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {bill.items && bill.items.length > 0 ? (
              bill.items.map((item, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{item.itemName}</td>
                  <td className="text-end">{item.quantity}</td>
                  <td className="text-end">{item.rate}</td>
                  <td className="text-end">{item.discount || 0}</td>
                  <td className="text-end">{item.vat || 0}</td>
                  <td className="text-end">{item.vatAmount || 0}</td>
                  <td className="text-end">{item.amount}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="8" className="text-center">No items found</td></tr>
            )}
          </tbody>
        </Table>

        {/* Totals Section */}
        <div className="row mt-3">
          <div className="col-md-6">
            <p><b>Amount in Words:</b><br />{bill.amountInWords || "One Thousand One Hundred Dirhams"}</p>
            <p><b>Notes:</b> {bill.notes || "-"}</p>
            <p><b>Terms & Conditions:</b> {bill.terms || "-"}</p>
          </div>
          <div className="col-md-6 text-end">
            <Table bordered size="sm" className="bill-table w-auto ms-auto">
              <tbody>
                <tr><td>Total Discount</td><td>{bill.totalDiscount || 0}</td></tr>
                <tr><td>Sub Total</td><td>{bill.subTotal || 0}</td></tr>
                <tr><td>Total VAT</td><td>{bill.totalVat || 0}</td></tr>
                <tr><td>Other Charges</td><td>{bill.otherCharges || 0}</td></tr>
                <tr className="fw-bold bg-light">
                  <td>Total</td>
                  <td>{bill.amount?.toFixed?.(2) ?? bill.amount ?? 0}</td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>

        <div className="text-end mt-4">
          <p className="fw-bold">Authorized Signature</p>
        </div>
      </div>
    </div>
  );
};

export default ViewBillPage;
