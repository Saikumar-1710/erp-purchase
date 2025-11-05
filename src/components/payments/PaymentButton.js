// src/components/payments/PaymentButton.js
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";

const PaymentButton = ({ billId }) => {
  const navigate = useNavigate();

  const handleRecordPayment = () => {
    navigate(`/payments/add?billId=${billId}`);
  };

  return (
    <Button variant="success" onClick={handleRecordPayment}>
      💳 Record Payment
    </Button>
  );
};

export default PaymentButton;
