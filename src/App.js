// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import ManagePurchaseOrder from "./components/purchase/ManagePurchaseOrder";
import AddPurchaseOrder from "./components/purchase/AddPurchaseOrder";
import ViewPurchaseOrder from "./components/purchase/ViewPurchaseOrder";
import PurchaseOrderItemsReceived from "./components/purchase/PurchaseOrderItemsReceived";
import ManageBills from "./components/bills/ManageBills";
import CreateBillPage from "./components/bills/CreateBillPage";
import ViewBillPage from "./components/bills/ViewBillPage";
import ManagePayments from "./components/payments/ManagePayments";
import AddPaymentPage from "./components/payments/AddPaymentPage";
import ViewPaymentPage from "./components/payments/ViewPaymentPage";

//import DebitNotePage from "./components/purchase/DebitNotePage";

function App() {
  return (
    <Router>
      <div className="d-flex" style={{ minHeight: "100vh" }}>
        {/* ✅ Sidebar */}
        <div
          className="bg-light border-end p-3"
          style={{ width: "250px", minHeight: "100vh" }}
        >
          <h4 className="text-primary mb-4 text-center">ERP Module</h4>

          <div className="accordion" id="sidebarAccordion">
            {/* Purchase Dropdown */}
            <div className="accordion-item border-0">
              <h2 className="accordion-header" id="headingPurchase">
                <button
                  className="accordion-button collapsed fw-bold"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapsePurchase"
                  aria-expanded="false"
                  aria-controls="collapsePurchase"
                >
                  Purchase
                </button>
              </h2>
              <div
                id="collapsePurchase"
                className="accordion-collapse collapse show"
                aria-labelledby="headingPurchase"
                data-bs-parent="#sidebarAccordion"
              >
                <div className="accordion-body p-0">
                  <ul className="list-group list-group-flush">
                    <li className="list-group-item border-0 ps-4">
                      <Link to="/purchase-orders" className="text-decoration-none text-dark">
                        Manage PO
                      </Link>
                    </li>
                    <li className="list-group-item border-0 ps-4">
                      <Link to="/bills" className="text-decoration-none text-dark">
                        Bill
                      </Link>
                    </li>
                    <li className="list-group-item border-0 ps-4">
                      <Link to="/payments" className="text-decoration-none text-dark">
                        Payment
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ Main Content */}
        <div className="flex-grow-1 p-4">
          <h2 className="text-primary mb-4">ERP Purchase Module</h2>

          <Routes>
            {/* Purchase Routes */}
            <Route path="/" element={<ManagePurchaseOrder />} />
            <Route path="/purchase-orders" element={<ManagePurchaseOrder />} />
            <Route path="/add-purchase-order" element={<AddPurchaseOrder />} />
            <Route path="/purchase/view/:id" element={<ViewPurchaseOrder />} />
            <Route path="/purchase/receive/:id" element={<PurchaseOrderItemsReceived />} />
			<Route path="/purchase/items-received/:id" element={<PurchaseOrderItemsReceived />} />

            {/* Bill Routes */}
            <Route path="/bills" element={<ManageBills />} />
            <Route path="/bills/create" element={<CreateBillPage />} />
            <Route path="/bills/view/:id" element={<ViewBillPage />} />
            <Route path="/bills/edit/:id" element={<CreateBillPage />} />

            {/* Payment Routes */}
            <Route path="/payments" element={<ManagePayments />} />
            <Route path="/payments/add" element={<AddPaymentPage />} />
            <Route path="/payments/view/:id" element={<ViewPaymentPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
