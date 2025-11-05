// src/pages/ManagePurchaseOrder.js
import React, { useEffect, useState } from "react";
import api from "../../api";
import { Link } from "react-router-dom";
import { Table, Button, Form, Row, Col } from "react-bootstrap";
import "../../styles/compactTable.css"; // 👈 we'll create this small CSS file

export default function ManagePurchaseOrder() {
  const [orders, setOrders] = useState([]);
  const [filters, setFilters] = useState({ supplierName: "", from: "", to: "", location: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get("/purchase-orders")
      .then((res) => {
        console.log("Backend data:", res.data);
        const data = Array.isArray(res.data) ? res.data : [];
        setOrders(data);
      })
      .catch((err) => {
        console.error("Error fetching purchase orders:", err);
        setOrders([]);
      });
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/purchase-orders");
      const data = Array.isArray(res.data) ? res.data : res.data || [];
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch POs", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this Purchase Order?")) return;
    try {
      await api.delete(`/purchase-orders/${id}`);
      setOrders((p) => p.filter((o) => o.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete");
    }
  };

  const handleSearch = () => {
    fetchOrders();
  };

  return (
    <div className="container mt-4 compact-container">
      <div className="d-flex justify-content-between align-items-center mb-3 p-2 bg-primary text-white rounded">
        <h6 className="m-0">Manage Purchase Order</h6>
        <Link to="/add-purchase-order" className="btn btn-light btn-sm">
          + New Purchase Order
        </Link>
      </div>

      <Form className="mb-3">
        <Row className="g-2">
          <Col md={3}>
            <Form.Control
              size="sm"
              placeholder="Supplier Name"
              value={filters.supplierName}
              onChange={(e) => setFilters({ ...filters, supplierName: e.target.value })}
            />
          </Col>
          <Col md={2}>
            <Form.Control
              size="sm"
              type="date"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            />
          </Col>
          <Col md={2}>
            <Form.Control
              size="sm"
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            />
          </Col>
          <Col md={3}>
            <Form.Select
              size="sm"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            >
              <option value="">All Locations</option>
              <option>Shop</option>
              <option>Warehouse</option>
              <option>Abu Dhabi</option>
              <option>Dubai</option>
            </Form.Select>
          </Col>
          <Col md={2}>
            <Button onClick={handleSearch} className="w-100 btn-sm">
              Search
            </Button>
          </Col>
        </Row>
      </Form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <Table
          bordered
          hover
          responsive
          size="sm"
          className="compact-table text-sm align-middle"
        >
          <thead className="table-light">
            <tr>
              <th>S.No</th>
              <th>Date</th>
              <th>Purchase Order#</th>
              <th>Reference#</th>
              <th>Supplier Name</th>
              <th>Status</th>
              <th>Amount</th>
              <th>Receive Status</th>
              <th>Action</th>
              <th>Operation</th>
              <th>GRN</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan="11" className="text-center">
                  No purchase orders found
                </td>
              </tr>
            )}
            {orders.map((po, i) => (
              <tr key={po.id || i}>
                <td>{i + 1}</td>
                <td>{po.poDate ? new Date(po.poDate).toLocaleDateString() : "-"}</td>
                <td>
                  <Link to={`/purchase/view/${po.id}`}>
                    {po.poNumber || `PO-${po.id}`}
                  </Link>
                </td>
                <td>{po.referenceNo}</td>
                <td>{po.supplierName}</td>
                <td>{po.status}</td>
                <td>{po.grandTotal?.toFixed?.(2) ?? po.grandTotal ?? "0.00"}</td>
                <td></td>
                <td>
                  <Button size="sm" variant="primary" className="me-1 py-0 px-2">
                    Receive Items
                  </Button>
                  <Button size="sm" variant="outline-secondary" className="py-0 px-2">
                    History
                  </Button>
                </td>
                <td>
                  <Link
                    to={`/add-purchase-order?id=${po.id}`}
                    className="btn btn-warning btn-sm me-1 py-0 px-2"
                  >
                    Edit
                  </Link>
                  <Button
                    size="sm"
                    variant="danger"
                    className="py-0 px-2"
                    onClick={() => handleDelete(po.id)}
                  >
                    Delete
                  </Button>
                </td>
                <td>
                  <div className="d-flex flex-column gap-1">
                    <Button size="sm" variant="outline-primary" className="py-0 px-2">
                      View GRN History
                    </Button>
                    <Button size="sm" variant="primary" className="py-0 px-2">
                      Add GRN
                    </Button>
                    <Button size="sm" variant="success" className="py-0 px-2">
                      Add Bill From GRN
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
