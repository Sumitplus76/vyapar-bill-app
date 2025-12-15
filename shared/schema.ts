import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  purchasePrice: real("purchase_price").notNull(),
  sellingPrice: real("selling_price").notNull(),
  gstPercent: real("gst_percent").notNull(),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  unit: text("unit").notNull().default("pcs"),
  hsn: text("hsn"),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  address: text("address"),
  gstin: text("gstin"),
  email: text("email"),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  customerId: varchar("customer_id").notNull(),
  customerName: text("customer_name").notNull(),
  customerMobile: text("customer_mobile"),
  customerAddress: text("customer_address"),
  customerGstin: text("customer_gstin"),
  date: text("date").notNull(),
  subtotal: real("subtotal").notNull(),
  cgst: real("cgst").notNull(),
  sgst: real("sgst").notNull(),
  discount: real("discount").notNull().default(0),
  grandTotal: real("grand_total").notNull(),
  paymentMode: text("payment_mode").notNull().default("cash"),
  status: text("status").notNull().default("paid"),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

export const invoiceItems = pgTable("invoice_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull(),
  productId: varchar("product_id").notNull(),
  productName: text("product_name").notNull(),
  quantity: integer("quantity").notNull(),
  unit: text("unit").notNull(),
  rate: real("rate").notNull(),
  gstPercent: real("gst_percent").notNull(),
  amount: real("amount").notNull(),
  cgst: real("cgst").notNull(),
  sgst: real("sgst").notNull(),
});

export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({
  id: true,
});

export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;
export type InvoiceItem = typeof invoiceItems.$inferSelect;

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shopName: text("shop_name").notNull().default("My Shop"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  gstin: text("gstin"),
  logoUrl: text("logo_url"),
  invoicePrefix: text("invoice_prefix").notNull().default("INV"),
  nextInvoiceNumber: integer("next_invoice_number").notNull().default(1),
  termsAndConditions: text("terms_and_conditions"),
  bankDetails: text("bank_details"),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

export interface DashboardStats {
  todaySales: number;
  monthSales: number;
  yearSales: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockProducts: number;
  todayProfit: number;
  monthProfit: number;
}

export interface SalesChartData {
  date: string;
  sales: number;
  profit: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  rate: number;
  gstPercent: number;
  amount: number;
  cgst: number;
  sgst: number;
}
