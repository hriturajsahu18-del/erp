// server/controllers/invoiceController.js - Invoice Management Controller
const { query, execute, queryOne, beginTransaction } = require('../models/database');
const PDFDocument = require('pdfkit');
const { sendInvoiceEmail } = require('../utils/emailService');

/**
 * Generate unique invoice number
 */
const generateInvoiceNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(4, '0');
  return `INV-${year}${month}${day}-${random}`;
};

/**
 * Get all invoices with filtering and pagination
 * GET /api/invoices?payment_status=&date_from=&date_to=&limit=10&offset=0
 */
const getAllInvoices = async (req, res) => {
  try {
    const { payment_status, date_from, date_to, limit = 10, offset = 0 } = req.query;

    // Build WHERE clause
    let whereClause = '1=1';
    let params = [];

    if (payment_status) {
      whereClause += ' AND payment_status = ?';
      params.push(payment_status);
    }

    if (date_from) {
      whereClause += ' AND DATE(i.created_at) >= ?';
      params.push(date_from);
    }

    if (date_to) {
      whereClause += ' AND DATE(i.created_at) <= ?';
      params.push(date_to);
    }

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM invoices i WHERE ${whereClause}`;
    const countResult = await query(countSql, params);
    const total = countResult?.[0]?.total;

    // Get paginated results
    const sql = `
      SELECT 
        i.*,
        t.issue_description,
        c.name as customer_name,
        c.email as customer_email
      FROM invoices i
      LEFT JOIN tickets t ON i.ticket_id = t.id
      LEFT JOIN customers c ON t.customer_id = c.id
      WHERE ${whereClause}
      ORDER BY i.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const results = await query(sql, [...params, parseInt(limit), parseInt(offset)]);

    res.json({
      success: true,
      data: results,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoices',
    });
  }
};

/**
 * Get invoice by ID with line items
 * GET /api/invoices/:id
 */
const getInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await queryOne(
      `SELECT 
        i.*,
        t.issue_description,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        c.address as customer_address
      FROM invoices i
      LEFT JOIN tickets t ON i.ticket_id = t.id
      LEFT JOIN customers c ON t.customer_id = c.id
      WHERE i.id = ?`,
      [id]
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Get line items
    const lineItems = await query(
      'SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC',
      [id]
    );

    res.json({
      success: true,
      data: {
        ...invoice,
        lineItems,
      },
    });
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoice',
    });
  }
};

/**
 * Create new invoice with line items
 * POST /api/invoices
 * Body: { ticket_id, line_items: [{ product_id?, description, quantity, unit_price, tax_rate, item_type }], billing_type, notes }
 */
const createInvoice = async (req, res) => {
  const conn = await beginTransaction();

  try {
    const { ticket_id, line_items, billing_type = 'service', notes } = req.body;

    // Validation
    if (!ticket_id || !line_items || line_items.length === 0) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: 'Ticket ID and line items are required',
      });
    }

    if (!['service', 'amc', 'product', 'mixed'].includes(billing_type)) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: 'Invalid billing type',
      });
    }

    // Check if ticket exists
    const ticket = await queryOne(
      'SELECT t.*, c.email FROM tickets t LEFT JOIN customers c ON t.customer_id = c.id WHERE t.id = ?',
      [ticket_id]
    );

    if (!ticket) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Calculate totals
    let subtotal = 0;
    let totalTax = 0;

    const processedItems = line_items.map((item) => {
      const qty = parseInt(item.quantity) || 1;
      const price = parseFloat(item.unit_price) || 0;
      const taxRate = parseFloat(item.tax_rate) || 0;

      const lineSubtotal = qty * price;
      const lineTax = lineSubtotal * (taxRate / 100);
      const lineTotal = lineSubtotal + lineTax;

      subtotal += lineSubtotal;
      totalTax += lineTax;

      return {
        product_id: item.product_id || null,
        description: item.description,
        quantity: qty,
        unit_price: price,
        tax_rate: taxRate,
        tax_amount: parseFloat(lineTax.toFixed(2)),
        line_total: parseFloat(lineTotal.toFixed(2)),
        item_type: item.item_type || 'service',
      };
    });

    const totalAmount = subtotal + totalTax;
    const invoiceNumber = generateInvoiceNumber();

    // Insert invoice
    const invoiceResult = await conn.execute(
      `INSERT INTO invoices (ticket_id, invoice_number, subtotal, total_tax, total_amount, billing_type, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        ticket_id,
        invoiceNumber,
        parseFloat(subtotal.toFixed(2)),
        parseFloat(totalTax.toFixed(2)),
        parseFloat(totalAmount.toFixed(2)),
        billing_type,
        notes || null,
      ]
    );

    const invoiceId = invoiceResult?.[0]?.insertId;

    // Insert line items
    for (const item of processedItems) {
      await conn.execute(
        `INSERT INTO invoice_items (invoice_id, product_id, description, quantity, unit_price, tax_rate, tax_amount, line_total, item_type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          invoiceId,
          item.product_id,
          item.description,
          item.quantity,
          item.unit_price,
          item.tax_rate,
          item.tax_amount,
          item.line_total,
          item.item_type,
        ]
      );
    }

    await conn.commit();
    conn.release();

    const invoice = await queryOne('SELECT * FROM invoices WHERE id = ?', [invoiceId]);

    // Send email notification (non-blocking)
    if (ticket.email) {
      sendInvoiceEmail(ticket.email, invoiceNumber, totalAmount);
    }

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    await conn.rollback();
    conn.release();
    console.error('Create invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create invoice',
    });
  }
};

/**
 * Update invoice payment status
 * PUT /api/invoices/:id/payment-status
 */
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    // Validation
    if (!['unpaid', 'paid', 'cancelled'].includes(payment_status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status',
      });
    }

    // Check if invoice exists
    const invoice = await queryOne('SELECT * FROM invoices WHERE id = ?', [id]);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Update payment status
    await execute(
      'UPDATE invoices SET payment_status = ? WHERE id = ?',
      [payment_status, id]
    );

    const updated = await queryOne('SELECT * FROM invoices WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Payment status updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update payment status',
    });
  }
};

/**
 * Generate and download invoice PDF
 * GET /api/invoices/:id/pdf
 */
const generateInvoicePDF = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch invoice with details
    const invoice = await queryOne(
      `SELECT 
        i.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        c.address as customer_address
      FROM invoices i
      LEFT JOIN tickets t ON i.ticket_id = t.id
      LEFT JOIN customers c ON t.customer_id = c.id
      WHERE i.id = ?`,
      [id]
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Fetch line items
    const lineItems = await query(
      'SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC',
      [id]
    );

    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoice_number}.pdf"`);

    doc.pipe(res);

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text(process.env.APP_NAME || 'ITSM ERP System', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).font('Helvetica').text('Service Invoice', { align: 'center' });
    doc.moveDown(1);

    // Invoice details
    doc.fontSize(10);
    doc.text(`Invoice #: ${invoice.invoice_number}`, 50, doc.y);
    doc.text(`Date: ${new Date(invoice.created_at).toLocaleDateString()}`, 50, doc.y);
    doc.text(`Status: ${invoice.payment_status.toUpperCase()}`, 50, doc.y);
    doc.moveDown(1);

    // Customer details
    doc.font('Helvetica-Bold').text('Bill To:', 50, doc.y);
    doc.font('Helvetica');
    doc.text(invoice.customer_name || 'N/A', 50, doc.y);
    doc.text(invoice.customer_email || '', 50, doc.y);
    doc.text(invoice.customer_phone || '', 50, doc.y);
    doc.text(invoice.customer_address || '', 50, doc.y);
    doc.moveDown(1);

    // Line items table header
    const pageWidth = doc.page.width;
    const tableY = doc.y;
    const colWidth = (pageWidth - 100) / 5;

    doc.font('Helvetica-Bold').fontSize(10);
    doc.text('Description', 50, tableY);
    doc.text('Qty', 50 + colWidth * 2, tableY);
    doc.text('Unit Price', 50 + colWidth * 2.7, tableY);
    doc.text('Tax %', 50 + colWidth * 3.5, tableY);
    doc.text('Total', 50 + colWidth * 4.2, tableY);

    // Separator line
    doc.moveTo(50, doc.y + 15).lineTo(pageWidth - 50, doc.y + 15).stroke();
    doc.moveDown(3);

    // Line items
    doc.font('Helvetica').fontSize(9);
    lineItems.forEach((item) => {
      const desc = item.description.substring(0, 25);
      doc.text(desc, 50, doc.y);
      doc.text(item.quantity.toString(), 50 + colWidth * 2, doc.y - 15);
      doc.text(`Rs.${parseFloat(item.unit_price).toFixed(2)}`, 50 + colWidth * 2.7, doc.y - 15);
      doc.text(`${parseFloat(item.tax_rate).toFixed(1)}%`, 50 + colWidth * 3.5, doc.y - 15);
      doc.text(`Rs.${parseFloat(item.line_total).toFixed(2)}`, 50 + colWidth * 4.2, doc.y - 15);
      doc.moveDown(3);
    });

    // Totals section
    doc.moveTo(50, doc.y).lineTo(pageWidth - 50, doc.y).stroke();
    doc.moveDown(0.5);

    const totalsX = 50 + colWidth * 3;
    doc.font('Helvetica').fontSize(10);
    doc.text('Subtotal:', totalsX, doc.y, { width: 100, align: 'right' });
    doc.text(`Rs.${parseFloat(invoice.subtotal).toFixed(2)}`, totalsX + 100, doc.y - 15, { width: 50, align: 'right' });

    doc.moveDown(0.5);
    doc.text('Total Tax:', totalsX, doc.y, { width: 100, align: 'right' });
    doc.text(`Rs.${parseFloat(invoice.total_tax).toFixed(2)}`, totalsX + 100, doc.y - 15, { width: 50, align: 'right' });

    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').fontSize(11);
    doc.text('Total:', totalsX, doc.y, { width: 100, align: 'right' });
    doc.text(`Rs.${parseFloat(invoice.total_amount).toFixed(2)}`, totalsX + 100, doc.y - 15, { width: 50, align: 'right' });

    // Footer
    doc.moveDown(2);
    doc.fontSize(9).font('Helvetica');
    doc.text('Thank you for your business!', { align: 'center' });
    doc.text(`Generated on ${new Date().toLocaleDateString()} - ${process.env.APP_NAME}`, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate PDF',
    });
  }
};

/**
 * Delete invoice (only if unpaid)
 * DELETE /api/invoices/:id
 */
const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if invoice exists
    const invoice = await queryOne('SELECT * FROM invoices WHERE id = ?', [id]);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Only allow deletion if unpaid
    if (invoice.payment_status !== 'unpaid') {
      return res.status(400).json({
        success: false,
        message: 'Can only delete unpaid invoices',
      });
    }

    // Delete invoice (cascade deletes line items)
    await execute('DELETE FROM invoices WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Invoice deleted successfully',
    });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete invoice',
    });
  }
};

module.exports = {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updatePaymentStatus,
  generateInvoicePDF,
  deleteInvoice,
};
