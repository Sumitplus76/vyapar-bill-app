import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { 
  ArrowLeft,
  Printer,
  Download,
  Loader2,
  FileText
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { Invoice, InvoiceItem, Settings } from "@shared/schema";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function numberToWords(num: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  if (num === 0) return 'Zero';
  
  function convertLessThanThousand(n: number): string {
    if (n === 0) return '';
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
    return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convertLessThanThousand(n % 100) : '');
  }
  
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;
  
  let result = '';
  if (crore > 0) result += convertLessThanThousand(crore) + ' Crore ';
  if (lakh > 0) result += convertLessThanThousand(lakh) + ' Lakh ';
  if (thousand > 0) result += convertLessThanThousand(thousand) + ' Thousand ';
  if (remainder > 0) result += convertLessThanThousand(remainder);
  
  return result.trim() + ' Rupees Only';
}

export default function InvoiceViewPage() {
  const [, params] = useRoute("/invoice/:id");
  const invoiceRef = useRef<HTMLDivElement>(null);

  const { data: invoice, isLoading: invoiceLoading } = useQuery<Invoice & { items: InvoiceItem[] }>({
    queryKey: ["/api/invoices", params?.id],
    enabled: !!params?.id,
  });

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  function handlePrint() {
    window.print();
  }

  function handleDownload() {
    if (params?.id) {
      window.open(`/api/invoices/${params.id}/pdf`, '_blank');
    }
  }

  if (invoiceLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Invoice not found</h3>
          <Button asChild>
            <Link href="/invoices">Back to Invoices</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/invoices">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Invoice {invoice.invoiceNumber}</h1>
            <p className="text-muted-foreground">View and print invoice details</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint} data-testid="button-print">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button onClick={handleDownload} data-testid="button-download">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      <Card className="max-w-4xl mx-auto print:shadow-none print:border-none">
        <CardContent className="p-8" ref={invoiceRef}>
          <div className="space-y-6">
            <div className="flex justify-between items-start gap-4 flex-wrap">
              <div>
                <h2 className="text-2xl font-bold">{settings?.shopName || "VyaparBill"}</h2>
                {settings?.address && <p className="text-muted-foreground">{settings.address}</p>}
                {settings?.phone && <p className="text-muted-foreground">Phone: {settings.phone}</p>}
                {settings?.email && <p className="text-muted-foreground">Email: {settings.email}</p>}
                {settings?.gstin && <p className="text-muted-foreground font-mono">GSTIN: {settings.gstin}</p>}
              </div>
              <div className="text-right">
                <h3 className="text-xl font-bold">TAX INVOICE</h3>
                <p className="text-lg font-mono">{invoice.invoiceNumber}</p>
                <p className="text-muted-foreground">Date: {formatDate(invoice.date)}</p>
                <Badge 
                  variant={invoice.status === "paid" ? "default" : "secondary"}
                  className={invoice.status === "paid" ? "bg-green-100 text-green-800 mt-2" : "mt-2"}
                >
                  {invoice.status === "paid" ? "PAID" : "PENDING"}
                </Badge>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Bill To (ग्राहक विवरण)</h4>
                <p className="font-medium">{invoice.customerName}</p>
                {invoice.customerMobile && <p className="text-muted-foreground">Mobile: {invoice.customerMobile}</p>}
                {invoice.customerAddress && <p className="text-muted-foreground">{invoice.customerAddress}</p>}
                {invoice.customerGstin && <p className="text-muted-foreground font-mono">GSTIN: {invoice.customerGstin}</p>}
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Invoice Details</h4>
                <p><span className="text-muted-foreground">Invoice No:</span> {invoice.invoiceNumber}</p>
                <p><span className="text-muted-foreground">Date:</span> {formatDate(invoice.date)}</p>
                <p><span className="text-muted-foreground">Payment Mode:</span> {invoice.paymentMode.toUpperCase()}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-muted">
                    <th className="border p-3 text-left">#</th>
                    <th className="border p-3 text-left">Item Description</th>
                    <th className="border p-3 text-right">Qty</th>
                    <th className="border p-3 text-right">Rate (₹)</th>
                    <th className="border p-3 text-right">GST %</th>
                    <th className="border p-3 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items?.map((item, index) => (
                    <tr key={item.id}>
                      <td className="border p-3">{index + 1}</td>
                      <td className="border p-3 font-medium">{item.productName}</td>
                      <td className="border p-3 text-right">{item.quantity} {item.unit}</td>
                      <td className="border p-3 text-right">{formatCurrency(item.rate)}</td>
                      <td className="border p-3 text-right">{item.gstPercent}%</td>
                      <td className="border p-3 text-right font-medium">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">CGST</span>
                  <span>{formatCurrency(invoice.cgst)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SGST</span>
                  <span>{formatCurrency(invoice.sgst)}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(invoice.discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Grand Total</span>
                  <span>{formatCurrency(invoice.grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium">Amount in Words:</p>
              <p className="text-muted-foreground">{numberToWords(Math.round(invoice.grandTotal))}</p>
            </div>

            {settings?.termsAndConditions && (
              <div className="text-sm">
                <h4 className="font-semibold mb-2">Terms & Conditions</h4>
                <p className="text-muted-foreground whitespace-pre-line">{settings.termsAndConditions}</p>
              </div>
            )}

            {settings?.bankDetails && (
              <div className="text-sm">
                <h4 className="font-semibold mb-2">Bank Details</h4>
                <p className="text-muted-foreground whitespace-pre-line">{settings.bankDetails}</p>
              </div>
            )}

            <div className="flex justify-between items-end pt-8">
              <div className="text-sm text-muted-foreground">
                <p>Thank you for your business!</p>
                <p>Generated by VyaparBill</p>
              </div>
              <div className="text-center">
                <div className="border-t border-dashed w-48 mb-2"></div>
                <p className="text-sm text-muted-foreground">Authorized Signature</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
