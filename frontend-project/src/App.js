import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem('scms-auth')));
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'admin123' });
  const [message, setMessage] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [reports, setReports] = useState(null);
  const [activePage, setActivePage] = useState('supplier');

  const [supplierForm, setSupplierForm] = useState({ supplierCode: '', supplierName: '', telephone: '', address: '', email: '' });
  const [shipmentForm, setShipmentForm] = useState({ id: '', shipmentNumber: '', shipmentDate: '', shipmentStatus: '', destination: '' });
  const [deliveryForm, setDeliveryForm] = useState({ id: '', deliveryCode: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: '' });

  const fetchAll = async () => {
    try {
      const [supRes, shipRes, delRes] = await Promise.all([
        axios.get(`${API}/suppliers`),
        axios.get(`${API}/shipments`),
        axios.get(`${API}/deliveries`),
      ]);
      setSuppliers(supRes.data);
      setShipments(shipRes.data);
      setDeliveries(delRes.data);
    } catch (err) {
      setMessage('Unable to load records. Start the backend server first.');
    }
  };

  const fetchReports = async (range = 'monthly') => {
    try {
      const res = await axios.get(`${API}/reports`, { params: { range } });
      setReports(res.data);
    } catch (err) {
      setMessage('Reports are unavailable right now.');
    }
  };

  useEffect(() => {
    if (loggedIn) {
      fetchAll();
      fetchReports('monthly');
    }
  }, [loggedIn]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/login`, loginForm);
      if (res.data.ok) {
        localStorage.setItem('scms-auth', 'true');
        setLoggedIn(true);
        setMessage('Welcome to SupplyNet SCMS.');
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Login failed.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('scms-auth');
    setLoggedIn(false);
    setMessage('You have logged out.');
  };

  const saveSupplier = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/suppliers`, supplierForm);
      setSupplierForm({ supplierCode: '', supplierName: '', telephone: '', address: '', email: '' });
      fetchAll();
      setMessage('Supplier added successfully.');
    } catch (err) {
      setMessage('Supplier save failed.');
    }
  };

  const saveShipment = async (e) => {
    e.preventDefault();
    try {
      if (shipmentForm.id) {
        await axios.put(`${API}/shipments/${shipmentForm.id}`, shipmentForm);
      } else {
        await axios.post(`${API}/shipments`, shipmentForm);
      }
      setShipmentForm({ id: '', shipmentNumber: '', shipmentDate: '', shipmentStatus: '', destination: '' });
      fetchAll();
      setMessage(shipmentForm.id ? 'Shipment updated successfully.' : 'Shipment added successfully.');
    } catch (err) {
      setMessage('Shipment save failed.');
    }
  };

  const deleteShipment = async (id) => {
    try {
      await axios.delete(`${API}/shipments/${id}`);
      fetchAll();
      setMessage('Shipment deleted.');
    } catch (err) {
      setMessage('Failed to delete shipment.');
    }
  };

  const startEditShipment = (item) => {
    setShipmentForm({ id: item.id, shipmentNumber: item.shipmentNumber, shipmentDate: item.shipmentDate, shipmentStatus: item.shipmentStatus, destination: item.destination });
    setActivePage('shipment');
  };

  const saveDelivery = async (e) => {
    e.preventDefault();
    try {
      if (deliveryForm.id) {
        await axios.put(`${API}/deliveries/${deliveryForm.id}`, deliveryForm);
      } else {
        await axios.post(`${API}/deliveries`, deliveryForm);
      }
      setDeliveryForm({ id: '', deliveryCode: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: '' });
      fetchAll();
      setMessage(deliveryForm.id ? 'Delivery updated successfully.' : 'Delivery added successfully.');
    } catch (err) {
      setMessage('Delivery save failed.');
    }
  };

  const deleteDelivery = async (id) => {
    try {
      await axios.delete(`${API}/deliveries/${id}`);
      fetchAll();
      setMessage('Delivery deleted.');
    } catch (err) {
      setMessage('Failed to delete delivery.');
    }
  };

  const startEditDelivery = (item) => {
    setDeliveryForm({ id: item.id, deliveryCode: item.deliveryCode, deliveryDate: item.deliveryDate, quantityDelivered: item.quantityDelivered, deliveryStatus: item.deliveryStatus });
    setActivePage('delivery');
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white shadow-xl p-6 border border-slate-200">
          <h1 className="text-2xl font-bold text-slate-800">SupplyNet SCMS</h1>
          <p className="text-sm text-slate-500 mb-5">Login to manage suppliers, shipments and deliveries.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input className="w-full border rounded-lg p-3" value={loginForm.username} onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} placeholder="Username" />
            <input type="password" className="w-full border rounded-lg p-3" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="Password" />
            <button className="w-full bg-indigo-600 text-white rounded-lg p-3 font-semibold">Login</button>
          </form>
          {message && <p className="text-sm text-rose-600 mt-3">{message}</p>}
          <p className="text-xs text-slate-400 mt-4">Default credentials: admin / admin123</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <nav className="bg-slate-900 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h2 className="text-xl font-bold">SupplyNet SCMS</h2>
            <p className="text-xs text-slate-300">Responsive supply chain dashboard</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {['supplier', 'shipment', 'delivery', 'reports'].map((page) => (
              <button key={page} onClick={() => setActivePage(page)} className={`rounded-full px-4 py-2 capitalize ${activePage === page ? 'bg-indigo-500' : 'bg-slate-800 hover:bg-slate-700'}`}>
                {page}
              </button>
            ))}
            <button onClick={handleLogout} className="rounded-full bg-rose-500 px-4 py-2">Logout</button>
          </div>
        </div>
      </nav>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row">
        <aside className="w-full lg:w-80 space-y-6">
          <section className="rounded-2xl bg-white p-5 shadow border border-slate-200">
            <h3 className="text-lg font-semibold">Quick overview</h3>
            <p className="text-sm text-slate-500">Track supplier, shipment, and delivery activity from one place.</p>
            <div className="mt-4 grid gap-3">
              <div className="rounded-xl bg-indigo-50 p-3"><strong>{suppliers.length}</strong> suppliers</div>
              <div className="rounded-xl bg-emerald-50 p-3"><strong>{shipments.length}</strong> shipments</div>
              <div className="rounded-xl bg-amber-50 p-3"><strong>{deliveries.length}</strong> deliveries</div>
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 shadow border border-slate-200">
            <h3 className="text-lg font-semibold">Report filters</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {['daily', 'weekly', 'monthly'].map((range) => (
                <button key={range} onClick={() => fetchReports(range)} className="rounded-full bg-slate-100 px-3 py-2 text-sm capitalize hover:bg-slate-200">{range}</button>
              ))}
            </div>
            {reports && <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">Current range: <strong>{reports.range}</strong><br />Suppliers {reports.currentWindow.suppliers} / {reports.totals.suppliers}<br />Shipments {reports.currentWindow.shipments} / {reports.totals.shipments}<br />Deliveries {reports.currentWindow.deliveries} / {reports.totals.deliveries}</div>}
          </section>
        </aside>

        <section className="flex-1 space-y-6">
          {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}

          {activePage === 'supplier' && (
            <div className="rounded-2xl bg-white p-6 shadow border border-slate-200">
              <h3 className="text-xl font-semibold">Supplier Registration</h3>
              <p className="text-sm text-slate-500">Insert supplier records into SCMS.</p>
              <form onSubmit={saveSupplier} className="mt-4 grid gap-4 md:grid-cols-2">
                <input className="border rounded-lg p-3" placeholder="Supplier Code" value={supplierForm.supplierCode} onChange={(e) => setSupplierForm({ ...supplierForm, supplierCode: e.target.value })} required />
                <input className="border rounded-lg p-3" placeholder="Supplier Name" value={supplierForm.supplierName} onChange={(e) => setSupplierForm({ ...supplierForm, supplierName: e.target.value })} required />
                <input className="border rounded-lg p-3" placeholder="Telephone" value={supplierForm.telephone} onChange={(e) => setSupplierForm({ ...supplierForm, telephone: e.target.value })} required />
                <input className="border rounded-lg p-3" placeholder="Address" value={supplierForm.address} onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })} required />
                <input className="border rounded-lg p-3 md:col-span-2" placeholder="Email" type="email" value={supplierForm.email} onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })} required />
                <button className="md:col-span-2 rounded-xl bg-indigo-600 px-4 py-3 text-white font-semibold">Save Supplier</button>
              </form>
            </div>
          )}

          {activePage === 'shipment' && (
            <>
              <div className="rounded-2xl bg-white p-6 shadow border border-slate-200">
                <h3 className="text-xl font-semibold">Shipment Management</h3>
                <form onSubmit={saveShipment} className="mt-4 grid gap-4 md:grid-cols-2">
                  <input className="border rounded-lg p-3" placeholder="Shipment Number" value={shipmentForm.shipmentNumber} onChange={(e) => setShipmentForm({ ...shipmentForm, shipmentNumber: e.target.value })} required />
                  <input type="date" className="border rounded-lg p-3" value={shipmentForm.shipmentDate} onChange={(e) => setShipmentForm({ ...shipmentForm, shipmentDate: e.target.value })} required />
                  <input className="border rounded-lg p-3" placeholder="Status" value={shipmentForm.shipmentStatus} onChange={(e) => setShipmentForm({ ...shipmentForm, shipmentStatus: e.target.value })} required />
                  <input className="border rounded-lg p-3" placeholder="Destination" value={shipmentForm.destination} onChange={(e) => setShipmentForm({ ...shipmentForm, destination: e.target.value })} required />
                  <button className="md:col-span-2 rounded-xl bg-emerald-600 px-4 py-3 text-white font-semibold">{shipmentForm.id ? 'Update Shipment' : 'Save Shipment'}</button>
                </form>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow border border-slate-200 overflow-x-auto">
                <h3 className="text-xl font-semibold">Shipment List</h3>
                <table className="min-w-full mt-4 text-sm"><thead className="bg-slate-100 text-left"><tr><th className="p-2">#</th><th className="p-2">Shipment #</th><th className="p-2">Date</th><th className="p-2">Status</th><th className="p-2">Destination</th><th className="p-2">Actions</th></tr></thead><tbody>{shipments.map((item) => <tr key={item.id} className="border-t"><td className="p-2">{item.id}</td><td className="p-2">{item.shipmentNumber}</td><td className="p-2">{item.shipmentDate}</td><td className="p-2">{item.shipmentStatus}</td><td className="p-2">{item.destination}</td><td className="p-2 flex gap-2"><button onClick={() => startEditShipment(item)} className="rounded bg-amber-500 px-2 py-1 text-white">Edit</button><button onClick={() => deleteShipment(item.id)} className="rounded bg-rose-500 px-2 py-1 text-white">Delete</button></td></tr>)}</tbody></table>
              </div>
            </>
          )}

          {activePage === 'delivery' && (
            <>
              <div className="rounded-2xl bg-white p-6 shadow border border-slate-200">
                <h3 className="text-xl font-semibold">Delivery Management</h3>
                <form onSubmit={saveDelivery} className="mt-4 grid gap-4 md:grid-cols-2">
                  <input className="border rounded-lg p-3" placeholder="Delivery Code" value={deliveryForm.deliveryCode} onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryCode: e.target.value })} required />
                  <input type="date" className="border rounded-lg p-3" value={deliveryForm.deliveryDate} onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryDate: e.target.value })} required />
                  <input type="number" className="border rounded-lg p-3" placeholder="Quantity Delivered" value={deliveryForm.quantityDelivered} onChange={(e) => setDeliveryForm({ ...deliveryForm, quantityDelivered: e.target.value })} required />
                  <input className="border rounded-lg p-3" placeholder="Status" value={deliveryForm.deliveryStatus} onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryStatus: e.target.value })} required />
                  <button className="md:col-span-2 rounded-xl bg-emerald-600 px-4 py-3 text-white font-semibold">{deliveryForm.id ? 'Update Delivery' : 'Save Delivery'}</button>
                </form>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow border border-slate-200 overflow-x-auto">
                <h3 className="text-xl font-semibold">Delivery List</h3>
                <table className="min-w-full mt-4 text-sm"><thead className="bg-slate-100 text-left"><tr><th className="p-2">#</th><th className="p-2">Delivery #</th><th className="p-2">Date</th><th className="p-2">Quantity</th><th className="p-2">Status</th><th className="p-2">Actions</th></tr></thead><tbody>{deliveries.map((item) => <tr key={item.id} className="border-t"><td className="p-2">{item.id}</td><td className="p-2">{item.deliveryCode}</td><td className="p-2">{item.deliveryDate}</td><td className="p-2">{item.quantityDelivered}</td><td className="p-2">{item.deliveryStatus}</td><td className="p-2 flex gap-2"><button onClick={() => startEditDelivery(item)} className="rounded bg-amber-500 px-2 py-1 text-white">Edit</button><button onClick={() => deleteDelivery(item.id)} className="rounded bg-rose-500 px-2 py-1 text-white">Delete</button></td></tr>)}</tbody></table>
              </div>
            </>
          )}

          {activePage === 'reports' && (
            <div className="rounded-2xl bg-white p-6 shadow border border-slate-200">
              <h3 className="text-xl font-semibold">Supply Chain Reports</h3>
              <p className="text-sm text-slate-500">Daily, weekly and monthly summaries.</p>
              <div className="mt-4 grid gap-4 md:grid-cols-3">{['daily', 'weekly', 'monthly'].map((range) => <button key={range} onClick={() => fetchReports(range)} className="rounded-xl bg-slate-900 px-4 py-3 text-white">Generate {range.toUpperCase()} report</button>)}</div>
              {reports && <div className="mt-6 grid gap-4 md:grid-cols-3">{['suppliers', 'shipments', 'deliveries'].map((key) => <div className="rounded-xl bg-slate-50 p-4 border"><h4 className="text-sm uppercase tracking-wide text-slate-500">{key}</h4><p className="text-3xl font-bold">{reports.currentWindow[key]}</p><p className="text-xs text-slate-400">of {reports.totals[key]} total</p></div>)}</div>}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
