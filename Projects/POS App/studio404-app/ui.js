/* Studio 404 POS: clickable prototype. Static sample data, our own markup. */
'use strict';
const $ = s => document.querySelector(s);

/* ---------- menu ---------- */
const MENU = [
  { i: '🏠', n: 'Dashboard', r: 'dashboard' },
  { sec: 'SELLING' },
  { i: '🛒', n: 'POS', r: 'pos' },
  { i: '🧾', n: 'Sales', subs: [['Recent Sales', 'sales'], ['Estimates', 'estimates'], ['Sale orders', 'sale-orders'], ['Delivery notes', 'delivery-notes']] },
  { i: '👥', n: 'Customers / Suppliers', subs: [['Customers / Suppliers', 'parties'], ['Credit recovery', 'parties/credit-recovery'], ['Payment reminders', 'parties/payment-reminders'], ['Areas', 'parties/areas'], ['Party Report', 'reports/parties']] },
  { sec: 'STOCK & PURCHASES' },
  { i: '🏷️', n: 'Products', subs: [['Products', 'products'], ['Categories', 'categories'], ['Brands', 'brands'], ['Units', 'units'], ['WhatsApp catalog', 'catalog']] },
  { i: '📦', n: 'Stock', subs: [['Stock', 'stock'], ['Reorder from supplier', 'reorder'], ['Audit report', 'stock/audit-report'], ['Returns register', 'returns'], ['Stock Transfers', 'stock/transfers'], ['Stock Adjustment', 'stock/adjust'], ['Stock audit', 'stock/audits'], ['Stock Write-off', 'stock/writeoff']] },
  { i: '📥', n: 'Purchases', subs: [['Purchases', 'stock/purchases'], ['Purchase orders', 'purchase-orders'], ['Purchase Returns', 'stock/purchase-returns']] },
  { sec: 'MONEY' },
  { i: '📒', n: 'Accounts', subs: [['Accounts', 'accounts'], ['Bank Accounts', 'bank-accounts']] },
  { i: '💸', n: 'Expenses', r: 'expenses' },
  { i: '🔐', n: 'Day open / close', r: 'cash-close/create' },
  { i: '📗', n: 'General Roznamcha', subs: [['General Roznamcha', 'journal'], ['Daily Book', 'journal/daily']] },
  { i: '🏦', n: 'Investment', r: 'capital' },
  { i: '💳', n: 'Cheques', r: 'cheques' },
  { i: '📊', n: 'Reports', subs: [['All reports', 'reports'], ["Today's report", 'daily-report'], ['Sales Report', 'reports/sales'], ['Profit & Loss', 'reports/profit'], ['Stock Report', 'reports/stock'], ['Staff Performance', 'reports/staff-performance']] },
  { sec: 'TEAM & SETTINGS' },
  { i: '👔', n: 'HR', subs: [['Employees', 'hr/employees'], ['Attendance', 'hr/attendance'], ['Payroll', 'hr/salaries'], ['Advances & part payments', 'hr/salaries?advances']] },
  { i: '⚙️', n: 'Settings', subs: [['Settings', 'settings'], ['Payment methods', 'settings/payment-methods'], ['Branches', 'branches']] },
  { i: '🖨️', n: 'Printer', r: 'printer' }
];

/* ---------- sample values by column name ---------- */
const NAMES = ['Ahmed Traders', 'Bilal Kiryana', 'Walk-in customer', 'Usman & Sons', 'Hassan Store'];
const PRODUCTS = ['Basmati rice 5kg', 'Cooking oil 1L', 'Sugar 1kg', 'Tea 950g', 'Cola 1.5L'];
function sample(col, i) {
  const c = col.toLowerCase();
  if (!c) return '<input type="checkbox">';
  if (c === '#' || c === 'no.') return i + 1;
  if (c.includes('voucher')) return 'JV-00' + (1040 + i);
  if (c.includes('invoice') || c.includes('purchase #')) return (c.includes('purchase') ? 'PUR-' : 'INV-') + String(624 - i).padStart(6, '0');
  if (c.includes('estimate #')) return 'EST-' + String(31 - i).padStart(6, '0');
  if (c.includes('sale order #')) return 'SO-' + String(18 - i).padStart(6, '0');
  if (c.includes('po #')) return 'PO-' + String(9 - i).padStart(6, '0');
  if (c.includes('dn #')) return 'DN-' + String(12 - i).padStart(6, '0');
  if (c.includes('transfer no')) return 'TR-' + String(4 - i).padStart(6, '0');
  if (c.includes('cheque no')) return '00' + (4471 + i * 13);
  if (c === 'date' || c.includes('valid until') || c === 'expected' || c === 'day') return `0${3 - (i % 3)} Dec 2026`;
  if (c.includes('customer') || c.includes('supplier') || c === 'party name' || c.includes('owner / partner')) return NAMES[i % 5];
  if (c === 'employee') return ['Ali Raza', 'Sana Khan', 'Imran'][i % 3];
  if (c === 'product' || c === 'item name' || (c === 'name' && i < 5)) return PRODUCTS[i % 5];
  if (c.includes('code')) return 'PRD-' + String(i + 1).padStart(6, '0');
  if (c === 'category' || c === 'parent') return ['Grocery', 'Drinks', 'Household'][i % 3];
  if (c === 'type') return ['Customer', 'Supplier', 'Sale return', 'Asset'][i % 4];
  if (c === 'status') return ['<span class="tg g">Paid</span>', '<span class="tg y">Partly paid</span>', '<span class="tg r">Cancelled</span>', '<span class="tg g">Active</span>'][i % 4];
  if (c === 'payment' || c === 'method') return ['💵 Cash', '📒 Udhar', '📱 JazzCash', '💳 Card'][i % 4];
  if (c.includes('phone')) return '0300 ' + (1234567 + i * 1111);
  if (c === 'items' || c === 'invoices') return 1 + (i * 3) % 7;
  if (c.includes('qty') || c.includes('quantity') || c === 'stock' || c.includes('alert') || c.includes('difference') || c.includes('stock after')) return 4 + (i * 7) % 30;
  if (c.includes('margin') || c.includes('%')) return (12 + i * 2) + '%';
  if (c.includes('narration') || c.includes('note') || c.includes('reason') || c === 'source') return ['Sale INV-000624', 'Expense: electricity bill', 'Physical count correction', 'Payment received'][i % 4];
  if (c.includes('designation')) return ['Cashier', 'Salesman', 'Manager'][i % 3];
  if (c.includes('branch') || c === 'by' || c === 'operator' || c === 'user') return c.includes('branch') ? 'Main Branch' : 'Muhammad';
  if (c.includes('bank') || c.includes('account title')) return ['Meezan Bank', 'HBL', 'UBL'][i % 3];
  if (c.includes('account number')) return 'PK36 MEZN 0000 ' + (1200 + i);
  if (c === 'short name') return ['pcs', 'kg', 'L', 'box', 'dz'][i % 5];
  if (c.includes('route day')) return ['Monday', 'Tuesday', 'Thursday'][i % 3];
  if (c === 'image') return '<span style="font-size:20px">' + ['🍚', '🫒', '🧂', '🍵', '🥤'][i % 5] + '</span>';
  if (c.includes('check in')) return '09:0' + i + ' AM';
  if (c.includes('check out')) return '07:1' + i + ' PM';
  if (c.includes('location')) return 'Lahore, PK';
  if (c === 'ip') return '39.40.12.' + (10 + i);
  if (c === 'device') return 'Chrome · Windows';
  if (c === 'how to split') return 'Agreed percentages';
  if (c === 'period') return 'Nov 2026';
  if (c.includes('profit only')) return 'No';
  if (c === 'edit' || c === 'actions' || c === 'action' || c === 'detail' || c === 'view') return '<span class="lnk">Edit</span> · <span class="lnk">🖨</span>';
  if (c === 'bills') return 2;
  if (/price|total|amount|balance|paid|due|value|sales|profit|revenue|cost|salary|commission|allowance|deduction|net pay|debit|credit|money|in business|can take|received|stock written/.test(c)) return 'Rs ' + (1850 * (i + 1) + 350 * i).toLocaleString('en-IN');
  return '—';
}
const isNum = c => /price|total|amount|balance|paid|due|value|sales|profit|revenue|cost|salary|commission|allowance|deduction|net pay|debit|credit|money|qty|quantity|stock|items|invoices|margin|difference|in business|can take/i.test(c);

/* ---------- page definitions (structure only) ---------- */
const P = {
  sales: { t: '🧾 Sales', crumb: 'POS Terminal / Sales', act: ['⬇ Download PDF', '+ New Sale*'], sub: ['🛒 POS Terminal', '🧾 Recent Sales*', '📋 Estimates', '📝 Sale orders', '🚚 Delivery notes'], qf: ['Today', 'This month', 'Last month', 'Without (credit) bills', 'Credit without customer'], f: ['Search', 'From:date', 'To:date', 'Sort by:sel'], cols: ['Invoice No.', 'Date', 'Customers', 'items', 'Payment', 'Total', 'Status', 'Actions'], rows: 6, rowAct: 'menu' },
  estimates: { t: '📋 Estimates', crumb: 'Sales / Estimates', act: ['+ New estimate*'], f: ['Search'], cols: ['Estimate #', 'Date', 'Customers', 'Valid until', 'Total', 'Status', 'Actions'], rows: 3 },
  'sale-orders': { t: '📝 Sale orders', crumb: 'Sales / Sale orders', act: ['🚛 Make bills + load sheet', '+ New sale order*'], f: ['Search'], cols: ['', 'Sale order #', 'Customers', 'Total', 'Status', 'Actions'], rows: 3 },
  'delivery-notes': { t: '🚚 Delivery notes', crumb: 'Sales / Delivery notes', act: ['+ New delivery note*'], f: ['Search'], cols: ['DN #', 'Date', 'Sale order #', 'Customers', 'Status', 'Actions'], rows: 2 },
  parties: { t: '👥 Customers & Suppliers', cnt: '12 Customers & Suppliers', crumb: 'Customers / Suppliers', act: ['💰 Credit recovery', '🔔 Payment reminders', '⬇ Download PDF', '📍 Areas', '💰 Quick Payment*', '+ Add*'], cards: [['CUSTOMERS', '9'], ['UDHAR ACCOUNTS', '5', 'r'], ['CUSTOMER CREDIT (UDHAR)', 'Rs 74,900', 'R'], ['SUPPLIERS', '3', 'y'], ['PAYABLE ACCOUNTS', '2'], ['SUPPLIER CREDIT (PAYABLE)', 'Rs 1,12,000', 'Y']], f: ['Type:sel', 'Status:sel', 'Search'], cols: ['Name', 'Type', 'Phone', 'Balance', 'Edit'], rows: 5, inline: true, btnSearch: true, rowNames: ['Ahmed Traders', 'Bilal Kiryana', 'Usman & Sons', 'Hassan Store', 'Rehman Distributors'], types: ['Customer', 'Customer', 'Supplier', 'Customer', 'Supplier'], cardCols: 3 },
  'parties/credit-recovery': { t: '💰 Credit recovery', crumb: 'Reports / Credit recovery', act: ['⤓ Export ▾', '📋 Recovery list ▾'], qf: ['Today', 'Yesterday', 'This week', '📅 Custom dates'], f: ['From:date', 'To:date'], btnRun: true, cols: ['Date', 'Customer', 'Amount', 'Method', 'Note'], rows: 3 },
  'parties/payment-reminders': { t: '🔔 Payment reminders', crumb: 'Customers / Payment reminders', act: ['+ Reminder*'], qf: ['0 Overdue', '0 Today', '0 Upcoming'], form: ['Customer *:sel', 'Date *:date', 'Reminder time:time', 'Note:area'], formBtns: ['Cancel', 'Save*'] },
  'parties/areas': { t: '📍 Areas', crumb: 'Customers / Areas', act: ['+ New area*'], cols: ['Area', 'Route day', 'Customers', 'Edit'], rows: 3, rowNames: ['Main Bazaar', 'Model Town', 'Saddar'] },
  'reports/parties': { t: '👥 Party Report', crumb: 'Reports / Party Report', f: ['Search', 'Type:sel', 'Route day:sel'], checks: ['Only customers who owe', 'Separate PDF page per day'], btnApply: true, cols: ['Party name', 'Route day', 'Phone', 'Receivable balance'], rows: 4 },
  products: { t: '📦 Products', cnt: '312 Products', crumb: 'Products', act: ['📋 Count sheet', '🗑 Deleted products'], sub: ['📦 Products*', '🏷 Categories', '™ Brands', '📏 Units'], tools: ['Search', '🏷 No barcode', '☑ Select all', '⬆ Bulk import', '+ Add Product*'], cols: ['', 'Image', 'Code', 'Name', 'Category', 'Purchase Price', 'Sale Price', 'Stock', 'Edit'], rows: 5, bulk: true, rowAct: '<span class="lnk">Edit</span> · <span class="lnk" style="color:#047857">📥 Receive purchase</span> · <span class="lnk">🖨 Label</span> · <span class="lnk" style="color:#be123c">🗑 Delete</span>' },
  categories: { t: '🏷 Categories', crumb: 'Products / Categories', sub: ['📦 Products', '🏷 Categories*', '™ Brands', '📏 Units'], tools: ['Search', '+ Add Category*'], cols: ['Name', 'Code', 'Parent', 'Status', 'Edit'], rows: 3, rowNames: ['Grocery', 'Drinks', 'Household'] },
  brands: { t: '™ Brands', crumb: 'Products / Brands', sub: ['📦 Products', '🏷 Categories', '™ Brands*', '📏 Units'], tools: ['Search', '+ Add Brand*'], cols: ['Name', 'Code', 'Status', 'Edit'], rows: 3, rowNames: ['Dalda', 'Tapal', 'Nestlé'] },
  units: { t: '📏 Units', crumb: 'Products / Units', sub: ['📦 Products', '🏷 Categories', '™ Brands', '📏 Units*'], tools: ['Search', '+ Add Unit*'], cols: ['Name', 'Short Name', 'Edit'], rows: 5, rowAct: '<span class="lnk">Edit</span> · <span class="lnk" style="color:#be123c">Delete</span>', rowNames: ['Piece', 'Kilogram', 'Litre', 'Box', 'Dozen'] },
  catalog: { t: '📒 WhatsApp catalog', crumb: 'Products / WhatsApp catalog', act: ['🖨 Print A4', '📋 Copy*'], custom: 'catalog' },
  stock: { t: '🏬 Stock', cnt: '312 Products', crumb: 'Stock', act: ['📥 Purchases', '🧾 Audit report', '📝 Purchase orders', '↩️ Returns register', '🔀 Stock Transfers', '⚖️ Stock Adjustment', '📋 Stock audit', '🗑️ Stock Write-off'], inline: true, f: ['Search'], btnSearch: true, cols: ['Name', 'Code', 'Category', 'Cost price', 'Stock', 'Alert at', 'Stock value', 'Detail'], rows: 5 },
  reorder: { t: '🔁 Reorder from supplier', crumb: 'Stock / Reorder', cols: ['Product', 'Supplier', 'Stock', 'Alert at', 'Suggested qty', 'Last cost'], rows: 3, rowAct: null },
  'stock/audit-report': { t: '🧾 Audit report', crumb: 'Stock / Audit report', info: 'Every stock in and out with its voucher, price and the stock left after it. Stock on the shelf is different? Press ✏️ Correct stock, type what you counted, and the stock is fixed.', act: ['✏️ Correct stock*', '📋 Count sheet', '⬇ Excel', '🖨 Print'], f: ['Product:sel', 'From:date', 'To:date'], btnFilter: true, cols: ['Voucher', 'Product', 'Quantity', 'Amount', 'Stock after', ''], rows: 5 },
  returns: { t: '↩️ Returns register', crumb: 'Stock / Returns register', act: ['⬇ Download PDF', '+ Purchase Return*'], f: ['Search', 'Customer:sel', 'Supplier:sel', 'From:date', 'To:date'], btnFilter: true, cols: ['Date', 'Type', '#', 'Customer/Supplier', 'Source', 'Branch', 'Operator', 'Status', 'Total'], rows: 3, types: ['Sale return', 'Purchase return', 'Exchange'] },
  'stock/transfers': { t: '🔀 Stock Transfers', crumb: 'Stock / Transfers', act: ['🖨️ Print', '⬇ Excel', '+ Transfer*'], f: ['From:date', 'To:date', 'From Branch:sel', 'To Branch:sel', 'Search'], btnRun: true, cols: ['Transfer no.', 'Date', 'From Branch', 'To Branch', 'Items', 'Quantity', 'Amount', 'by', 'Action'], rows: 2 },
  'stock/adjust': { t: '🏬 Stock Adjustment', crumb: 'Stock / Adjustment', f: ['Scan barcode', 'Type:sel', 'Correction reason *:sel', 'Note *'], tools: ['+ Add*', '✕ Clear'], cols: ['No.', 'Item code', 'Item name', 'Purchase Price', 'Sale price', 'Wholesale Price', 'Qty', 'Amount', ''], rows: 2, formBtns: ['Cancel', '✓ Save*'], rowAct: '✕' },
  'stock/audits': { t: '📋 Stock audit report', crumb: 'Stock / Stock audit', act: ['📋 Count sheet', '+ New stock count*'], f: ['From:date', 'To:date'], btnFilter: true, tools2: ['⬇ Excel', '🖨 Print'], cols: ['Date', 'Product', 'Difference', 'Value', 'by', 'Correction reason'], rows: 3 },
  'stock/writeoff': { t: '🗑️ Stock Write-off', crumb: 'Stock / Write-off', form: ['Product *:sel', 'Quantity *', 'Estimated Loss:ro', 'Reason *:area'], formBtns: ['Cancel', '🗑️ Write Off!'] },
  'stock/purchases': { t: '📥 Purchases', crumb: 'Purchases', act: ['⬇ Download PDF', '💵 Quick pay', '↩️ Purchase Returns', '📝 Purchase orders', '+ Receive purchase*'], f: ['Search', 'Supplier:sel', 'From:date', 'To:date'], btnSearch: true, cols: ['Date', 'Purchase #', 'Supplier', 'items', 'Total', 'Paid', 'Due', 'Actions'], rows: 4 },
  'stock/purchases/create': { t: '📥 Receive purchase', crumb: 'Purchases / Receive purchase', custom: 'purchase' },
  'purchase-orders': { t: '📝 Purchase orders', crumb: 'Purchases / Purchase orders', act: ['+ New purchase order*'], f: ['Search'], cols: ['PO #', 'Date', 'Supplier', 'Expected', 'Status', 'Actions'], rows: 2 },
  'stock/purchase-returns': { t: '↩️ Returns register', crumb: 'Purchases / Purchase Returns', act: ['⬇ Download PDF', '+ Purchase Return*'], f: ['Search', 'Customer:sel', 'Supplier:sel', 'From:date', 'To:date'], btnFilter: true, cols: ['Date', 'Type', '#', 'Customer/Supplier', 'Source', 'Branch', 'Operator', 'Status', 'Total'], rows: 2 },
  accounts: { t: '📘 Chart of Accounts', crumb: 'Accounts', inline: true, f: ['Type:sel', 'Search'], btnSearch: true, tools: ['+ Add Account*'], cols: ['Code', 'Name', 'Type', 'Status', 'Edit'], rows: 8, coa: true },
  'bank-accounts': { t: '🏦 Bank Accounts', crumb: 'Accounts / Bank Accounts', act: ['+ Add*'], cols: ['Name', 'Account Title', 'Account Number', 'Opening Balance', 'In the bank now', 'Status', 'Edit'], rows: 2, rowNames: ['Meezan Bank', 'HBL'] },
  expenses: { t: '💸 Expenses', crumb: 'Expenses', act: ['⤓ Download PDF', '⤓ CSV', '+ Add Expense*'], f: ['From:date', 'To:date', 'Expense Account:sel', 'Payment method:sel', 'Search'], btnRun: true, cols: ['Invoice No.', 'Date', 'Expense Account', 'Narration', 'Amount'], rows: 4 },
  'expenses/create': { t: '💸 Add Expense', crumb: 'Expenses / Add Expense', custom: 'expense' },
  'cash-close/create': { t: '🔐 Day open / close', crumb: 'Day open / close', act: ['⬇ Download PDF'], custom: 'dayclose' },
  journal: { t: '📓 General Roznamcha', crumb: 'General Roznamcha', act: ['💰 Day Close', '📒 Daily Book', '💸 Add Expense', '+ Add*'], cols: ['Invoice No.', 'Date', 'Narration', 'Debit', 'Credit'], rows: 6 },
  'journal/create': { t: '📓 Add: Journal', crumb: 'General Roznamcha / Add', form: ['Date:date', 'Narration'], tools: ['+ Add line'], rowAct: '✕', cols: ['Account', 'Customer / supplier', 'Debit', 'Credit', 'Narration', ''], rows: 2, formBtns: ['Cancel', 'Save*'] },
  'journal/daily': { t: '📒 Daily Book', crumb: 'General Roznamcha / Daily Book', f: ['Date:date'], btnRun: true, custom: 'daily' },
  capital: { t: '🏦 Investment', crumb: 'Investment', act: ['👤 Add partner', '＋ Add payments*', '🧾 History', '👥 Partner shares', '📊 Profit sharing history'], cards: [['MONEY IN BUSINESS', 'Rs 8,50,000', 'B'], ['PARTNERS', '2'], ['PROFIT SHARED', 'Rs 60,000']], f: ['From:date', 'To:date', 'Owner / partner:sel', 'Type:sel'], btnApply: true, cols: ['Date', 'Voucher #', 'Type', 'Owner / partner', 'Note', 'Amount', 'Actions'], rows: 3, types: ['Investment', 'Withdrawal', 'Investment'] },
  cheques: { t: '💳 Cheques', crumb: 'Cheques', act: ['+ Add*'], cards: [['PENDING', 'Rs 45,000', 'Y'], ['✓ CLEARED', 'Rs 1,20,000', 'G'], ['↩ BOUNCED', 'Rs 0', 'R']], f: ['Direction:sel', 'Status:sel', 'Date:date'], cols: ['Cheque No.', 'Type', 'Bank', 'Customer / supplier', 'Amount', 'Date', 'Status', 'Actions'], rows: 3, types: ['Received', 'Issued', 'Received'], rowAct: '<button class="b" style="padding:4px 8px;color:#047857">✓ Cleared</button> <button class="b" style="padding:4px 8px;color:#be123c">↩ Bounced</button>' },
  reports: { t: '📊 Reports', crumb: 'Reports', custom: 'reports' },
  'daily-report': { t: "🌙 Today's report", crumb: "Reports / Today's report", act: ['💬 WhatsApp ▾*', '🖨 Print A4', '🧾 Print thermal', '📋 Copy'], custom: 'daily-report' },
  'reports/sales': { t: '🧾 Sales', crumb: 'Reports / Sales', act: ['⤓ Download PDF', '⤓ CSV', '📤 Share', '🖨 Print thermal', '🖨 Print wholesale'], f: ['From:date', 'To:date', 'View:sel'], checks: ['Credit without customer'], btnRun: true, kf: [['Invoices', '612'], ['Sales', 'Rs 6,82,400'], ['Tax', 'Rs 0'], ['Profit', 'Rs 1,21,300']], cols: ['', 'Invoice No.', 'Date', 'Customers', 'items', 'Payment', 'Tax', 'Total', 'Status', 'View'], rows: 5 },
  'reports/profit': { t: '📈 Profit & Loss', crumb: 'Reports / Profit & Loss', f: ['From:date', 'To:date'], btnRun: true, custom: 'pnl', cols: ['Day', 'Revenue', 'Cost price', 'Profit & Loss', 'Margin'], rows: 5 },
  'reports/stock': { t: '🏬 Stock', crumb: 'Reports / Stock', f: ['Search'], btnSearch: true, kf: [['Products', '312'], ['Units in stock', '4,812'], ['Stock value', 'Rs 8,87,800'], ['Low stock', '4']], cols: ['Name', 'Category', 'Stock', 'Cost price', 'Value'], rows: 5 },
  'reports/staff-performance': { t: '🏅 Staff performance', crumb: 'Reports / Staff performance', act: ['⤓ CSV', '🖨 Download PDF'], f: ['From:date', 'To:date', 'Sort by:sel'], btnShow: true, cols: ['#', 'Employee', 'Invoices', 'Sales', 'Profit', 'Commission'], rows: 3 },
  'hr/employees': { t: '👥 Employees', crumb: 'HR / Employees', act: ['+ Add Employee*'], cols: ['Name', 'Designation', 'Branch', 'Monthly Salary', 'Commission · This month', 'Status', 'Edit'], rows: 3, rowNames: ['Ali Raza', 'Sana Khan', 'Imran'] },
  'hr/attendance': { t: '🗓 Attendance', crumb: 'HR / Attendance', act: ['📄 Monthly Report'], f: ['Date:date'], btnShow: true, cols: ['Employee', 'Status', 'Check In', 'Check Out', 'Note / Reason'], rows: 3, attendance: true },
  'hr/salaries': { t: '💰 Salaries', crumb: 'HR / Payroll', sub: ['🧾 Payroll*', '💵 Advances & part payments'], f: ['Period:month', 'Status:sel'], btnShow: true, cols: ['Employee', 'Base Salary', 'Allowances', 'Commission', 'Deductions', 'Net Pay', 'Method', 'Status'], rows: 3 },
  'hr/salaries?advances': { t: '💰 Salaries', crumb: 'HR / Advances', sub: ['🧾 Payroll', '💵 Advances & part payments*'], act: ['+ Advance*'], cols: ['Date', 'Employee', 'Amount', 'Method', 'Note'], rows: 2 },
  settings: { t: '⚙️ Settings', crumb: 'Settings', custom: 'settings' },
  'settings/payment-methods': { t: '💳 Payment methods', crumb: 'Settings / Payment methods', form: ['Name', 'Money goes to:sel', 'Which bank?:sel', 'Show:sel'], formBtns: ['Add*'], cols: ['Name', 'Money goes to', 'Status', 'Actions'], rows: 6, pm: true },
  branches: { t: '🏬 Branches', crumb: 'Settings / Branches', form: ['Name', 'Phone', 'Address:area', 'Receipt shop name', 'Receipt logo:file'], formBtns: ['Save*'] },
  printer: { t: '🖨️ Printer setup', crumb: 'Printer', custom: 'printer' },
  'products/deleted': { t: '🗑 Deleted products', crumb: 'Products / Deleted', cols: ['Date', 'Product', 'User', 'Stock written off', 'Bills'], rows: 1 },
  'products/import': { t: '⬆ Bulk import', crumb: 'Products / Bulk import', act: ['⬇ Download template'], custom: 'import' },
  profile: { t: '👤 Profile', crumb: 'Profile', custom: 'profile' }
};

/* ---------- helpers ---------- */
const btn = s => { const pri = s.endsWith('*'), red = s.endsWith('!'); s = s.replace(/[*!]$/, ''); return `<button class="b ${pri ? 'p' : red ? 'r' : ''}">${s}</button>`; };
function field(spec, inForm) {
  const [lab, type] = spec.split(':');
  let ctl;
  if (type === 'date') ctl = '<input class="in" type="date" value="2026-12-03">';
  else if (type === 'month') ctl = '<input class="in" type="month" value="2026-12">';
  else if (type === 'time') ctl = '<input class="in" type="time" value="10:00">';
  else if (type === 'sel') ctl = `<select class="in"><option>${inForm ? '— Select —' : 'All'}</option></select>`;
  else if (type === 'area') ctl = '<textarea class="in"></textarea>';
  else if (type === 'file') ctl = '<input class="in" type="file">';
  else if (type === 'ro') ctl = '<input class="in" value="Rs 0" readonly style="background:#f9fafb">';
  else ctl = `<input class="in" placeholder="${lab.replace('*', '').trim()}">`;
  return { lab, ctl, wide: type === 'area' };
}
const filterBar = p => {
  if (!p.f && !p.checks) return '';
  if (!p.f) p.f = [];
  const fs = (p.f || []).map(s => { const x = field(s); return `<div class="f"><label>${x.lab}</label>${x.ctl}</div>`; }).join('');
  const ck = (p.checks || []).map(c => `<label style="display:flex;gap:6px;align-items:center;font-size:12.5px;font-weight:600;padding-bottom:9px"><input type="checkbox">${c}</label>`).join('');
  const go = p.btnRun ? btn('▶ Run*') : p.btnApply ? btn('Apply*') : p.btnFilter ? btn('🔍 Filter*') : p.btnSearch ? btn('🔍 Search*') : p.btnShow ? btn('Show*') : '';
  const gx = (p.goExtra || []).map(btn).join('');
  return `<div class="filters ${p.inline ? 'inline' : ''}">${fs}${ck}${go || gx ? `<div style="display:flex;gap:8px">${go}${gx}</div>` : ''}</div>`;
};
const COA = [['1000', 'Cash', 'Asset'], ['1100', 'Bank', 'Asset'], ['1200', 'Accounts Receivable', 'Asset'], ['1300', 'Inventory', 'Asset'], ['2000', 'Accounts Payable', 'Liability'], ['3000', 'Capital', 'Equity'], ['4000', 'Sales Revenue', 'Income'], ['5000', 'Cost of Goods Sold', 'Expense']];
function table(p) {
  if (!p.cols) return '';
  if (!p.rows) return `<div class="tw"><table class="t"><thead><tr>${p.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead></table><div class="empty">No records found.</div></div>`;
  const rows = [];
  for (let i = 0; i < p.rows; i++) {
    rows.push('<tr>' + p.cols.map((c, j) => {
      let v = sample(c, i);
      if (p.coa) v = j < 3 ? COA[i][j] : sample(c, 3);
      else if (p.rowNames && j === 0) v = p.rowNames[i];
      else if (p.types && c === 'Type') v = p.types[i];
      else if (p.pm && j === 0) v = ['💵 Cash', '💳 Card', '🏦 Bank transfer', '📱 JazzCash', '📱 Easypaisa', '📃 Cheque'][i];
      if (p.rowAct && j === p.cols.length - 1) v = p.rowAct === 'menu' ? '<div class="rowmenu" tabindex="0"><button class="b" style="padding:4px 9px">Actions ▾</button><div class="rm"><a>👁 View</a><a>🖨 Print</a><a>📤 Share</a><a>↩ Return</a><a style="color:#be123c">✕ Cancel sale</a></div></div>' : p.rowAct;
      if (p.attendance && c === 'Status') v = `<select class="in" style="padding:5px"><option>Present</option><option>Absent</option><option>Leave</option></select>`;
      return `<td class="${isNum(c) && c !== 'Code' ? 'n' : ''}">${v}</td>`;
    }).join('') + '</tr>');
  }
  const bulk = p.bulk ? `<div class="bulkbar" hidden><b>0 selected</b><button class="b">📦 Batch labels</button><button class="b r">🗑 Delete selected</button><button class="b">✕ Clear</button></div>` : '';
  return `${bulk}<div class="tw"><table class="t"><thead><tr>${p.cols.map(c => `<th class="${isNum(c) ? 'n' : ''}">${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
const CARD_IC = { 'CUSTOMERS': '👥', 'UDHAR ACCOUNTS': '📒', 'CUSTOMER CREDIT (UDHAR)': '💵', 'SUPPLIERS': '🏭', 'PAYABLE ACCOUNTS': '📋', 'SUPPLIER CREDIT (PAYABLE)': '💸', 'MONEY IN BUSINESS': '🏦', 'PARTNERS': '👤', 'PROFIT SHARED': '📊', 'PENDING': '⏳', '✓ CLEARED': '✅', '↩ BOUNCED': '↩️' };
const cap = l => l.charAt(0) + l.slice(1).toLowerCase();
const cardsRow = p => p.cards ? `<div class="sumcards">${p.cards.map(([l, v, k]) => { const c = { r: '#fef2f2', R: 'linear-gradient(135deg,#ef4444,#b91c1c)', y: '#fffbeb', Y: 'linear-gradient(135deg,#f59e0b,#b45309)', B: 'linear-gradient(135deg,#22a6f0,#0864ab)', G: 'linear-gradient(135deg,#10b981,#047857)' }[k]; const dark = k && k === k.toUpperCase(); return `<div class="sc" style="${c ? `background:${c};` : ''}${dark ? 'color:#fff;border:0' : ''}"><div class="top2"><span class="ic">${CARD_IC[l] || '📌'}</span><b>${v}</b></div><span style="${dark ? 'color:#fff;opacity:.92' : 'color:#475569'}">${l.replace(/^[^A-Z]+/, '')}</span></div>`; }).join('')}</div>` : '';
const kfRow = p => p.kf ? `<div class="kf" style="grid-template-columns:repeat(${Math.min(p.kf.length, p.kfCols || 4)},1fr)">${p.kf.map(([l, v, sub]) => `<div><span>${l}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`).join('')}</div>` : '';
function formBox(p) {
  if (!p.form) return '';
  const fs = p.form.map(s => { const x = field(s, true); return `<label class="${x.wide ? 'full' : ''}">${x.lab}${x.ctl}</label>`; }).join('');
  return `<div class="card" style="margin-bottom:12px">${p.formLink ? `<div style="text-align:right;margin-bottom:8px"><span class="lnk">${p.formLink}</span></div>` : ''}<div class="form">${fs}</div>${!p.cols && p.formBtns ? `<div class="fa">${p.formBtns.map(btn).join('')}</div>` : ''}</div>`;
}

/* ---------- custom pages ---------- */
const CUSTOM = {
  catalog: () => `<div class="tri" style="margin:0"><div class="card"><h3>What goes in the list</h3><p><label><input type="checkbox" checked> Only items in stock</label></p><p><label><input type="checkbox" checked> Photos</label></p>${btn('Show list*')}</div>
    <div class="card" style="grid-column:span 2"><h3>What the customer gets</h3><pre style="background:#f0fdf4;border-radius:10px;padding:14px;font:13px/1.5 inherit;white-space:pre-wrap">*Studio 404 Mart · Price list*\n\n🍚 Basmati rice 5kg: Rs 1,850\n🫒 Cooking oil 1L: Rs 580\n🧂 Sugar 1kg: Rs 160\n🍵 Tea 950g: Rs 1,650\n\nOrder on WhatsApp: 0300 1234567</pre></div></div>`,
  purchase: () => `<div class="card" style="margin-bottom:12px"><div class="filters">
      <div class="f" style="flex:2"><label>Supplier</label><div class="cust"><select class="in"><option>Cash purchase (no supplier) / Select supplier…</option></select><button>+</button></div></div>
      <div class="f"><label>Supplier invoice no.</label><input class="in"></div><div class="f"><label>Purchase date *</label><input class="in" type="date" value="2026-12-03"></div><div class="f"><label>Branch</label><input class="in" value="Main Branch" readonly></div></div>
      <div class="filters"><div class="f" style="flex:5"><label>Scan barcode</label><input class="in" placeholder="Scan or type barcode, then press Enter"></div><div>${btn('+ Add*')}</div></div></div>
    <div class="card" style="margin-bottom:12px"><div class="ch"><h3>Products</h3>${btn('+ Add product line*')}</div><div class="drop">📦<br>Scan or type item code, then press Enter</div></div>
    <div style="display:grid;grid-template-columns:2fr 1fr;gap:12px"><div class="card"><h3>Payment</h3><div class="form" style="margin-top:10px"><label>Payment method *<select class="in"><option>💵 Cash</option><option>📒 Udhar</option><option>🏦 Bank</option><option>📃 Cheque</option></select></label><label>Paid now<input class="in" value="0"></label><label>🧾 Supplier bill photo<input class="in" type="file"></label><label>Note<input class="in"></label><label class="ck full"><input type="checkbox" checked> Update product cost from this purchase</label></div></div>
      <div class="rev"><b>Review</b><div class="rw"><span>Subtotal</span><span>Rs 0</span></div><div class="rw"><span>Tax</span><span>Rs 0</span></div><div class="rw"><span>Bill discount</span><input class="in" style="width:90px;padding:4px 8px" value="0"></div><div class="rw tt"><span>Total</span><span>Rs 0</span></div><div style="display:flex;gap:8px;margin-top:14px"><button class="b" style="flex:1">Cancel</button><button class="b" style="flex:2;background:#059669;border-color:#059669;color:#fff">✓ Confirm &amp; receive purchase</button></div></div></div>
    <div class="fkeys"><span><b>F2</b>Supplier</span><span><b>F4</b>Payment method</span><span><b>F6</b>Supplier invoice no.</span><span><b>F8</b>Scan barcode</span><span><b>Ctrl+Del</b>Remove line</span><span><b>F12</b>Save</span></div>`,
  dayclose: () => `<div class="card" style="margin-bottom:12px;background:#ecfdf5;border-color:#a7f3d0;color:#065f46;font-weight:800">🟢 Day opened at 09:12 AM by Muhammad ShahZaib <span style="font-weight:600;color:#047857">· Counted then: Rs 5,000</span></div>
    <div class="card"><h3>Drawer reconciliation</h3><div class="form" style="margin:12px 0"><label>📅 Date<input class="in" type="date" value="2026-12-03"></label><label>Opening Cash<input class="in" value="5,000" readonly style="background:#f9fafb;text-align:right"><small style="color:var(--mut);font-weight:600">Pre-filled from the day open count.</small></label></div>
    <div style="background:#f9fafb;border-radius:10px;padding:12px 14px;margin-bottom:12px"><div style="font-size:11px;font-weight:800;color:var(--mut);letter-spacing:.05em;margin-bottom:6px">TODAY'S ACTIVITY</div>
    <table class="t"><tbody><tr><td>Opening cash</td><td class="n">Rs 5,000</td></tr><tr><td>+ Cash sales</td><td class="n">Rs 38,200</td></tr><tr><td>+ Udhar received in cash</td><td class="n">Rs 4,500</td></tr><tr><td>− Cash expenses</td><td class="n" style="color:#be123c">Rs 1,200</td></tr><tr><td>− Supplier payments</td><td class="n" style="color:#be123c">Rs 15,050</td></tr><tr><th>Expected in drawer</th><th class="n">Rs 31,450</th></tr></tbody></table>
    <small style="color:var(--mut);font-weight:600">Books (cash in hand) = Rs 31,450 ✓ same as expected.</small></div>
    <div class="form" style="grid-template-columns:1fr"><label>Counted Cash * <span style="font-weight:600;color:var(--mut)">(what you physically counted)</span><input class="in" placeholder="0" style="text-align:right;font-size:18px;font-weight:800"><small style="color:var(--mut);font-weight:600">Count only the cash in the drawer. JazzCash / Easypaisa / bank are not counted here.</small></label><label>Note<textarea class="in" placeholder="e.g. Rs 100 short, given as change by mistake"></textarea></label></div>
    <div class="fa">${btn('Cancel')}${btn('💾 Close Day*')}</div></div>`,
  expense: () => `<div class="card"><div class="form" style="grid-template-columns:1fr 1fr">
    <label class="full">Expense Account *<select class="in"><option>5100 - Salaries &amp; Wages</option><option>5200 - Rent</option><option>5300 - Utilities</option><option>5400 - Transport</option><option>5900 - Miscellaneous</option></select><span class="lnk" style="font-size:12px">+ Add expense category</span></label>
    <label>Amount *<input class="in" placeholder="0" style="text-align:right"></label><label>📅 Date<input class="in" type="date" value="2026-12-03"></label>
    <label class="full">Paid via *<select class="in" style="max-width:50%"><option>Cash</option><option>Bank</option><option>Cheque</option><option>JazzCash</option></select></label>
    <label class="full">🏭 Supplier <span style="font-weight:600;color:var(--mut)">(optional)</span><select class="in"><option>Select…</option></select></label>
    <label class="full">Note<input class="in" placeholder="Why this payment (e.g. Shop rent December)"></label></div>
    <div class="fa">${btn('Cancel')}${btn('💾 Save*')}</div></div><p style="text-align:center;color:var(--mut);font-size:12px">This posts a double entry automatically: the expense account is debited and cash or bank is credited.</p>`,
  daily: () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px"><div class="card"><h3>Bank Balances</h3>${table({ cols: ['Bank Accounts', 'Balance'], rows: 2 })}</div><div class="card"><h3>Money in / out</h3>${table({ cols: ['Category', 'Money In', 'Money Out'], rows: 3 })}</div></div><div class="card"><h3>Today's Vouchers</h3>${table({ cols: ['Invoice No.', 'Narration', 'Money In', 'Money Out'], rows: 5 })}</div>`,
  reports: () => `<div class="rgrid">${[['🌙', "Today's report", 'Sale, profit and udhar of today. Send it on WhatsApp in one tap.', 'daily-report'], ['🧾', 'Sales', 'Sales by date range', 'reports/sales'], ['📥', 'Purchases', 'Purchase invoices by date range'], ['📦', 'Item-wise purchases', 'Totals per item in the date range'], ['🏷️', 'Supplier discounts', 'List price vs paid cost'], ['🛍️', 'Item-wise sales', "Each item's total sold, and who bought it"], ['™', 'Brand-wise sales', 'Sale, cost and profit per brand'], ['🧾', 'Audit report', 'Every stock in and out with its voucher', 'stock/audit-report'], ['🏬', 'Stock', 'Inventory valuation', 'reports/stock'], ['📈', 'Profit & Loss', 'Revenue vs cost', 'reports/profit'], ['👤', 'Customer profit', 'Profit from each customer'], ['📦', 'Product profit', 'Profit & margin per product'], ['🧾', 'Bill-wise profit', 'Profit & margin per invoice'], ['🏷️', 'Category profit', 'Sale & profit by category'], ['🧊', 'Slow & dead stock', 'Items with few or no sales'], ['🏅', 'Staff performance', 'Sales, profit & commission per staff', 'reports/staff-performance'], ['🧮', 'FBR', 'Tax summary'], ['⏳', 'Expiry', 'Near-expiry & expired stock'], ['⚖️', 'Trial Balance', "Every account's debit/credit"], ['🏛️', 'Balance Sheet', 'Assets, liabilities & equity'], ['📗', 'General Ledger', 'One account, running balance'], ['⏱️', 'Aging', 'Udhaar by age: 30 / 60 / 90 days'], ['👥', 'Party Report', 'Customers or suppliers with balance', 'reports/parties'], ['💰', 'Credit recovery', 'Who paid back udhaar', 'parties/credit-recovery'], ['💵', 'Cash Flow', 'Money in & out, cash and bank'], ['🔐', 'Day close / Z report', 'Day open and close history', 'cash-close/create'], ['💳', 'Payments made', 'Everything paid out between two dates'], ['📲', 'Mobile services', 'Easy load, bills and cash out']].map(([i, b, s, r]) => `<div class="rc" ${r ? `data-go="${r}"` : ''}><i>${i}</i><div><b>${b}</b><small>${s}</small></div></div>`).join('')}</div>`,
  'daily-report': () => `<div class="kf"><div><span>Sales</span><b>Rs 48,650</b></div><div><span>Bills</span><b>24</b></div><div><span>Profit</span><b>Rs 9,240</b></div><div><span>Expenses</span><b>Rs 1,200</b></div></div>
    <div class="tri" style="margin:0"><div class="card"><h3>Sales and profit</h3>${table({ cols: ['Payment', 'Total'], rows: 3 })}</div><div class="card"><h3>Money</h3>${table({ cols: ['Category', 'Money In', 'Money Out'], rows: 2 })}</div><div class="card"><h3>Udhar</h3>${table({ cols: ['Customer', 'Balance'], rows: 2 })}</div></div>`,
  pnl: p => `<div style="display:grid;grid-template-columns:1fr 2fr;gap:12px"><div class="card"><h3>Income Statement</h3><table class="t" style="margin-top:8px"><tbody><tr><td>Sales revenue</td><td class="n">Rs 6,82,400</td></tr><tr><td>− Cost of goods sold</td><td class="n">Rs 5,61,100</td></tr><tr><th>Gross profit</th><th class="n">Rs 1,21,300</th></tr><tr><td>− Expenses</td><td class="n">Rs 38,400</td></tr><tr><th>Net profit</th><th class="n" style="color:#059669">Rs 82,900</th></tr></tbody></table></div><div class="card"><h3>Daily breakdown</h3>${table(p)}</div></div>`,
  settings: () => `<div class="stabs">${['🏪 Shop*', '🧾 Receipt', '🔐 Permissions', '✨ Features', '🌐 Languages', '🖥 Theme POS', '🏷 Label printing', '🔤 Urdu typing & voice', '🏛 FBR', '📲 Mobile services', '🏠 Dashboard'].map(s => `<span class="${s.endsWith('*') ? 'on' : ''}">${s.replace('*', '')}</span>`).join('')}</div>
    <div class="card" style="padding:0;overflow:hidden"><div class="cover">📷 Add cover photo</div><div class="shopid"><span class="mark">404</span><h2 style="margin:0 0 6px">Studio 404 Mart</h2></div>
    <div style="padding:0 18px 18px"><h3>🏪 Shop details</h3><div class="form" style="margin:10px 0 18px"><label>Shop Name<input class="in" value="Studio 404 Mart"></label><label>Phone<input class="in" placeholder="0300 1234567"></label><label class="full">Address<textarea class="in"></textarea></label></div>
    <h3>💰 Bills and money</h3><div class="form" style="grid-template-columns:repeat(4,1fr);margin:10px 0 18px"><label>Currency<input class="in" value="Rs"></label><label>Invoice prefix<input class="in" value="INV-"></label><label>Default tax rate<input class="in" value="0"></label><label>Timezone<select class="in"><option>Asia/Karachi (UTC+5)</option></select></label></div>
    <h3>🔐 POS day open &amp; close</h3><div class="form" style="margin:10px 0"><label class="ck"><input type="radio" name="d" checked> Normal shop</label><label class="ck"><input type="radio" name="d"> 24-hour shop</label><label>New day starts at<input class="in" type="time" value="06:00"></label></div>
    <div class="fa">${btn('Save*')}</div></div></div>`,
  printer: () => `<div class="card" style="margin-bottom:12px;display:flex;align-items:center;gap:12px"><span class="tg y">● Printer helper not found</span><span style="flex:1;color:var(--mut)">Receipts still print through the browser.</span>${btn('Check again')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="card"><h3>Before you start</h3><ul class="steps"><li>Thermal printer (58 or 80 mm) connected by USB</li><li>Printer driver installed in Windows</li><li>Test page prints from Windows</li></ul><h3 style="margin-top:14px">☀️ Every day</h3><p style="color:var(--mut)">Turn the printer on before opening POS.</p></div>
    <div class="card"><h3>Setup in easy steps</h3><ol class="steps"><li>Open Settings → Receipt and pick the paper size.</li><li>Set the printer as default in Windows.</li><li>In the print dialog, set margins to None.</li><li>Print a test receipt from POS.</li></ol><h3 style="margin-top:14px">🛠️ Problems and fixes</h3><p style="color:var(--mut)">Blank print: check paper roll side. Cut text: choose the right paper width.</p></div></div>`,
  import: () => `<div class="card"><h3>Import products</h3><p style="color:var(--mut)">Download the template, fill it in Excel, save as CSV and upload it here. You will see a preview before anything is saved.</p><div class="drop" style="margin:12px 0">⬆<br>Choose CSV file<br><input type="file" accept=".csv" style="margin-top:10px"></div><div class="fa">${btn('Preview*')}</div></div>`,
  profile: () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="card"><h3>Profile information</h3><div class="form" style="grid-template-columns:1fr;margin-top:10px"><label>Name<input class="in" value="Muhammad ShahZaib"></label><label>Email<input class="in" value="owner@studio404.pk"></label></div><div class="fa">${btn('Save*')}</div></div>
    <div class="card"><h3>Update password</h3><div class="form" style="grid-template-columns:1fr;margin-top:10px"><label>Current password<input class="in" type="password"></label><label>New password<input class="in" type="password"></label><label>Confirm password<input class="in" type="password"></label></div><div class="fa">${btn('Save*')}</div></div>
    <div class="card" style="grid-column:1/-1"><h3>🕓 Login history</h3>${table({ cols: ['Date', 'Location', 'IP', 'Device'], rows: 3 })}</div>
    <div class="card" style="grid-column:1/-1;border-color:#fecdd3"><h3 style="color:#be123c">Delete account</h3><p style="color:var(--mut)">Download a backup first. This cannot be undone.</p>${btn('Delete account!')}</div></div>`
};

/* ---------- render ---------- */
function renderPage(r) {
  const p = P[r];
  if (!p) return `<div class="empty">Page not found</div>`;
  let h = `<div class="ph"><div class="tl"><span class="back" data-go="dashboard">‹</span><div><div class="crumb">🏠 Home / ${p.crumb}</div><h1>${p.t}${p.cnt ? `<span class="cnt">${p.cnt}</span>` : ''}</h1></div></div>${p.act ? `<div class="act" style="${p.actLeft ? 'justify-content:flex-start' : ''}">${p.act.map(btn).join('')}</div>` : ''}</div>`;
  if (p.sub) h += `<div class="subtabs">${p.sub.map(s => `<span class="${s.endsWith('*') ? 'on' : ''}">${s.replace('*', '')}</span>`).join('')}</div>`;
  if (p.info) h += `<div class="card" style="margin-bottom:12px;background:#e6f5ff;border-color:#bfe6ff;color:#064f86;font-weight:600;font-size:13px">ℹ ${p.info}</div>`;
  h += cardsRow(p) + kfRow(p);
  if (p.note) h += `<p class="note2">${p.note}</p>`;
  const qfh = p.qf ? `<div class="qf">${p.qf.map((s, i) => `<span class="${i === 0 ? 'on' : ''}">${s}</span>`).join('')}${p.qfRight ? `<span style="margin-left:auto"></span>${p.qfRight.map(x => `<span>${x}</span>`).join('')}` : ''}</div>` : '';
  const fb = (qfh || filterBar(p)) ? `<div class="fwrap">${qfh}${filterBar(p)}</div>` : '';
  if (p.tabsBelow) h += `<div class="subtabs" style="justify-content:flex-start;margin:0 0 12px">${p.tabsBelow.map((x, i) => `<span class="${i ? '' : 'on'}">${x}</span>`).join('')}</div>`;
  if (p.custom) return h + (fb ? `<div class="lcard">${fb}</div>` : '') + CUSTOM[p.custom](p);
  if (p.totHead) {
    const [lab, val, sub, chips, b] = p.totHead;
    return h + (qfh ? `<div style="margin-bottom:12px">${qfh}</div>` : '') + `<div class="lcard">${filterBar(p)}</div><div class="lcard"><div class="tothead"><div><span>${lab}</span><b>${val}</b><small>${sub}</small><div class="tchips">${chips.map(c => `<i>${c}</i>`).join('')}</div></div>${btn(b)}</div>${table(p)}</div>`;
  }
  h += formBox(p);
  const tl = p.tools ? `<div class="filters"><input class="in" style="flex:1;min-width:180px" placeholder="Search…">${p.tools[0] === 'Search' ? btn('Search') : ''}${p.tools.slice(p.tools[0] === 'Search' ? 1 : 0).map(btn).join('')}</div>` : '';
  if (p.tools2) h += `<div style="display:flex;gap:8px;justify-content:flex-end;margin-bottom:8px">${p.tools2.map(btn).join('')}</div>`;
  if (p.cols) h += `<div class="lcard">${fb}${tl}${table(p)}</div>`; else h += (fb || tl ? `<div class="lcard">${fb}${tl}</div>` : '');
  if (p.cols && p.formBtns) h += `<div class="fa">${p.formBtns.map(btn).join('')}</div>`;
  return h;
}
function drawMenu(active) {
  $('#nav').innerHTML = MENU.map(m => {
    if (m.sec) return `<div class="sec">${m.sec}</div>`;
    if (!m.subs) return `<a class="${m.r === active ? 'on' : ''}" data-go="${m.r}">${m.i} ${m.n}</a>`;
    const open = m.subs.some(s => s[1] === active);
    return `<div class="grp ${open ? 'open' : ''}"><a class="${open ? 'on' : ''}" data-tog>${m.i} ${m.n}<span class="ar">⌄</span></a><div class="subs">${m.subs.map(([n, r]) => `<a class="${r === active ? 'on' : ''}" data-go="${r}">${n}</a>`).join('')}</div></div>`;
  }).join('');
}
function go(r) {
  r = r || 'dashboard';
  document.body.dataset.route = r;
  $('#s-pos').classList.toggle('on', r === 'pos');
  $('#s-app').classList.toggle('on', r !== 'pos');
  if (r === 'pos') return;
  drawMenu(r);
  $('#dash').hidden = r !== 'dashboard';
  $('#page').hidden = r === 'dashboard';
  if (r !== 'dashboard') $('#page').innerHTML = renderPage(r);
  document.title = (r === 'dashboard' ? 'Dashboard' : (P[r]?.t || r).replace(/^\S+\s/, '')) + ' · Studio 404 POS';
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); location.hash = '#/' + g.dataset.go; return; }
  const t = e.target.closest('[data-tog]');
  if (t) t.parentElement.classList.toggle('open');
});
window.addEventListener('hashchange', () => go(location.hash.slice(2)));
go(location.hash.slice(2));

/* ---------- modals (forms seen on the reference pages) ---------- */
const MODALS = {
  '🚛 Make bills + load sheet': ['Delivery man:sel', 'Vehicle no.', 'Date:date', 'Notes:area', '✓ Make bills + load sheet'],
  '💵 Quick pay': ['Supplier:sel', 'Open udhar invoice:sel', 'Amount *', 'Payment method *:sel', '🏦 Which bank?:sel', 'Payment date *:date', 'Note', '💵 Pay'],
  '💰 Quick Payment': ['Customer / supplier *:sel', 'Amount *', 'Payment method *:sel', 'Date:date', 'Note', '💰 Save payment'],
  '👤 Add partner': ['Name *', 'Phone', 'ID card / CNIC', 'Joined On:date', 'Address:area', 'Profit share %', 'Loss share %', 'Save'],
  '＋ Add payments': ['Type:sel', 'Owner / partner:sel', 'Amount', 'Which bank?:sel', 'Date:date', 'Note', 'Save'],
  'parties|+ Add': ['Name *', 'Type:sel', 'Phone', 'Area:sel', 'Address:area', 'Opening balance', 'Save'],
  'bank-accounts|+ Add': ['Name *', 'Account Title', 'Account Number', 'Opening Balance', 'Save'],
  'cheques|+ Add': ['Direction:sel', 'Cheque No. *', 'Bank', 'Customer / supplier:sel', 'Amount *', 'Cheque date:date', 'Save'],
  '+ Add Product': ['Product name *', 'Code', 'Category:sel', 'Brand:sel', 'Unit:sel', 'Barcode', 'Purchase price *', 'Sale price *', 'Wholesale price', 'Opening stock', 'Low-stock alert', 'Expiry date:date', 'Image:file', 'Save'],
  '+ Add Category': ['Name *', 'Code', 'Parent:sel', 'Save'],
  '+ Add Brand': ['Name *', 'Code', 'Save'],
  '+ Add Unit': ['Name *', 'Short Name *', 'Save'],
  '+ Add Employee': ['Name *', 'Phone', 'Designation', 'Branch:sel', 'Monthly Salary', 'Commission %', 'Joined On:date', 'Save'],
  '+ Transfer': ['From Branch *:sel', 'To Branch *:sel', 'Product *:sel', 'Quantity *', 'Note', 'Save'],
  '+ New area': ['Area name *', 'Route day:sel', 'Save'],
  '+ Reminder': ['Customer *:sel', 'Date *:date', 'Reminder time:time', 'Note:area', 'Save'],
  '+ Add Account': ['Code *', 'Name *', 'Type *:sel', 'Save'],
  '+ Advance': ['Employee *:sel', 'Amount *', 'Method:sel', 'Date:date', 'Note', 'Save']
};
const LINKS = { '+ New Sale': 'pos', '+ Add Expense': 'expenses/create', '💸 Add Expense': 'expenses/create', '+ Receive purchase': 'stock/purchases/create', '🗑 Deleted products': 'products/deleted', '⬆ Bulk import': 'products/import', '📒 Daily Book': 'journal/daily', '💰 Day Close': 'cash-close/create', '💰 Credit recovery': 'parties/credit-recovery', '🔔 Payment reminders': 'parties/payment-reminders', '📍 Areas': 'parties/areas', '📥 Purchases': 'stock/purchases', '🧾 Audit report': 'stock/audit-report', '📝 Purchase orders': 'purchase-orders', '↩️ Returns register': 'returns', '↩️ Purchase Returns': 'stock/purchase-returns', '🔀 Stock Transfers': 'stock/transfers', '⚖️ Stock Adjustment': 'stock/adjust', '📋 Stock audit': 'stock/audits', '🗑️ Stock Write-off': 'stock/writeoff', '🛒 POS Terminal': 'pos', '🧾 Recent Sales': 'sales', '📋 Estimates': 'estimates', '📝 Sale orders': 'sale-orders', '🚚 Delivery notes': 'delivery-notes', '📦 Products': 'products', '🏷 Categories': 'categories', '™ Brands': 'brands', '📏 Units': 'units', '🧾 Payroll': 'hr/salaries', '💵 Advances & part payments': 'hr/salaries?advances', '+ Add line': null };
document.body.insertAdjacentHTML('beforeend', '<div class="mw" id="mw" hidden><div class="md"><div class="mh"><h3 id="mt"></h3><button class="b" data-x>✕</button></div><div class="mb" id="mb"></div></div></div>');
function openModal(title) {
  const f = MODALS[document.body.dataset.route + '|' + title] || MODALS[title];
  const fields = f.slice(0, -1).map(s => { const x = field(s, true); return `<label class="${x.wide ? 'full' : ''}">${x.lab}${x.ctl}</label>`; }).join('');
  $('#mt').textContent = title.replace(/^[^A-Za-z]+/, '') || 'Add';
  $('#mb').innerHTML = `<div class="form">${fields}</div><div class="fa"><button class="b" data-x>Cancel</button>${btn(f[f.length - 1] + '*')}</div>`;
  $('#mw').hidden = false;
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-x]') || e.target.id === 'mw') { $('#mw').hidden = true; return; }
  const b = e.target.closest('button.b, .subtabs span');
  if (!b || b.closest('#mw')) return;
  const label = b.textContent.trim();
  if (LINKS[label]) { location.hash = '#/' + LINKS[label]; return; }
  if (document.body.dataset.route === 'journal' && label === '+ Add') { location.hash = '#/journal/create'; return; }
  if (MODALS[document.body.dataset.route + '|' + label] || MODALS[label]) openModal(label);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#mw').hidden = true; });

/* ---------- settings tabs ---------- */
const PRINT_OPTS = ['Logo', 'Shop name with logo', 'NTN / STRN', 'Date and time', 'Customer name', 'Customer phone', 'Customer address', 'Cashier name', '# (line number)', 'Rate (price each)', 'Retail and wholesale price', 'Paid and change', 'Tax', 'Discount', 'Discount as %', 'Show customer balance / udhar', 'Bill note', 'Footer message', 'FBR QR code', 'Received by line', 'Printed on'];
const PERMS = ['🛒 Sell in POS', 'Give discount', 'Edit price in POS', 'Cancel / return a sale', 'See cost price & profit', '📦 Add / edit products', 'Receive purchases', '💰 Add expenses', 'Close the day', 'See reports', 'Change settings'];
const hr = '<hr style="border:0;border-top:1px dashed #999">';
const SET_TABS = {
  '🧾 Receipt': () => `<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:12px"><div class="card"><h3>🧾 Receipt</h3><div class="form" style="margin:10px 0 16px"><label>Receipt format<select class="in"><option>🧾 Thermal slip</option><option>📄 A4 / A5 bill</option></select></label><label>Thermal paper size<select class="in"><option>80 mm</option><option>58 mm</option></select></label></div>
    <h3>👁 What to print</h3><div class="form" style="grid-template-columns:repeat(3,1fr);margin-top:10px">${PRINT_OPTS.map((x, i) => `<label class="ck"><input type="checkbox" ${i < 12 || i === 15 || i === 17 ? 'checked' : ''}> ${x}</label>`).join('')}</div>
    <h3 style="margin-top:16px">🔠 Font size</h3><div style="display:flex;gap:8px;align-items:center;margin-top:8px"><button class="b">−</button><b>12 px</b><button class="b">+</button></div>
    <label style="display:block;margin-top:14px;font-weight:700;font-size:12.5px">Receipt notes / footer<textarea class="in">Shukriya! Phir tashreef layen.</textarea></label><div class="fa"><button class="b">↺ Back to default</button>${btn('Save*')}</div></div>
    <div class="card"><h3>🖨 Live preview</h3><div class="rp" style="margin-top:10px"><div style="text-align:center;font-weight:700;font-size:14px">Studio 404 Mart</div><div style="text-align:center">Main Bazaar · 0300 1234567</div>${hr}INV-000624 · 03 Dec 2026 4:05 PM<br>Customer: Walk-in · Cashier: Ali${hr}Basmati rice 5kg<br>2 × 1,850 <span style="float:right">3,700</span><br>Sugar 1kg<br>1 × 160 <span style="float:right">160</span><br>Cola 1.5L<br>3 × 200 <span style="float:right">600</span>${hr}Subtotal <span style="float:right">4,460</span><br>Discount <span style="float:right">-60</span><br><b>TOTAL <span style="float:right">Rs 4,400</span></b><br>Cash received <span style="float:right">5,000</span><br>Change <span style="float:right">600</span>${hr}<div style="text-align:center">Shukriya! Phir tashreef layen.</div></div></div></div>`,
  '🔐 Permissions': () => `<div class="card"><h3>🔐 Permissions</h3><div class="tw" style="margin-top:10px"><table class="t"><thead><tr><th>Permission</th><th>Owner</th><th>Manager</th><th>Cashier</th></tr></thead><tbody>${PERMS.map((x, i) => `<tr><td>${x}</td><td><input type="checkbox" checked disabled></td><td><input type="checkbox" ${i < 9 ? 'checked' : ''}></td><td><input type="checkbox" ${i < 2 ? 'checked' : ''}></td></tr>`).join('')}</tbody></table></div><div class="fa">${btn('Save*')}</div></div>`,
  '✨ Features': () => `<div class="card"><h3>✨ Features</h3><div class="form" style="margin-top:10px">${['Wholesale price', 'Brands', 'Expiry dates', 'Multiple branches', 'Sale orders & delivery notes', 'Estimates', 'Cheques', 'HR & payroll', 'Partners & profit sharing', 'Mobile services (easy load)', 'Tax on bills', 'Barcode labels'].map((x, i) => `<label class="ck"><input type="checkbox" ${i % 3 ? 'checked' : ''}> ${x}</label>`).join('')}</div><div class="fa">${btn('Save*')}</div></div>`,
  '🌐 Languages': () => `<div class="card"><h3>🌐 Languages</h3><div class="form" style="margin-top:10px"><label>App language<select class="in"><option>English</option><option>اردو (Urdu)</option></select></label><label>Receipt language<select class="in"><option>Same as app</option><option>English</option><option>اردو</option></select></label></div><div class="fa">${btn('Save*')}</div></div>`
};
let SHOP_HTML = null;
document.addEventListener('click', e => {
  const t = e.target.closest('.stabs span');
  if (!t) return;
  document.querySelectorAll('.stabs span').forEach(x => x.classList.toggle('on', x === t));
  const key = t.textContent.trim();
  const box = t.parentElement.nextElementSibling;
  if (!SHOP_HTML) SHOP_HTML = box.outerHTML;
  const html = key === '🏪 Shop' ? SHOP_HTML : (SET_TABS[key] ? SET_TABS[key]() : `<div class="card"><h3>${key}</h3><p style="color:var(--mut)">Options for ${key.replace(/^\S+\s/, '')} come here.</p><div class="fa">${btn('Save*')}</div></div>`);
  const wrap = document.createElement('div'); wrap.innerHTML = html;
  box.replaceWith(wrap.firstElementChild);
});
window.addEventListener('hashchange', () => { SHOP_HTML = null; });

/* ---------- dashboard: all analytics tabs + range ---------- */
(function () {
  const pills = document.querySelector('#dash .pills');
  if (!pills) return;
  pills.innerHTML = ['📈 Sales per day', '💰 Profit & Loss', '💵 Cash Flow', '📒 Udhaar (credit)', '⏰ Busy hours & payments', '🗂 Categories & staff', '🔥 Selling the most', '⚠️ Low stock', '🐢 Not selling'].map((x, i) => `<span class="${i ? '' : 'on'}" style="cursor:pointer">${x}</span>`).join('');
  pills.addEventListener('click', e => { const s = e.target.closest('span'); if (!s) return; pills.querySelectorAll('span').forEach(x => x.classList.toggle('on', x === s)); const h = pills.nextElementSibling.querySelector('b'); if (h) h.textContent = s.textContent.replace(/^\S+\s/, ''); });
  const rb = document.querySelector('#dash .dark');
  if (rb) rb.outerHTML = `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${['7 days', '30 days', '90 days', 'This month'].map((x, i) => `<button class="b ${i === 1 ? 'd' : ''}" data-rng>${x}</button>`).join('')}<input class="in" type="date" style="width:140px" value="2026-11-04"><input class="in" type="date" style="width:140px" value="2026-12-03"><button class="b p">Show</button></div>`;
  document.addEventListener('click', e => { const r = e.target.closest('[data-rng]'); if (r) document.querySelectorAll('[data-rng]').forEach(x => x.classList.toggle('d', x === r)); });
})();

document.addEventListener('change', e => {
  if (!e.target.matches('table.t td input[type=checkbox]')) return;
  const n = document.querySelectorAll('table.t td input[type=checkbox]:checked').length, bar = document.querySelector('.bulkbar');
  if (bar) { bar.hidden = !n; bar.querySelector('b').textContent = n + ' selected'; }
});

/* ---------- pass 2: sections measured on the reference ---------- */
const SALES_TABS = ['🛒 POS Terminal', '🧾 Recent Sales', '📋 Estimates', '📝 Sale orders', '🚚 Delivery notes'];
const on = (arr, k) => arr.map(x => x === k ? x + '*' : x);
const DATE_CHIPS = ['All time', 'Today', 'Yesterday', 'Last 7 days', 'This month', 'Custom ↓'];
const MONEY_TABS = ['📓 General Roznamcha', '📘 Accounts', '🏦 Bank Accounts'];
const HR_TABS = ['👥 Employees', '🗓 Attendance', '💰 Salaries'];
Object.assign(P['sales'], { qf: ['📅 Today', '📅 This month', '📅 Last month'], qfRight: ['📒 Udhaar (credit) bills', '⚠️ Credit without customer'], note: '🛍️ <b>Item-wise:</b> each item\'s total sold, and who bought it <span class="lnk">→</span>' });
Object.assign(P['estimates'], { sub: on(SALES_TABS, '📋 Estimates') });
Object.assign(P['sale-orders'], { qf: ['All', 'Open', 'Converted', 'Cancelled', 'Expired'] });
Object.assign(P['delivery-notes'], { sub: on(SALES_TABS, '🚚 Delivery notes'), qf: ['All', 'Draft', 'Confirmed', 'Cancelled'] });
Object.assign(P['parties/credit-recovery'], { kf: [['Recovery total', 'Rs 18,500', '03 Dec 2026'], ['🧾 Entries', '4'], ['👥 Customers paid', '3'], ['💳 By payment method', 'Cash Rs 14,000', 'JazzCash Rs 4,500']], qf: ['Today', 'Yesterday', 'Last 7 days', 'This month', '📅 Custom dates'] });
Object.assign(P['parties/payment-reminders'], { kf: [['To collect today', 'Rs 12,400'], ['Overdue', '2'], ['Today', '1'], ['Upcoming', '3']], qf: null, note: 'Set a payment date on an udhar bill and it shows here. Send a WhatsApp reminder in one tap.' });
Object.assign(P['parties/areas'], { note: 'Group shops by market area. Lists and recovery sheets can be filtered by area.' });
Object.assign(P['reports/parties'], { act: ['⤓ Download Excel', '🖨 Download PDF'] });
Object.assign(P['stock'], { actLeft: true, cards: null, kf: [['📦 Products', '312'], ['✅ In stock', '296'], ['⚠️ Low stock', '4'], ['🚨 Out of stock', '2'], ['⏸ Inactive', '3'], ['💰 Stock value', 'Rs 8,87,800'], ['🗑 Wastage this month', 'Rs 1,250'], ['📋 Stock count this month', 'Net +Rs 400', 'Short Rs 600 · Extra Rs 1,000']], kfCols: 4 });
Object.assign(P['reorder'], { note: 'Items at or below their low-stock alert, by supplier. Tick, set the quantity and send the list on WhatsApp. Nothing is saved and no stock moves.' });
Object.assign(P['stock/audit-report'], { qf: ['Today', 'Last 7 days', 'This month'], kf: [['Total sales', 'Rs 48,650', '62 qty'], ['Total purchases', 'Rs 1,12,000', '140 qty'], ['Returns', '↩ Rs 4,100', '↪ Rs 0'], ['Stock adjustments', '+3 / −2']] });
Object.assign(P['returns'], { qf: ['All', '🧾 Sale return', '📥 Purchase Return', '📅 Today', '📅 This month', '📅 Last month'] });
Object.assign(P['stock/purchase-returns'], { qf: ['All', '🧾 Sale return', '📥 Purchase Return', '📅 Today', '📅 This month', '📅 Last month'] });
Object.assign(P['stock/transfers'], { kf: [['Transfers', '2'], ['Items', '5'], ['Total qty', '48'], ['Value (cost)', 'Rs 24,600']], tabsBelow: ['🔀 Transfers', '📥 Received', '📋 All items', '📦 Item-wise', '🏬 Branch-wise'] });
Object.assign(P['stock/audits'], { kf: [['Stock audit', '2', 'Items counted 14 · 3 with difference'], ['Shortage', 'Rs 600'], ['Extra', 'Rs 1,000'], ['Net', '+Rs 400']], note: 'Shortage and extra are worked out at cost price.' });
Object.assign(P['stock/writeoff'], { note: 'Remove damaged, expired or lost stock. The value is booked as a loss so profit stays accurate.' });
Object.assign(P['stock/purchases'], { qf: ['All purchases', 'Udhar due only', '📅 Today', '📅 This month', '📅 Last month'] });
Object.assign(P['purchase-orders'], { sub: ['📦 Stock', '📥 Purchases', '📝 Purchase orders*'], qf: ['All', 'Draft', 'Ordered', 'Partially received', 'Received', 'Cancelled'] });
Object.assign(P['accounts'], { sub: on(MONEY_TABS, '📘 Accounts'), note: 'Numbering: 1xxx Asset · 2xxx Liability · 3xxx Equity · 4xxx Income · 5xxx Expense' });
Object.assign(P['bank-accounts'], { sub: on(MONEY_TABS, '🏦 Bank Accounts'), kf: [['🏦 Money in all banks now', 'Rs 2,45,000'], ['📥 Cheques in hand', 'Rs 45,000', '1 cheque · not in the bank yet']], kfCols: 2, note: 'Add your banks here. When you pay or receive via bank, pick the bank. Each keeps its own ledger.' });
Object.assign(P['expenses'], { act: null, qf: DATE_CHIPS, kf: [['Total expenses (all time)', 'Rs 38,400', '24 expenses'], ['Expenses paid', 'Cash Rs 30,900', 'Bank Rs 7,500']], kfCols: 2, tools2: ['⤓ Download PDF', '⤓ CSV', '+ Add Expense*'] });
Object.assign(P['journal'], { sub: on(MONEY_TABS, '📓 General Roznamcha') });
Object.assign(P['journal/daily'], { kf: [['Opening cash & bank', 'Rs 2,50,000', 'Cash on hand Rs 5,000'], ['Money in (cash & bank)', 'Rs 52,700'], ['Money out (cash & bank)', 'Rs 16,250'], ['Closing cash & bank', 'Rs 2,86,450', 'Cash on hand Rs 31,450']] });
Object.assign(P['capital'], { cards: null, kf: [['Money in business', 'Rs 8,50,000', 'Where does it come from?'], ['Money taken out', 'Rs 60,000'], ['Loss not shared yet', 'Rs 0'], ['Owner / partner', '2']], tabsBelow: ['🧾 History', '👥 Partner shares', '📊 Profit sharing history'], act: ['👤 Add partner', '＋ Add payments*'] });
Object.assign(P['cheques'], { cards: null, kf: [['📥 Cheques in hand', 'Rs 45,000', '1 cheque · not in the bank yet'], ['📤 Cheques given, not cleared', 'Rs 30,000', '1 cheque · not out of the bank yet']], kfCols: 2 });
Object.assign(P['reports/sales'], { note: 'All figures are net of returns. Revenue counts completed sales only.', qf: DATE_CHIPS, kf: [['🧾 Net invoices', '612'], ['💵 Subtotal', 'Rs 6,95,300'], ['➖ Less', 'Rs 12,900'], ['📦 Cost price', 'Rs 5,61,100'], ['🧮 Net tax', 'Rs 0'], ['💰 Net total', 'Rs 6,82,400'], ['📈 Profit', 'Rs 1,21,300']], kfCols: 7 });
Object.assign(P['reports/profit'], { note: 'Sales, their cost and returns follow the sale date. Expenses, other income and supplier bills follow their entry date.', kf: [['💵 Revenue', 'Rs 6,82,400'], ['📦 Cost of goods', 'Rs 5,61,100'], ['🏷️ Discount', 'Rs 12,900', 'already deducted'], ['📈 Net profit', 'Rs 82,900'], ['📊 Margin', '12.1%']], kfCols: 5, act: ['⤓ Download PDF', '⤓ CSV'] });
Object.assign(P['reports/stock'], { kf: [['📦 Products', '312'], ['🏷️ Stock value (cost)', 'Rs 8,87,800'], ['💵 Stock value (sale)', 'Rs 10,64,500'], ['📈 Potential profit', 'Rs 1,76,700']], act: ['🖨 Download PDF', '⤓ CSV'] });
Object.assign(P['reports/staff-performance'], { qf: ['This month', 'Last month'], kf: [['Employee', '3'], ['Sales', 'Rs 6,82,400'], ['Commission', 'Rs 6,820']], kfCols: 3, note: 'Each sale is credited to the employee who made it. Set a commission % on the employee (HR → Employees) to see it here.' });
Object.assign(P['hr/employees'], { sub: on(HR_TABS, '👥 Employees') });
Object.assign(P['hr/attendance'], { sub: on(HR_TABS, '🗓 Attendance') });
Object.assign(P['hr/salaries'], { sub: on(HR_TABS, '💰 Salaries'), tabsBelow: ['🧾 Payroll', '💵 Advances & part payments'], kf: [['Employees', '3'], ['Pending', 'Rs 45,000', '2 employees'], ['Paid', 'Rs 25,000', '1 employee'], ['Total', 'Rs 70,000']] });
Object.assign(P['hr/salaries?advances'], { sub: on(HR_TABS, '💰 Salaries') });
Object.assign(P['settings/payment-methods'], { note: 'Which ways your shop takes money. Add your own or hide what you do not use; the whole app follows this list.' });
Object.assign(P['branches'], { note: 'Receipt shop name and logo are printed on receipts from this branch only. Blank = shop-wide name and logo from Settings.' });
Object.assign(P['catalog'], { act: ['💬 Send on WhatsApp*', '🖨 Print A4', '📋 Copy'] });
LINKS['👥 Employees'] = 'hr/employees'; LINKS['🗓 Attendance'] = 'hr/attendance'; LINKS['💰 Salaries'] = 'hr/salaries';
LINKS['📓 General Roznamcha'] = 'journal'; LINKS['📘 Accounts'] = 'accounts'; LINKS['🏦 Bank Accounts'] = 'bank-accounts'; LINKS['📦 Stock'] = 'stock';
document.addEventListener('click', e => { const c = e.target.closest('.qf span, .subtabs span'); if (!c || LINKS[c.textContent.trim()]) return; c.parentElement.querySelectorAll('span').forEach(x => x.classList.toggle('on', x === c)); });
go(location.hash.slice(2));
Object.assign(P['expenses'], { kf: null, tools2: null, goExtra: ['⤓ Download PDF', '⤓ CSV'], totHead: ['Total Expenses (All time)', 'Rs 38,400', '24 expenses', ['Payment method:', 'Cash Rs 30,900', 'Bank Rs 7,500'], '+ Add Expense*'] });
go(location.hash.slice(2));
