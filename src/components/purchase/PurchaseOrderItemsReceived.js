// src/components/purchase/PurchaseOrderItemsReceived.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Form, Row, Col, Table, Button } from "react-bootstrap";

const PurchaseOrderItemsReceived = () => {
  const { id } = useParams(); // PO ID
  const navigate = useNavigate();
  const [poData, setPoData] = useState(null);

  // Load PO data by ID
  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/purchase-orders/${id}`)
      .then((res) => {
        setPoData(res.data);
      })
      .catch((err) => console.error("Error fetching PO:", err));
  }, [id]);

  // Handle save
  const handleSave = async () => {
    const billPayload = {
      billNo: `BN${Math.floor(1000 + Math.random() * 9000)}`, // auto generate
      referenceNo: poData.orderNumber,
      supplierName: poData.supplierName,
      billDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date().toISOString().slice(0, 10),
      location: "Shop",
      amount: poData.totalAmount,
      amountPaid: 0,
      balanceDue: poData.totalAmount,
      notes: "Auto-generated from PO",
    };

    try {
      await axios.post("http://localhost:8080/api/bills", billPayload);
      navigate("/bills");
    } catch (err) {
      console.error("Error saving bill:", err);
    }
  };


  if (!poData) return <div className="text-center mt-4">Loading...</div>;

  return (
    <div className="container mt-3">
      <h4 className="bg-primary text-white p-2 rounded">
        Purchase Order Items Receive
      </h4>

      <Form>
        <Row className="mb-3">
          <Col md={3}>
            <Form.Group>
              <Form.Label>Location</Form.Label>
              <Form.Select>
                <option>Shop</option>
                <option>Warehouse</option>
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Label>Bill Ledger</Form.Label>
              <Form.Control value="Purchase" readOnly />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Label>Supplier Name</Form.Label>
              <Form.Control value={poData.supplierName} readOnly />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Label>Address</Form.Label>
              <Form.Control value={poData.supplierAddress || "Abu Dhabi, UAE"} readOnly />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={3}>
            <Form.Group>
              <Form.Label>Bill#</Form.Label>
              <Form.Control placeholder="Auto Generated e.g. BN071" />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Label>Order Number#</Form.Label>
              <Form.Control value={poData.orderNumber} readOnly />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Label>Bill Date</Form.Label>
              <Form.Control type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Label>Due Date</Form.Label>
              <Form.Control type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
            </Form.Group>
          </Col>
        </Row>

        {/* Item Table */}
        <h5 className="mt-4">Item Details</h5>
        <Table bordered responsive>
          <thead className="table-light">
            <tr>
              <th>Category</th>
              <th>Subcategory</th>
              <th>Item</th>
              <th>PO Quantity</th>
              <th>Received Quantity</th>
              <th>Receive Quantity</th>
              <th>Rate</th>
              <th>Amount</th>
              <th>Tax Value (%)</th>
            </tr>
          </thead>
          <tbody>
            {poData.items.map((item, idx) => (
              <tr key={idx}>
                <td>{item.category}</td>
                <td>{item.subcategory}</td>
                <td>{item.itemName}</td>
                <td>{item.quantity}</td>
                <td>{item.receivedQuantity || 0}</td>
                <td>
                  <Form.Control type="number" defaultValue={item.quantity} />
                </td>
                <td>{item.rate}</td>
                <td>{item.amount}</td>
                <td>{item.taxValue || 0}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        {/* Summary Section */}
        <Row className="justify-content-end">
          <Col md={4}>
            <Table borderless>
              <tbody>
                <tr>
                  <td>Sub Total</td>
                  <td className="text-end">{poData.subTotal || 0}</td>
                </tr>
                <tr>
                  <td>Total Discount</td>
                  <td className="text-end">{poData.discount || 0}</td>
                </tr>
                <tr>
                  <td>Gross Total</td>
                  <td className="text-end">{poData.grossTotal || 0}</td>
                </tr>
                <tr>
                  <td>Total Tax</td>
                  <td className="text-end">{poData.totalTax || 0}</td>
                </tr>
                <tr>
                  <td>Other Charges</td>
                  <td>
                    <Form.Control type="number" placeholder="0" />
                  </td>
                </tr>
                <tr className="fw-bold">
                  <td>Total</td>
                  <td className="text-end">{poData.totalAmount || 0}</td>
                </tr>
              </tbody>
            </Table>
          </Col>
        </Row>

        {/* Attachments + Notes */}
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Attach Files</Form.Label>
              <Form.Control type="file" multiple />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Notes</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="Enter any notes..." />
            </Form.Group>
          </Col>
        </Row>

        {/* Buttons */}
        <div className="text-end">
          <Button variant="secondary" className="me-2" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default PurchaseOrderItemsReceived;
