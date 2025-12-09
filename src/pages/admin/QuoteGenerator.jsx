import { useState } from 'react';
import { Plus, Trash2, FileDown, DollarSign } from 'lucide-react';

const PRICE_TABLE = [
  { type: 'Used Regular Size (48" x 40") - Grade 1', description: 'Sturdy, high-quality used pallets with no defects.', price: 10 },
  { type: 'Used Regular Size (48" x 40") - Grade 2', description: 'Used pallets with repairs, still reliable.', price: 8 },
  { type: '4-Way Block Pallets', description: 'Versatile used pallets allowing 4-way forklift access.', price: 6 },
  { type: 'Euro Pallets (31" x 47")', description: 'Smaller pallets for international shipping.', price: 5 },
  { type: 'Large Pallets (48" x 48") - Used', description: 'Used pallets for heavy or bulky items.', price: 14 },
  { type: 'New Regular Size (48" x 40") - Grade 1', description: 'Brand new, top-quality pallets with no defects.', price: 12 },
  { type: 'New Regular Size (48" x 40") - Grade 2', description: 'New pallets with minor imperfections.', price: 10 },
  { type: 'Large Pallets (48" x 48") - New', description: 'New pallets designed for larger loads.', price: 20 },
  { type: 'Custom Made Pallets', description: 'Custom solutions (pricing on requirements).', price: null },
];

const QuoteGenerator = () => {
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [items, setItems] = useState([
    { type: PRICE_TABLE[0].type, qty: 10 },
  ]);
  const [notes, setNotes] = useState('Prices include our standard terms. Delivery available. Custom pallets on request.');

  const addItem = () => {
    setItems([...items, { type: PRICE_TABLE[0].type, qty: 10 }]);
  };

  const updateItem = (idx, field, value) => {
    const next = [...items];
    next[idx][field] = field === 'qty' ? Number(value) || 0 : value;
    setItems(next);
  };

  const removeItem = (idx) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const lookupPrice = (type) => PRICE_TABLE.find(p => p.type === type)?.price ?? null;

  const rows = items.map(item => {
    const price = lookupPrice(item.type);
    const total = price != null ? price * item.qty : 0;
    return { ...item, price, total };
  });

  const grandTotal = rows.reduce((sum, r) => sum + (r.total || 0), 0);

  const generateQuote = () => {
    const date = new Date();
    const formattedDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const quoteNumber = `Q-${date.getFullYear()}-${String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0')}`;
    
    const htmlRows = rows.map(r => `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;color:#1f2937;">${r.type}</td>
        <td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;text-align:center;color:#1f2937;">${r.qty}</td>
        <td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;text-align:right;color:#1f2937;">${r.price != null ? `$${r.price.toFixed(2)}` : 'Custom'}</td>
        <td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;text-align:right;color:#1f2937;font-weight:600;">${r.price != null ? `$${r.total.toFixed(2)}` : 'TBD'}</td>
      </tr>
    `).join('');

    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Quotation - ${company || 'A2Z Pallets'}</title>
          <style>
            @media print {
              @page { margin: 0.75in; }
              body { margin: 0; }
            }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Arial', 'Helvetica', sans-serif; 
              color: #1f2937; 
              background: #ffffff;
              line-height: 1.5;
              max-width: 900px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 25px;
              padding-bottom: 15px;
              border-bottom: 3px solid #1e40af;
            }
            .header-left h1 {
              font-size: 28px;
              font-weight: 700;
              color: #1e40af;
              margin-bottom: 4px;
              letter-spacing: 0.5px;
            }
            .header-left .subtitle {
              font-size: 13px;
              color: #64748b;
              font-weight: 400;
            }
            .header-right {
              text-align: right;
            }
            .quote-number {
              font-size: 18px;
              font-weight: 700;
              color: #1e40af;
              margin-bottom: 4px;
            }
            .quote-date {
              font-size: 12px;
              color: #64748b;
            }
            .top-section {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 25px;
            }
            .client-box {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-left: 4px solid #3b82f6;
              padding: 15px;
              border-radius: 4px;
            }
            .client-box h3 {
              font-size: 11px;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 8px;
              font-weight: 600;
            }
            .client-box .company-name {
              font-size: 16px;
              font-weight: 700;
              color: #1f2937;
              margin-bottom: 4px;
            }
            .client-box .contact {
              font-size: 13px;
              color: #475569;
            }
            .meta-box {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-left: 4px solid #3b82f6;
              padding: 15px;
              border-radius: 4px;
            }
            .meta-box .meta-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;
              font-size: 12px;
            }
            .meta-box .meta-label {
              color: #64748b;
              font-weight: 600;
            }
            .meta-box .meta-value {
              color: #1f2937;
              font-weight: 500;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin: 30px 0;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .items-table thead {
              background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
              color: white;
            }
            .items-table th {
              padding: 12px 16px;
              text-align: left;
              font-weight: 600;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .items-table th:last-child,
            .items-table td:last-child {
              text-align: right;
            }
            .items-table th:nth-child(2),
            .items-table td:nth-child(2) {
              text-align: center;
            }
            .items-table th:nth-child(3),
            .items-table td:nth-child(3) {
              text-align: right;
            }
            .items-table tbody tr {
              border-bottom: 1px solid #e5e7eb;
            }
            .items-table tbody tr:hover {
              background: #f8fafc;
            }
            .total-row {
              background: #f1f5f9;
              border-top: 3px solid #3b82f6;
            }
            .total-row td {
              padding: 16px;
              font-size: 16px;
              font-weight: 700;
              color: #1e40af;
            }
            .bottom-section {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-top: 25px;
            }
            .notes-box {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-left: 4px solid #3b82f6;
              padding: 15px;
              border-radius: 4px;
            }
            .notes-box h3 {
              font-size: 12px;
              color: #1e40af;
              margin-bottom: 10px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .notes-box p {
              font-size: 12px;
              color: #475569;
              line-height: 1.6;
            }
            .terms-box {
              background: #fff7ed;
              border: 1px solid #fed7aa;
              border-left: 4px solid #f59e0b;
              padding: 15px;
              border-radius: 4px;
            }
            .terms-box h3 {
              font-size: 12px;
              color: #92400e;
              margin-bottom: 10px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .terms-box ul {
              margin-left: 18px;
              color: #78350f;
              font-size: 11px;
              line-height: 1.6;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 2px solid #e2e8f0;
              text-align: center;
              color: #64748b;
              font-size: 11px;
            }
            .footer .company-name {
              font-weight: 700;
              color: #1e40af;
              font-size: 14px;
              margin-bottom: 6px;
            }
            .footer .contact-info {
              line-height: 1.6;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-left">
              <h1>A2Z PALLETS LTD</h1>
              <div class="subtitle">Your Premier Pallet Solutions Provider</div>
            </div>
            <div class="header-right">
              <div class="quote-number">${quoteNumber}</div>
              <div class="quote-date">${formattedDate}</div>
            </div>
          </div>

          <div class="top-section">
            <div class="client-box">
              <h3>Bill To</h3>
              <div class="company-name">${company || 'Client Company'}</div>
              ${contact ? `<div class="contact">Attention: ${contact}</div>` : ''}
            </div>
            <div class="meta-box">
              <div class="meta-row">
                <span class="meta-label">Valid Until:</span>
                <span class="meta-value">${new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div class="meta-row">
                <span class="meta-label">Prepared By:</span>
                <span class="meta-value">A2Z Pallets Sales</span>
              </div>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Item Description</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${htmlRows}
              <tr class="total-row">
                <td colspan="3" style="text-align: right; padding-right: 20px;">TOTAL AMOUNT</td>
                <td style="font-size: 18px;">$${grandTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div class="bottom-section">
            <div class="notes-box">
              <h3>Terms & Conditions</h3>
              <p>${notes || 'Prices are subject to change without notice. Delivery available within 2 business days. Free delivery for orders exceeding 1000 pallets per month. Payment terms: Net 7-14 days from delivery date. Custom pallet solutions available upon request.'}</p>
            </div>
            <div class="terms-box">
              <h3>Additional Information</h3>
              <ul>
                <li>All pallets meet industry quality standards</li>
                <li>Standard delivery: 2 business days</li>
                <li>Same-day delivery available for urgent requirements</li>
                <li>Custom pallet solutions quoted separately</li>
                <li>Prices valid for 30 days from quote date</li>
              </ul>
            </div>
          </div>

          <div class="footer">
            <div class="company-name">A2Z PALLETS LTD</div>
            <div class="contact-info">
              10610 Span Rd, Surrey, BC • Phone: +1 (604) 825 7187<br/>
              Email: orders@a2zpalletsltd.com • Website: https://www.a2zpalletsltd.com/
            </div>
          </div>

          <script>
            setTimeout(() => window.print(), 500);
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Quote Generator</h1>
          <p className="text-sm sm:text-base text-gray-600">Build and print a pallet quote quickly.</p>
        </div>
        <button
          onClick={generateQuote}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base"
        >
          <FileDown size={18} />
          <span>Generate Quote (PDF)</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Client company name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact / Attention</label>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Contact person or email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <DollarSign size={18} className="text-green-600" />
            <span>Line Items</span>
          </h3>
          <button
            onClick={addItem}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm flex items-center space-x-1 hover:bg-gray-50"
          >
            <Plus size={16} /> <span>Add Item</span>
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const price = lookupPrice(item.type);
            const lineTotal = price != null ? price * item.qty : 0;
            return (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 border border-gray-200 rounded-lg p-3">
                <div className="md:col-span-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pallet Type</label>
                  <select
                    value={item.type}
                    onChange={(e) => updateItem(idx, 'type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {PRICE_TABLE.map((p) => (
                      <option key={p.type} value={p.type}>{p.type}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={item.qty}
                    onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price</label>
                  <div className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50">
                    {price != null ? `$${price.toFixed(2)}` : 'Custom'}
                  </div>
                </div>
                <div className="md:col-span-2 flex items-end justify-between space-x-2">
                  <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-right">
                    {price != null ? `$${lineTotal.toFixed(2)}` : 'TBD'}
                  </div>
                  <button
                    onClick={() => removeItem(idx)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    aria-label="Remove line"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="md:col-span-12 text-xs text-gray-600">
                  {PRICE_TABLE.find(p => p.type === item.type)?.description || ''}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            <strong>Grand Total:</strong> ${grandTotal.toFixed(2)}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Footer Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
    </div>
  );
};

export default QuoteGenerator;

