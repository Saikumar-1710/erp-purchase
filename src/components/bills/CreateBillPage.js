import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Form, Row, Col, Button, Table } from "react-bootstrap";
import api from "../../api"; // ✅ make sure your api.js exports axios.create({ baseURL: "http://localhost:8080/api" })

// Helper: default item structure
const emptyItem = () => ({
  description: "",
  qty: 0,
  rate: 0,
  taxPercent: 0,
  discountPercent: 0,
  amount: 0,
});

export default function CreateBillPage() {
  const [searchParams] = useSearchParams();
  const poId = searchParams.get("poId");
  const navigate = useNavigate();

  const [po, setPo] = useState(null);
  const [bill, setBill] = useState({
    billNumber: `BN-${Date.now().toString().slice(-6)}`,
    billDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date().toISOString().slice(0, 10),
    projectNumber: "",
    supplierId: null,
    supplierName: "",
    reference: "",
    items: [emptyItem()],
    otherCharges: 0,
    totalAmount: 0,
    status: "OPEN",
  });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  // ✅ Load PO if poId is present
  useEffect(() => {
    if (poId) loadPO(poId);
  }, [poId]);

  const loadPO = async (id) => {
    try {
      const res = await api.get(`/purchase-orders/${id}`);
      const data = res.data;
      setPo(data);

      const items = (data.items || []).map((it) => ({
        description: it.itemName || it.itemCode || "",
        qty: it.qty || it.quantity || 0,
        rate: it.rate || 0,
        taxPercent: it.vat || it.taxPercent || 0,
        discountPercent: it.discount || it.discountPercent || 0,
        amount: it.amount || 0,
      }));

      const updatedBill = {
        ...bill,
        supplierId: data.supplierId || data.id,
        supplierName: data.supplierName || "",
        reference: data.poNumber || data.referenceNo || "",
        items: items.length ? items : [emptyItem()],
      };

      setBill(computeTotals(updatedBill));
    } catch (err) {
      console.error("Failed to load PO", err);
      alert("Failed to load PO data");
    }
  };

  // ✅ Handle item field change
  const updateItem = (idx, field, value) => {
    const items = [...bill.items];
    items[idx] = { ...items[idx], [field]: value };

    // Recalculate each item amount
    const qty = Number(items[idx].qty || 0);
    const rate = Number(items[idx].rate || 0);
    const discount = (Number(items[idx].discountPercent || 0) / 100) * (qty * rate);
    const taxable = qty * rate - discount;
    const tax = (Number(items[idx].taxPercent || 0) / 100) * taxable;
    items[idx].amount = +(taxable + tax).toFixed(2);

    setBill((b) => computeTotals({ ...b, items }));
  };

  // ✅ Add & Remove items
  const addItem = () => setBill((b) => computeTotals({ ...b, items: [...b.items, emptyItem()] }));
  const removeItem = (idx) =>
    setBill((b) => {
      const items = b.items.filter((_, i) => i !== idx);
      return computeTotals({ ...b, items });
    });

  // ✅ Compute Total
  const computeTotals = (current) => {
    let total = 0;
    (current.items || []).forEach((it) => (total += Number(it.amount || 0)));
    total += Number(current.otherCharges || 0);
    current.totalAmount = +total.toFixed(2);
    return { ...current };
  };

  // ✅ Handle Save
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        billNumber: bill.billNumber,
        billDate: bill.billDate,
        dueDate: bill.dueDate,
        projectNumber: bill.projectNumber,
        supplierId: bill.supplierId,
        supplierName: bill.supplierName,
        reference: bill.reference,
        items: bill.items.map((it) => ({
          description: it.description,
          quantity: Number(it.qty || 0),
          rate: Number(it.rate || 0),
          taxPercent: Number(it.taxPercent || 0),
          discountPercent: Number(it.discountPercent || 0),
          amount: Number(it.amount || 0),
        })),
        otherCharges: Number(bill.otherCharges || 0),
        totalAmount: Number(bill.totalAmount || 0),
        status: bill.status,
        sourcePoId: po?.id || null,
      };

      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("bill", JSON.stringify(payload));
        await api.post("/bills/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.post("/bills", payload);
      }

      alert("✅ Bill saved successfully");
      navigate("/bills");
    } catch (err) {
      console.error("Save bill failed", err);
      alert("❌ Failed to save bill");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mt-4">
      <h4 className="bg-info text-white p-2">
        Create Bill {po ? `(From PO ${po.poNumber})` : ""}
      </h4>

      <Form className="mt-3">
        {/* Bill Info */}
        <Row>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Bill Number</Form.Label>
              <Form.Control
                value={bill.billNumber}
                onChange={(e) => setBill({ ...bill, billNumber: e.target.value })}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Bill Date</Form.Label>
              <Form.Control
                type="date"
                value={bill.billDate}
                onChange={(e) => setBill({ ...bill, billDate: e.target.value })}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Due Date</Form.Label>
              <Form.Control
                type="date"
                value={bill.dueDate}
                onChange={(e) => setBill({ ...bill, dueDate: e.target.value })}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Project Number</Form.Label>
              <Form.Control
                value={bill.projectNumber}
                onChange={(e) => setBill({ ...bill, projectNumber: e.target.value })}
              />
            </Form.Group>
          </Col>
        </Row>

        {/* Supplier + Reference */}
        <Row className="mt-2">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Supplier</Form.Label>
              <Form.Control
                value={bill.supplierName}
                onChange={(e) => setBill({ ...bill, supplierName: e.target.value })}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Reference</Form.Label>
              <Form.Control
                value={bill.reference}
                onChange={(e) => setBill({ ...bill, reference: e.target.value })}
              />
            </Form.Group>
          </Col>
        </Row>

        <hr />
        <h6>Items</h6>

        {/* Items Table */}
        <Table bordered responsive>
          <thead className="table-light">
            <tr>
              <th>#</th>
              <th>Description</th>
              <th style={{ width: 100 }}>Qty</th>
              <th style={{ width: 120 }}>Rate</th>
              <th style={{ width: 120 }}>Discount %</th>
              <th style={{ width: 120 }}>Tax %</th>
              <th style={{ width: 140 }}>Amount</th>
              <th style={{ width: 80 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((it, idx) => (
              <tr key={idx}>
                <td>{idx + 1}</td>
                <td>
                  <Form.Control
                    value={it.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                  />
                </td>
                <td>
                  <Form.Control
                    type="number"
                    value={it.qty}
                    onChange={(e) => updateItem(idx, "qty", Number(e.target.value))}
                  />
                </td>
                <td>
                  <Form.Control
                    type="number"
                    value={it.rate}
                    onChange={(e) => updateItem(idx, "rate", Number(e.target.value))}
                  />
                </td>
                <td>
                  <Form.Control
                    type="number"
                    value={it.discountPercent}
                    onChange={(e) => updateItem(idx, "discountPercent", Number(e.target.value))}
                  />
                </td>
                <td>
                  <Form.Control
                    type="number"
                    value={it.taxPercent}
                    onChange={(e) => updateItem(idx, "taxPercent", Number(e.target.value))}
                  />
                </td>
                <td>{it.amount?.toFixed?.(2) ?? it.amount}</td>
                <td>
                  <Button size="sm" variant="danger" onClick={() => removeItem(idx)}>
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan={8} className="text-end">
                <Button onClick={addItem}>+ Add Item</Button>
              </td>
            </tr>
          </tbody>
        </Table>

        {/* File Upload + Totals */}
        <Row>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Attach File (PDF/Image)</Form.Label>
              <Form.Control type="file" onChange={(e) => setFile(e.target.files[0])} />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Table borderless size="sm">
              <tbody>
                <tr>
                  <td>Other Charges</td>
                  <td className="text-end">
                    <Form.Control
                      type="number"
                      value={bill.otherCharges}
                      onChange={(e) =>
                        setBill((b) => computeTotals({ ...b, otherCharges: Number(e.target.value) }))
                      }
                    />
                  </td>
                </tr>
                <tr className="fw-bold">
                  <td>Total</td>
                  <td className="text-end">{bill.totalAmount?.toFixed?.(2)}</td>
                </tr>
              </tbody>
            </Table>
            <div className="d-flex gap-2">
              <Button onClick={handleSave} disabled={saving} variant="success">
                {saving ? "Saving..." : "Save Bill"}
              </Button>
              <Button variant="secondary" onClick={() => navigate("/bills")}>
                Cancel
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
