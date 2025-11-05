// src/pages/AddPurchaseOrder.js
import React, { useEffect, useState } from "react";
import api from '../../api';
import { useNavigate, useSearchParams } from "react-router-dom";
import { Row, Col, Form, Button, Table, InputGroup } from "react-bootstrap";

const categories = {
  "Air Conditioning": ["Compressor", "Filters", "Thermostat"],
  Electronics: ["Wiring", "Switch", "Motor"],
  Plumbing: ["Pipe", "Valve", "Fittings"],
};

const emptyItem = () => ({
  category: "",
  subcategory: "",
  itemCode: "",
  itemName: "",
  quantity: 1,
  rate: 0,
  discountPercent: 0,
  taxPercent: 0,
  amount: 0,
  isTaxExempt: false
});

export default function AddPurchaseOrder() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("id");

  const [po, setPo] = useState({
    location: "Shop",
    poType: "Domestic",
    supplierName: "",
    poNumber: "",
    referenceNo: "",
    poDate: new Date().toISOString().slice(0, 10),
    remark: "",
    projectNumber: "",
    discountAtItemLevel: true,
    items: [emptyItem()],
    subtotal: 0,
    totalDiscount: 0,
	grossTotal:0,
    totalTax: 0,
    otherCharges: 0,
    grandTotal: 0,
    deliveryTo: "Organization",
    customerDetails: "",
    emailTo: "info@transcold.ae"
  });

  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editId) {
      loadPo(editId);
    } else {
      // generate PO number client-side as friendly id (backend also generates)
      setPo((p) => ({ ...p, poNumber: `PO-${Date.now().toString().slice(-6)}` }));
    }
  }, [editId]);

  const loadPo = async (id) => {
    try {
      const res = await api.get(`/purchase-orders/${id}`);
      const data = res.data;
      // ensure items exist
      data.items = data.items && data.items.length ? data.items : [emptyItem()];
      setPo({ ...po, ...data });
    } catch (err) {
      console.error("Failed to load PO", err);
    }
  };

  const updateItem = (index, field, value) => {
    const items = [...po.items];
    items[index] = { ...items[index], [field]: value };

    // recalc amount for that item
    const qty = Number(items[index].quantity || 0);
    const rate = Number(items[index].rate || 0);
    const discountPercent = Number(items[index].discountPercent || 0);
    const taxPercent = Number(items[index].taxPercent || 0);
    const base = qty * rate;
    const discount = (discountPercent / 100) * base;
    const taxable = base - discount;
    const tax = items[index].isTaxExempt ? 0 : (taxPercent / 100) * taxable;
    items[index].amount = +(taxable + tax).toFixed(2);

    setPo((p) => ({ ...p, items }, computeTotals({ ...po, items })));
  };

  const addItem = () => {
    setPo((p) => {
      const items = [...p.items, emptyItem()];
      return computeTotals({ ...p, items });
    });
  };

  const removeItem = (idx) => {
    setPo((p) => {
      const items = p.items.filter((_, i) => i !== idx);
      return computeTotals({ ...p, items });
    });
  };

  const computeTotals = (currentPo) => {
    const items = currentPo.items || [];
    let subtotal = 0, totalDiscount = 0, totalTax = 0;
    items.forEach(it => {
      const qty = Number(it.quantity || 0);
      const rate = Number(it.rate || 0);
      const base = qty * rate;
      const discount = base * ((Number(it.discountPercent) || 0) / 100);
      const taxable = base - discount;
      const tax = (it.isTaxExempt ? 0 : taxable * ((Number(it.taxPercent) || 0) / 100));
      subtotal += base;
      totalDiscount += discount;
      totalTax += tax;
    });
    const other = Number(currentPo.otherCharges || 0);
    const grand = +(subtotal - totalDiscount + totalTax + other).toFixed(2);
    currentPo.subtotal = +subtotal.toFixed(2);
    currentPo.totalDiscount = +totalDiscount.toFixed(2);
    currentPo.totalTax = +totalTax.toFixed(2);
    currentPo.grandTotal = grand;
    return currentPo;
  };

  const handleChange = (field, value) => {
    setPo((p) => ({ ...computeTotals({ ...p, [field]: value }), [field]: value } ?? {}));
    setPo((p) => ({ ...p, [field]: value })); // ensure simple fields updated
  };

  const handleSave = async (status = "PUBLISHED") => {
    // status could be DRAFT or PUBLISHED
    setSaving(true);
    try {
      const payload = {
        ...po,
        status,
        items: po.items.map(it => ({
          category: it.category,
          subcategory: it.subcategory,
          itemCode: it.itemCode,
          itemName: it.itemName,
          quantity: Number(it.quantity || 0),
          rate: Number(it.rate || 0),
          discountPercent: Number(it.discountPercent || 0),
          taxPercent: Number(it.taxPercent || 0),
          amount: Number(it.amount || 0),
          isTaxExempt: !!it.isTaxExempt
        }))
      };

      let res;
      if (editId) {
        res = await api.put(`/purchase-orders/${editId}`, payload);
      } else {
        res = await api.post("/purchase-orders", payload);
      }

      const saved = res.data;
      // upload file if present
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        try {
          await api.post(`/purchase-orders/${saved.id}/attachment`, fd, {
            headers: { "Content-Type": "multipart/form-data" }
          });
        } catch (e) {
          console.warn("Attachment upload failed", e);
        }
      }

      alert("Saved successfully");
      navigate("/manage-purchase-order");
    } catch (err) {
      console.error("Save failed", err);
      alert("Failed to save purchase order");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mt-4">
      <h4 className="bg-info text-white p-2">Add New Purchase Order</h4>

      <Form className="mt-3">
        <Row>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Location</Form.Label>
              <Form.Select value={po.location} onChange={(e) => setPo({ ...po, location: e.target.value })}>
                <option>Shop</option>
                <option>Warehouse</option>
                <option>Abu Dhabi</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Purchase Order Type</Form.Label>
              <Form.Select value={po.poType} onChange={(e) => setPo({ ...po, poType: e.target.value })}>
                <option>Domestic</option>
                <option>Import</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Supplier Name</Form.Label>
              <Form.Control value={po.supplierName} onChange={(e) => setPo({ ...po, supplierName: e.target.value })} />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Purchase Order#</Form.Label>
              <Form.Control value={po.poNumber} disabled />
            </Form.Group>
          </Col>
        </Row>

        <Row>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Reference</Form.Label>
              <Form.Control value={po.referenceNo} onChange={(e) => setPo({ ...po, referenceNo: e.target.value })} />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Date</Form.Label>
              <Form.Control type="date" value={po.poDate} onChange={(e) => setPo({ ...po, poDate: e.target.value })} />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Remark</Form.Label>
              <Form.Control value={po.remark} onChange={(e) => setPo({ ...po, remark: e.target.value })} />
            </Form.Group>
          </Col>
        </Row>
		<hr />
		<h5>Purchase Order Type</h5>
		<select className="form-select mb-3" name="purchaseOrderType">
		  <option value="">-- Select Discount Type --</option>
		  <option value="2">10 Items — 2% Discount</option>
		  <option value="5">20 Items — 5% Discount</option>
		  <option value="40">100 Items — 40% Discount</option>
		  <Form><Button variant="#" onClick={() => handleSave("")} disabled={saving}>Select Item from Indent Iteam</Button></Form>
		</select>

        <hr />
        <h6>Select Items From Indent Items</h6>

        <Table bordered responsive>
          <thead className="table-light">
            <tr>
			  <th>Category</th>
			  <th>Subcategory</th>
              <th>Item Code</th>
              <th>Item</th>
              <th style={{width: "80px"}}>Qty</th>
              <th style={{width: "110px"}}>Rate</th>
              <th style={{width: "110px"}}>Discount (%)</th>
              <th style={{width: "110px"}}>Tax (%)</th>
              <th style={{width: "120px"}}>Amount</th>
              <th style={{width: "80px"}}>Action</th>
            </tr>
          </thead>
          <tbody>
            {po.items.map((it, idx) => (
              <tr key={idx}>
			  <td><Form.Select value={it.category} onChange={(e) => updateItem(idx, "category", e.target.value)}>
                  <option value="">--Select--</option>
                  {Object.keys(categories).map((cat) => (<option key={cat}>{cat}</option>))}</Form.Select></td>
              <td><Form.Select value={it.subcategory} onChange={(e) => updateItem(idx, "subcategory", e.target.value)}>
                  <option value="">--Select--</option> {categories[it.category]?.map((sub) => (<option key={sub}>{sub}</option>))}</Form.Select></td>
                <td><Form.Control value={it.itemCode} onChange={(e)=> updateItem(idx,"itemCode", e.target.value)} /></td>
                <td><Form.Control value={it.itemName} onChange={(e)=> updateItem(idx,"itemName", e.target.value)} /></td>
                <td><Form.Control type="number" value={it.quantity} onChange={(e)=> updateItem(idx,"quantity", Number(e.target.value))} /></td>
                <td><Form.Control type="number" value={it.rate} onChange={(e)=> updateItem(idx,"rate", Number(e.target.value))} /></td>
                <td><Form.Control type="number" value={it.discountPercent} onChange={(e)=> updateItem(idx,"discountPercent", Number(e.target.value))} /></td>
                <td>
                  <InputGroup>
                    <Form.Control type="number" value={it.taxPercent} onChange={(e)=> updateItem(idx,"taxPercent", Number(e.target.value))} />
                    <InputGroup.Text>
                      <Form.Check checked={it.isTaxExempt} onChange={(e)=> updateItem(idx,"isTaxExempt", e.target.checked)} />
                    </InputGroup.Text>
                  </InputGroup>
                </td>
                <td>{it.amount?.toFixed?.(2) ?? it.amount}</td>
                <td>
                  <Button variant="danger" size="sm" onClick={() => removeItem(idx)}>Remove</Button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan={10} className="text-end">
                <Button onClick={addItem} variant="secondary">Add Item</Button>
              </td>
            </tr>
          </tbody>
        </Table>

        {/* Summary */}
        <Row className="mt-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Attach File (jpg/pdf)</Form.Label>
              <Form.Control type="file" onChange={(e) => setFile(e.target.files[0])} />
            </Form.Group>
            <Form.Group className="mt-2">
              <Form.Label>Terms & Conditions</Form.Label>
              <Form.Control as="textarea" rows={4} value={po.terms} onChange={(e)=> setPo({...po, terms: e.target.value})} />
            </Form.Group>
            <Form.Group className="mt-2">
              <Form.Label>Deliver To</Form.Label>
              <div>
                <Form.Check inline label="Organization" name="deliver" type="radio" checked={po.deliveryTo==="Organization"} onChange={()=> setPo({...po, deliveryTo: "Organization"})} />
                <Form.Check inline label="Customer" name="deliver" type="radio" checked={po.deliveryTo==="Customer"} onChange={()=> setPo({...po, deliveryTo: "Customer"})} />
              </div>
              {po.deliveryTo === "Customer" && <Form.Control className="mt-2" placeholder="Customer details" value={po.customerDetails} onChange={(e)=> setPo({...po, customerDetails: e.target.value})} />}
            </Form.Group>
          </Col>

          <Col md={6}>
            <Table borderless size="sm">
              <tbody>
                <tr>
                  <td>Sub Total</td>
                  <td className="text-end">{po.subtotal?.toFixed?.(2) ?? "0.00"}</td>
                </tr>
                <tr>
                  <td>Total Discount</td>
                  <td className="text-end">{po.totalDiscount?.toFixed?.(2) ?? "0.00"}</td>
                </tr>
                <tr>
                  <td>Gross Total</td>
                  <td className="text-end">{po.grossTotal?.toFixed?.(2) ?? "0.00"}</td>
                </tr>
                <tr>
                  <td>Total Tax</td>
                  <td className="text-end">{po.totalTax?.toFixed?.(2) ?? "0.00"}</td>
                </tr>
                <tr>
                  <td>Other Charges</td>
                  <td className="text-end">
                    <Form.Control type="number" value={po.otherCharges} onChange={(e) => setPo(computeTotals({...po, otherCharges: Number(e.target.value)}))} />
                  </td>
                </tr>
                <tr className="fw-bold">
                  <td>Total</td>
                  <td className="text-end">{po.grandTotal?.toFixed?.(2) ?? "0.00"}</td>
                </tr>
              </tbody>
			  
            </Table>
		      
          </Col>
        </Row>
		
		{/* Email Checkbox */}
        <Form.Group className="mt-3">
          <Form.Check
            type="checkbox"
            label="info@transcold.ae"
            checked={po.emailTo === "info@transcold.ae"}
            onChange={(e) =>
              setPo({
                ...po,
                emailTo: e.target.checked ? "info@transcold.ae" : "",
              })
            }
          />
        </Form.Group>
		
		<div class="d-flex gap-2 justify-content-center align-items-center">
	      <Button variant="success" onClick={() => handleSave("PUBLISHED")} disabled={saving}>Save</Button>
	      <Button variant="secondary" onClick={() => handleSave("DRAFT")} disabled={saving}>Save as Draft</Button>
	      <Button variant="outline-secondary" onClick={() => navigate("/manage-purchase-order")}>Cancel</Button>
	    </div>

      </Form>
    </div>
  );
}
