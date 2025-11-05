// src/components/payments/AddPaymentPage.js
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Form, Row, Col, Button } from "react-bootstrap";
import axios from "axios";

const AddPaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const bill = location.state?.bill;

  const [paymentData, setPaymentData] = useState({
    paymentNo: `PMT${Math.floor(1000 + Math.random() * 9000)}`,
    paymentDate: new Date().toISOString().slice(0, 10),
    billNo: bill?.billNo || "",
    supplierName: bill?.supplierName || "",
    referenceNo: bill?.referenceNo || "",
    amount: bill?.amount || 0,
    amountPaid: bill?.amountPaid || 0,
    balanceDue: bill?.balanceDue || bill?.amount || 0,
    paymentMode: "Cash",
    notes: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    try {
      await axios.post("http://localhost:8080/api/payments", paymentData);
      alert("Payment Recorded Successfully!");
      navigate("/payments");
    } catch (err) {
      console.error("Error saving payment:", err);
      alert("Error saving payment!");
    }
  };

  return (
    <div className="container mt-4">
      <h4 className="bg-success text-white p-2 rounded">Add New Payment Made</h4>

      <Form>
        <Row className="mb-3">
          <Col md={3}>
            <Form.Group>
              <Form.Label>Payment No</Form.Label>
              <Form.Control
                name="paymentNo"
                value={paymentData.paymentNo}
                readOnly
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Payment Date</Form.Label>
              <Form.Control
                type="date"
                name="paymentDate"
                value={paymentData.paymentDate}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Bill No</Form.Label>
              <Form.Control
                name="billNo"
                value={paymentData.billNo}
                readOnly
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Reference No</Form.Label>
              <Form.Control
                name="referenceNo"
                value={paymentData.referenceNo}
                readOnly
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Group>
              <Form.Label>Supplier Name</Form.Label>
              <Form.Control
                name="supplierName"
                value={paymentData.supplierName}
                readOnly
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label>Payment Mode</Form.Label>
              <Form.Select
                name="paymentMode"
                value={paymentData.paymentMode}
                onChange={handleChange}
              >
                <option>Cash</option>
                <option>Bank Transfer</option>
                <option>Cheque</option>
                <option>Credit Card</option>
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label>Amount</Form.Label>
              <Form.Control
                type="number"
                name="amount"
                value={paymentData.amount}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Group>
              <Form.Label>Amount Paid</Form.Label>
              <Form.Control
                type="number"
                name="amountPaid"
                value={paymentData.amountPaid}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label>Balance Due</Form.Label>
              <Form.Control
                type="number"
                name="balanceDue"
                value={paymentData.balanceDue}
                readOnly
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={1}
                name="notes"
                placeholder="Enter remarks..."
                value={paymentData.notes}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row>

        <div className="text-end">
          <Button variant="secondary" className="me-2" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Payment
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default AddPaymentPage;
