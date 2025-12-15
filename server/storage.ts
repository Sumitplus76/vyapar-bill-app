import { 
  type User, type InsertUser,
  type Product, type InsertProduct,
  type Customer, type InsertCustomer,
  type Invoice, type InsertInvoice,
  type InvoiceItem, type InsertInvoiceItem,
  type Settings, type InsertSettings,
  type DashboardStats, type SalesChartData, type CartItem
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  updateProductStock(id: string, quantityChange: number): Promise<boolean>;
  
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  getInvoiceWithItems(id: string): Promise<(Invoice & { items: InvoiceItem[] }) | undefined>;
  createInvoice(invoice: InsertInvoice, items: CartItem[]): Promise<Invoice & { items: InvoiceItem[] }>;
  
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<InsertSettings>): Promise<Settings>;
  getNextInvoiceNumber(): Promise<string>;
  
  getDashboardStats(): Promise<DashboardStats>;
  getSalesChartData(): Promise<SalesChartData[]>;
  getReportData(startDate: string, endDate: string): Promise<{
    invoices: Invoice[];
    totalSales: number;
    totalCgst: number;
    totalSgst: number;
    totalProfit: number;
    productSales: { productName: string; quantity: number; revenue: number }[];
    customerSales: { customerName: string; invoiceCount: number; totalAmount: number }[];
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private customers: Map<string, Customer>;
  private invoices: Map<string, Invoice>;
  private invoiceItems: Map<string, InvoiceItem[]>;
  private settings: Settings;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.customers = new Map();
    this.invoices = new Map();
    this.invoiceItems = new Map();
    
    this.settings = {
      id: randomUUID(),
      shopName: "VyaparBill Store",
      address: "123 Main Street, City, State - 400001",
      phone: "9876543210",
      email: "contact@vyaparbill.com",
      gstin: "22AAAAA0000A1Z5",
      logoUrl: null,
      invoicePrefix: "INV",
      nextInvoiceNumber: 1,
      termsAndConditions: "1. Goods once sold will not be taken back.\n2. Subject to local jurisdiction.",
      bankDetails: "Bank: State Bank\nA/C: 1234567890\nIFSC: SBIN0001234",
    };
    
    const adminId = randomUUID();
    this.users.set(adminId, {
      id: adminId,
      username: "admin",
      password: "admin123",
    });
    
    this.seedSampleData();
  }

  private seedSampleData() {
    const sampleProducts: InsertProduct[] = [
      { name: "Samsung Galaxy M14", category: "Electronics", purchasePrice: 11000, sellingPrice: 13499, gstPercent: 18, stockQuantity: 25, unit: "pcs", hsn: "8517" },
      { name: "Laptop Bag", category: "Electronics", purchasePrice: 450, sellingPrice: 699, gstPercent: 18, stockQuantity: 50, unit: "pcs", hsn: "4202" },
      { name: "USB Cable Type-C", category: "Electronics", purchasePrice: 80, sellingPrice: 149, gstPercent: 18, stockQuantity: 100, unit: "pcs", hsn: "8544" },
      { name: "Wireless Mouse", category: "Electronics", purchasePrice: 350, sellingPrice: 549, gstPercent: 18, stockQuantity: 40, unit: "pcs", hsn: "8471" },
      { name: "Rice Basmati 5kg", category: "Groceries", purchasePrice: 450, sellingPrice: 520, gstPercent: 5, stockQuantity: 30, unit: "kg", hsn: "1006" },
      { name: "Cooking Oil 1L", category: "Groceries", purchasePrice: 150, sellingPrice: 185, gstPercent: 5, stockQuantity: 60, unit: "L", hsn: "1507" },
      { name: "Cotton T-Shirt", category: "Clothing", purchasePrice: 200, sellingPrice: 399, gstPercent: 5, stockQuantity: 75, unit: "pcs", hsn: "6109" },
      { name: "Denim Jeans", category: "Clothing", purchasePrice: 600, sellingPrice: 999, gstPercent: 5, stockQuantity: 45, unit: "pcs", hsn: "6203" },
      { name: "Office Chair", category: "Furniture", purchasePrice: 3500, sellingPrice: 4999, gstPercent: 18, stockQuantity: 10, unit: "pcs", hsn: "9401" },
      { name: "Notebook Pack (10)", category: "Stationery", purchasePrice: 180, sellingPrice: 250, gstPercent: 12, stockQuantity: 80, unit: "set", hsn: "4820" },
    ];

    sampleProducts.forEach(p => {
      const id = randomUUID();
      this.products.set(id, { id, ...p });
    });

    const sampleCustomers: InsertCustomer[] = [
      { name: "Rahul Sharma", mobile: "9876543210", address: "45 MG Road, Mumbai 400001", gstin: "27AABCS1234L1Z5", email: "rahul@example.com" },
      { name: "Priya Patel", mobile: "9876543211", address: "12 Park Street, Delhi 110001", gstin: null, email: "priya@example.com" },
      { name: "Amit Kumar", mobile: "9876543212", address: "78 Gandhi Nagar, Bangalore 560001", gstin: "29AABCA1234L1Z5", email: null },
      { name: "Sunita Devi", mobile: "9876543213", address: "23 Nehru Place, Chennai 600001", gstin: null, email: "sunita@example.com" },
      { name: "Vikram Singh", mobile: "9876543214", address: "56 Civil Lines, Jaipur 302001", gstin: "08AABCV1234L1Z5", email: null },
    ];

    sampleCustomers.forEach(c => {
      const id = randomUUID();
      this.customers.set(id, { id, ...c });
    });

    const customerIds = Array.from(this.customers.keys());
    const productIds = Array.from(this.products.keys());
    const today = new Date();

    for (let i = 0; i < 15; i++) {
      const daysAgo = Math.floor(Math.random() * 30);
      const invoiceDate = new Date(today);
      invoiceDate.setDate(invoiceDate.getDate() - daysAgo);

      const customer = this.customers.get(customerIds[Math.floor(Math.random() * customerIds.length)])!;
      const numItems = Math.floor(Math.random() * 3) + 1;
      const items: CartItem[] = [];
      let subtotal = 0;
      let totalCgst = 0;
      let totalSgst = 0;

      for (let j = 0; j < numItems; j++) {
        const product = this.products.get(productIds[Math.floor(Math.random() * productIds.length)])!;
        const quantity = Math.floor(Math.random() * 3) + 1;
        const amount = product.sellingPrice * quantity;
        const gstAmount = (amount * product.gstPercent) / 100;
        const cgst = gstAmount / 2;
        const sgst = gstAmount / 2;

        items.push({
          productId: product.id,
          productName: product.name,
          quantity,
          unit: product.unit,
          rate: product.sellingPrice,
          gstPercent: product.gstPercent,
          amount,
          cgst,
          sgst,
        });

        subtotal += amount;
        totalCgst += cgst;
        totalSgst += sgst;
      }

      const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 100) : 0;
      const grandTotal = subtotal + totalCgst + totalSgst - discount;

      const invoiceId = randomUUID();
      const invoiceNumber = `INV-${String(this.settings.nextInvoiceNumber).padStart(4, "0")}`;
      this.settings.nextInvoiceNumber++;

      const invoice: Invoice = {
        id: invoiceId,
        invoiceNumber,
        customerId: customer.id,
        customerName: customer.name,
        customerMobile: customer.mobile,
        customerAddress: customer.address,
        customerGstin: customer.gstin,
        date: invoiceDate.toISOString().split("T")[0],
        subtotal,
        cgst: totalCgst,
        sgst: totalSgst,
        discount,
        grandTotal,
        paymentMode: ["cash", "upi", "card"][Math.floor(Math.random() * 3)],
        status: "paid",
      };

      this.invoices.set(invoiceId, invoice);

      const invoiceItemsList: InvoiceItem[] = items.map(item => ({
        id: randomUUID(),
        invoiceId,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        gstPercent: item.gstPercent,
        amount: item.amount,
        cgst: item.cgst,
        sgst: item.sgst,
      }));

      this.invoiceItems.set(invoiceId, invoiceItemsList);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = { id, ...product };
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...product };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  async updateProductStock(id: string, quantityChange: number): Promise<boolean> {
    const product = this.products.get(id);
    if (!product) return false;
    product.stockQuantity += quantityChange;
    if (product.stockQuantity < 0) product.stockQuantity = 0;
    return true;
  }

  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const newCustomer: Customer = { id, ...customer };
    this.customers.set(id, newCustomer);
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const existing = this.customers.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...customer };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async getInvoiceWithItems(id: string): Promise<(Invoice & { items: InvoiceItem[] }) | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;
    const items = this.invoiceItems.get(id) || [];
    return { ...invoice, items };
  }

  async createInvoice(invoiceData: InsertInvoice, items: CartItem[]): Promise<Invoice & { items: InvoiceItem[] }> {
    const id = randomUUID();
    const invoiceNumber = await this.getNextInvoiceNumber();
    
    const invoice: Invoice = {
      id,
      ...invoiceData,
      invoiceNumber,
    };
    
    this.invoices.set(id, invoice);
    
    const invoiceItemsList: InvoiceItem[] = items.map(item => ({
      id: randomUUID(),
      invoiceId: id,
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unit: item.unit,
      rate: item.rate,
      gstPercent: item.gstPercent,
      amount: item.amount,
      cgst: item.cgst,
      sgst: item.sgst,
    }));
    
    this.invoiceItems.set(id, invoiceItemsList);
    
    for (const item of items) {
      await this.updateProductStock(item.productId, -item.quantity);
    }
    
    this.settings.nextInvoiceNumber++;
    
    return { ...invoice, items: invoiceItemsList };
  }

  async getSettings(): Promise<Settings> {
    return this.settings;
  }

  async updateSettings(settings: Partial<InsertSettings>): Promise<Settings> {
    this.settings = { ...this.settings, ...settings };
    return this.settings;
  }

  async getNextInvoiceNumber(): Promise<string> {
    return `${this.settings.invoicePrefix}-${String(this.settings.nextInvoiceNumber).padStart(4, "0")}`;
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const today = new Date().toISOString().split("T")[0];
    const thisMonth = today.substring(0, 7);
    const thisYear = today.substring(0, 4);
    
    const invoices = Array.from(this.invoices.values());
    const products = Array.from(this.products.values());
    const customers = Array.from(this.customers.values());
    
    let todaySales = 0;
    let monthSales = 0;
    let yearSales = 0;
    let todayProfit = 0;
    let monthProfit = 0;

    for (const invoice of invoices) {
      const invoiceDate = invoice.date;
      const items = this.invoiceItems.get(invoice.id) || [];
      
      let invoiceProfit = 0;
      for (const item of items) {
        const product = this.products.get(item.productId);
        if (product) {
          invoiceProfit += (item.rate - product.purchasePrice) * item.quantity;
        }
      }
      
      if (invoiceDate === today) {
        todaySales += invoice.grandTotal;
        todayProfit += invoiceProfit;
      }
      
      if (invoiceDate.startsWith(thisMonth)) {
        monthSales += invoice.grandTotal;
        monthProfit += invoiceProfit;
      }
      
      if (invoiceDate.startsWith(thisYear)) {
        yearSales += invoice.grandTotal;
      }
    }
    
    const lowStockProducts = products.filter(p => p.stockQuantity <= 5).length;
    
    return {
      todaySales,
      monthSales,
      yearSales,
      totalCustomers: customers.length,
      totalProducts: products.length,
      lowStockProducts,
      todayProfit,
      monthProfit,
    };
  }

  async getSalesChartData(): Promise<SalesChartData[]> {
    const invoices = Array.from(this.invoices.values());
    const data: Map<string, { sales: number; profit: number }> = new Map();
    
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      data.set(dateStr, { sales: 0, profit: 0 });
    }
    
    for (const invoice of invoices) {
      if (data.has(invoice.date)) {
        const current = data.get(invoice.date)!;
        current.sales += invoice.grandTotal;
        
        const items = this.invoiceItems.get(invoice.id) || [];
        for (const item of items) {
          const product = this.products.get(item.productId);
          if (product) {
            current.profit += (item.rate - product.purchasePrice) * item.quantity;
          }
        }
      }
    }
    
    return Array.from(data.entries()).map(([date, values]) => ({
      date: new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      sales: values.sales,
      profit: values.profit,
    }));
  }

  async getReportData(startDate: string, endDate: string): Promise<{
    invoices: Invoice[];
    totalSales: number;
    totalCgst: number;
    totalSgst: number;
    totalProfit: number;
    productSales: { productName: string; quantity: number; revenue: number }[];
    customerSales: { customerName: string; invoiceCount: number; totalAmount: number }[];
  }> {
    const allInvoices = Array.from(this.invoices.values());
    const filteredInvoices = allInvoices.filter(inv => 
      inv.date >= startDate && inv.date <= endDate
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let totalSales = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalProfit = 0;
    
    const productSalesMap: Map<string, { quantity: number; revenue: number }> = new Map();
    const customerSalesMap: Map<string, { invoiceCount: number; totalAmount: number }> = new Map();
    
    for (const invoice of filteredInvoices) {
      totalSales += invoice.grandTotal;
      totalCgst += invoice.cgst;
      totalSgst += invoice.sgst;
      
      const items = this.invoiceItems.get(invoice.id) || [];
      for (const item of items) {
        const product = this.products.get(item.productId);
        if (product) {
          totalProfit += (item.rate - product.purchasePrice) * item.quantity;
        }
        
        const existing = productSalesMap.get(item.productName) || { quantity: 0, revenue: 0 };
        existing.quantity += item.quantity;
        existing.revenue += item.amount;
        productSalesMap.set(item.productName, existing);
      }
      
      const customerData = customerSalesMap.get(invoice.customerName) || { invoiceCount: 0, totalAmount: 0 };
      customerData.invoiceCount++;
      customerData.totalAmount += invoice.grandTotal;
      customerSalesMap.set(invoice.customerName, customerData);
    }
    
    const productSales = Array.from(productSalesMap.entries())
      .map(([productName, data]) => ({ productName, ...data }))
      .sort((a, b) => b.revenue - a.revenue);
    
    const customerSales = Array.from(customerSalesMap.entries())
      .map(([customerName, data]) => ({ customerName, ...data }))
      .sort((a, b) => b.totalAmount - a.totalAmount);
    
    return {
      invoices: filteredInvoices,
      totalSales,
      totalCgst,
      totalSgst,
      totalProfit,
      productSales,
      customerSales,
    };
  }
}

export const storage = new MemStorage();
