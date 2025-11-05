import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Table } from "react-bootstrap";
import api from "../../api";
import { useReactToPrint } from "react-to-print";

const ViewPaymentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payment, setPayment] = useState(null);
  const componentRef = useRef();

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const res = await api.get(`/payments/${id}`);
        setPayment(res.data);
      } catch (err) {
        console.error("Error fetching payment:", err);
      }
    };
    fetchPayment();
  }, [id]);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Payment_${id}`,
  });

  if (!payment) {
    return (
      <div className="container mt-5 text-center text-muted">
        <h5>Loading payment details...</h5>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="text-primary fw-bold mb-0">View Payment Made</h4>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" size="sm" onClick={() => navigate("/payments")}>
            ← All Payments
          </Button>
          <Button variant="outline-success" size="sm" onClick={handlePrint}>
            🖨️ Print / PDF
          </Button>
        </div>
      </div>

      {/* Printable Area */}
      <div
        ref={componentRef}
        className="p-4 bg-white border border-dark rounded shadow-sm"
        style={{ fontSize: "0.85rem", lineHeight: "1.4", borderWidth: "2px" }}
      >
        {/* Header Section */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
             {/* src="/logo192.png" */}
            <img
			  src="/logo1192.png"
              alt="Company Logo"
              style={{ height: "50px", marginBottom: "5px" }}
            />
            <h5 className="fw-bold mb-0">
              Transcold Air conditioner spare parts trading llc
            </h5>
            <p className="mb-0">Abu Dhabi</p>
          </div>
          <div className="text-end">
            <h6 className="fw-bold text-decoration-underline">PAYMENT MADE</h6>
            <p className="mb-0">
              <strong>Date:</strong>{" "}
              {new Date(payment.paymentDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Payment Info Section */}
        <Table bordered size="sm" className="mb-4 border-dark">
          <tbody>
            <tr>
              <td width="25%"><b>Payment Date</b></td>
              <td>{new Date(payment.paymentDate).toLocaleDateString()}</td>
              <td width="25%"><b>Payment Mode</b></td>
              <td>{payment.paymentMode}</td>
            </tr>
            <tr>
              <td><b>Reference Number</b></td>
              <td>{payment.reference || "-"}</td>
              <td><b>Paid To</b></td>
              <td>
                {payment.supplierName || "-"} <br />
                {payment.location || "Abu Dhabi, UAE"}
              </td>
            </tr>
          </tbody>
        </Table>

        {/* Payment For Section */}
        <div className="border border-dark mb-3 p-2">
          <Table bordered size="sm" className="mb-0 border-dark text-center">
            <thead className="table-light">
              <tr>
                <th>Bill No.</th>
                <th>Bill Date</th>
                <th>Bill Amount</th>
                <th>Payment Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{payment.billNumber || "-"}</td>
                <td>
                  {payment.billDate
                    ? new Date(payment.billDate).toLocaleDateString()
                    : "-"}
                </td>
                <td>{payment.billAmount?.toFixed(2) || "0.00"}</td>
                <td>{payment.amountPaid?.toFixed(2) || "0.00"}</td>
              </tr>
            </tbody>
          </Table>
        </div>

        {/* Amount Paid Section */}
        <div className="text-end mb-3">
          <div
            className="d-inline-block bg-success text-white px-4 py-2 fw-bold rounded"
            style={{ fontSize: "1rem", border: "1px solid #0a0" }}
          >
            Amount Paid: AED {payment.amountPaid?.toFixed(2) || "0.00"}
          </div>
        </div>

        {/* Footer Section */}
        <div className="d-flex justify-content-between mt-5">
          <p><strong>Receiver Signature</strong></p>
          <p><strong>Approver Signature</strong></p>
        </div>
      </div>
    </div>
  );
};

export default ViewPaymentPage;
