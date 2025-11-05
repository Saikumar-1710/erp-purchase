import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button, Table } from "react-bootstrap";
import { useReactToPrint } from "react-to-print";
import api from "../../api";

export default function ViewPurchaseOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [po, setPo] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    api
      .get(`/purchase-orders/${id}`)
      .then((res) => setPo(res.data))
      .catch((err) => console.error("Failed to load PO:", err))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  if (loading) return <p className="m-4">Loading Purchase Order...</p>;
  if (!po) return <p className="m-4 text-danger">Purchase Order not found</p>;

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="text-primary">View Purchase Order</h4>
        <div>
          <Link to="/purchase/manage" className="btn btn-secondary me-2">
            All Purchase Orders
          </Link>
          <Link to="/add-purchase-order" className="btn btn-primary">
            + New Purchase Order
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="d-flex align-items-center gap-2 mb-3 p-2 bg-light border rounded">
        <Button variant="outline-primary" size="sm" onClick={() => navigate(`/purchase/edit/${id}`)}>
          ✏️ Edit
        </Button>
        <Button variant="outline-danger" size="sm" onClick={() => alert("Delete feature coming soon!")}>
          🗑️ Delete
        </Button>
        <Button variant="outline-success" size="sm">
          📄 PDF
        </Button>
        <Button variant="outline-dark" size="sm" onClick={handlePrint}>
          🖨️ Print
        </Button>
        <Button variant="outline-warning" size="sm">
          🧾 Letterhead
        </Button>
        <Button variant="outline-info" size="sm">
          📧 Email
        </Button>
        <Button variant="outline-secondary" size="sm">
          📎 Attach
        </Button>
        <Button
          variant="success"
          size="sm"
          onClick={() => navigate(`/purchase/items-received/${id}`)}
        >
          💰 Convert to Bill
        </Button>
        <Button variant="outline-secondary" size="sm">
          More ▾
        </Button>
      </div>

      {/* Purchase Order Printable Section */}
      <div
        ref={printRef}
        className="border border-dark p-4 bg-white shadow-sm rounded"
        style={{
          fontSize: "0.85rem",
          lineHeight: "1.4",
          borderWidth: "2px",
        }}
      >
        {/* Company Header */}
        <div className="text-center mb-3">
          <h5 className="fw-bold mb-1">
            {po.companyName || "Transcold Air Conditioner Spare Parts Trading LLC"}
          </h5>
          <p className="mb-1">{po.companyLocation || "Abu Dhabi, UAE"}</p>
          <h5 className="text-end fw-bold mb-1">Purchase Order</h5>
          <p className="text-end mb-0">TRN: {po.trn || "123456789101111"}</p>
        </div>

        {/* Basic Info Table */}
        <Table bordered size="sm" className="mb-3 border-dark">
          <tbody>
            <tr>
              <td><b>Order No.</b></td>
              <td>{po.poNumber || `PO-${po.id}`}</td>
              <td><b>Order Date</b></td>
              <td>{po.poDate ? new Date(po.poDate).toLocaleDateString() : "-"}</td>
            </tr>
            <tr>
              <td><b>Expiry Date</b></td>
              <td>{po.expiryDate ? new Date(po.expiryDate).toLocaleDateString() : "-"}</td>
              <td><b>Reference No.</b></td>
              <td>{po.referenceNo || "-"}</td>
            </tr>
            <tr>
              <td><b>Vendor Address</b></td>
              <td colSpan="3">
                {po.supplierName || "N/A"}, {po.location || "Abu Dhabi, UAE"}
              </td>
            </tr>
          </tbody>
        </Table>

        {/* Items Table */}
        <Table bordered responsive size="sm" className="border-dark">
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
            {po.items && po.items.length > 0 ? (
              po.items.map((item, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{item.itemName}</td>
                  <td>{item.qty}</td>
                  <td>{item.rate}</td>
                  <td>{item.discount || 0}</td>
                  <td>{item.vat || 0}</td>
                  <td>{item.vatAmount || 0}</td>
                  <td>{item.amount}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center">
                  No items found
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        {/* Totals Section */}
        <div className="row mt-3">
          <div className="col-md-6">
            <p>
              <b>Amount in Words:</b><br />
              {po.amountInWords || "One Thousand One Hundred Dirhams"}
            </p>
            <p><b>Notes:</b> {po.notes || "-"}</p>
            <p><b>Terms & Conditions:</b> {po.terms || "-"}</p>
          </div>
          <div className="col-md-6 text-end">
            <Table bordered size="sm" className="w-auto ms-auto border-dark">
              <tbody>
                <tr><td>Total Discount</td><td>{po.totalDiscount || 0}</td></tr>
                <tr><td>Sub Total</td><td>{po.subTotal || po.grandTotal || 0}</td></tr>
                <tr><td>Total VAT</td><td>{po.totalVat || 0}</td></tr>
                <tr><td>Other Charges</td><td>{po.otherCharges || 0}</td></tr>
                <tr className="fw-bold border-top border-dark">
                  <td>Total</td>
                  <td>{po.grandTotal?.toFixed?.(2) ?? po.grandTotal ?? 0}</td>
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
}
