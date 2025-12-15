import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2,
  Loader2,
  ShoppingCart,
  User,
  Package,
  Receipt,
  Check
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Product, Customer, CartItem } from "@shared/schema";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export default function InvoiceCreatePage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMode, setPaymentMode] = useState("cash");
  const { toast } = useToast();

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: customers, isLoading: customersLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const selectedCustomer = customers?.find(c => c.id === selectedCustomerId);

  const filteredProducts = products?.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const calculations = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.amount, 0);
    const totalCgst = cartItems.reduce((sum, item) => sum + item.cgst, 0);
    const totalSgst = cartItems.reduce((sum, item) => sum + item.sgst, 0);
    const totalGst = totalCgst + totalSgst;
    const grandTotal = subtotal + totalGst - discount;
    return { subtotal, totalCgst, totalSgst, totalGst, grandTotal };
  }, [cartItems, discount]);

  function addToCart(product: Product) {
    if (product.stockQuantity <= 0) {
      toast({
        title: "Out of stock",
        description: `${product.name} is out of stock`,
        variant: "destructive",
      });
      return;
    }

    const existingIndex = cartItems.findIndex(item => item.productId === product.id);
    
    if (existingIndex >= 0) {
      const existing = cartItems[existingIndex];
      if (existing.quantity >= product.stockQuantity) {
        toast({
          title: "Insufficient stock",
          description: `Only ${product.stockQuantity} units available`,
          variant: "destructive",
        });
        return;
      }
      updateQuantity(existingIndex, existing.quantity + 1);
    } else {
      const amount = product.sellingPrice;
      const gstAmount = (amount * product.gstPercent) / 100;
      const cgst = gstAmount / 2;
      const sgst = gstAmount / 2;

      setCartItems([...cartItems, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unit: product.unit,
        rate: product.sellingPrice,
        gstPercent: product.gstPercent,
        amount,
        cgst,
        sgst,
      }]);
    }
  }

  function updateQuantity(index: number, newQuantity: number) {
    if (newQuantity <= 0) {
      removeFromCart(index);
      return;
    }

    const product = products?.find(p => p.id === cartItems[index].productId);
    if (product && newQuantity > product.stockQuantity) {
      toast({
        title: "Insufficient stock",
        description: `Only ${product.stockQuantity} units available`,
        variant: "destructive",
      });
      return;
    }

    const updated = [...cartItems];
    const item = updated[index];
    const amount = item.rate * newQuantity;
    const gstAmount = (amount * item.gstPercent) / 100;
    
    updated[index] = {
      ...item,
      quantity: newQuantity,
      amount,
      cgst: gstAmount / 2,
      sgst: gstAmount / 2,
    };
    setCartItems(updated);
  }

  function removeFromCart(index: number) {
    setCartItems(cartItems.filter((_, i) => i !== index));
  }

  const createInvoiceMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCustomer) throw new Error("Please select a customer");
      if (cartItems.length === 0) throw new Error("Please add items to cart");

      const invoiceData = {
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        customerMobile: selectedCustomer.mobile,
        customerAddress: selectedCustomer.address,
        customerGstin: selectedCustomer.gstin,
        date: new Date().toISOString().split('T')[0],
        subtotal: calculations.subtotal,
        cgst: calculations.totalCgst,
        sgst: calculations.totalSgst,
        discount,
        grandTotal: calculations.grandTotal,
        paymentMode,
        status: "paid",
        items: cartItems,
      };

      const res = await apiRequest("POST", "/api/invoices", invoiceData);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: "Invoice created successfully!" });
      setLocation(`/invoice/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to create invoice",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="p-6 h-full">
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Create Invoice (नया बिल)</h1>
          <p className="text-muted-foreground">Create a new GST invoice</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-180px)]">
        <div className="lg:col-span-3 space-y-4 overflow-hidden flex flex-col">
          <Card className="flex-shrink-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="w-5 h-5" />
                Select Customer (ग्राहक चुनें)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                <SelectTrigger data-testid="select-customer">
                  <SelectValue placeholder="Choose a customer..." />
                </SelectTrigger>
                <SelectContent>
                  {customersLoading ? (
                    <div className="p-2 text-center text-muted-foreground">Loading...</div>
                  ) : customers?.length === 0 ? (
                    <div className="p-2 text-center text-muted-foreground">No customers found</div>
                  ) : (
                    customers?.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        <div className="flex items-center gap-2">
                          <span>{customer.name}</span>
                          <span className="text-muted-foreground">({customer.mobile})</span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {selectedCustomer && (
                <div className="mt-3 p-3 bg-muted rounded-lg text-sm">
                  <p><strong>{selectedCustomer.name}</strong></p>
                  <p className="text-muted-foreground">{selectedCustomer.mobile}</p>
                  {selectedCustomer.address && (
                    <p className="text-muted-foreground">{selectedCustomer.address}</p>
                  )}
                  {selectedCustomer.gstin && (
                    <p className="text-muted-foreground">GSTIN: {selectedCustomer.gstin}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="flex-1 overflow-hidden flex flex-col">
            <CardHeader className="pb-3 flex-shrink-0">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Products (उत्पाद)
                </CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-products"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden p-0">
              <ScrollArea className="h-full px-6 pb-6">
                {productsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading products...</div>
                ) : filteredProducts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchQuery ? "No products found" : "No products available"}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredProducts.map((product) => {
                      const inCart = cartItems.find(item => item.productId === product.id);
                      return (
                        <div
                          key={product.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors hover-elevate ${
                            inCart ? "border-primary bg-primary/5" : ""
                          } ${product.stockQuantity <= 0 ? "opacity-50" : ""}`}
                          onClick={() => addToCart(product)}
                          data-testid={`product-card-${product.id}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{product.name}</p>
                              <p className="text-sm text-muted-foreground">{product.category}</p>
                            </div>
                            {inCart && (
                              <Badge className="flex-shrink-0">
                                <Check className="w-3 h-3 mr-1" />
                                {inCart.quantity}
                              </Badge>
                            )}
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="font-semibold">{formatCurrency(product.sellingPrice)}</span>
                            <div className="text-right text-sm">
                              <Badge variant="secondary" className="text-xs">
                                {product.gstPercent}% GST
                              </Badge>
                              <p className={`text-xs mt-1 ${product.stockQuantity <= 5 ? "text-destructive" : "text-muted-foreground"}`}>
                                Stock: {product.stockQuantity} {product.unit}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 flex flex-col overflow-hidden">
          <Card className="flex-1 overflow-hidden flex flex-col">
            <CardHeader className="pb-3 flex-shrink-0">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Cart ({cartItems.length} items)
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden flex flex-col p-0">
              {cartItems.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-muted-foreground px-6">
                  <div className="text-center">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Cart is empty</p>
                    <p className="text-sm">Click on products to add them</p>
                  </div>
                </div>
              ) : (
                <ScrollArea className="flex-1 px-6">
                  <div className="space-y-3 pb-4">
                    {cartItems.map((item, index) => (
                      <div key={item.productId} className="p-3 bg-muted rounded-lg">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{item.productName}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatCurrency(item.rate)} x {item.quantity} {item.unit}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(index)}
                            className="flex-shrink-0 text-destructive"
                            data-testid={`button-remove-item-${index}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => updateQuantity(index, item.quantity - 1)}
                              data-testid={`button-decrease-${index}`}
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="w-12 text-center font-medium">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => updateQuantity(index, item.quantity + 1)}
                              data-testid={`button-increase-${index}`}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          <span className="font-semibold">{formatCurrency(item.amount)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              <div className="flex-shrink-0 border-t p-6 space-y-4 bg-card">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(calculations.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">CGST</span>
                    <span>{formatCurrency(calculations.totalCgst)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">SGST</span>
                    <span>{formatCurrency(calculations.totalSgst)}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="discount" className="text-muted-foreground">Discount (₹)</Label>
                    <Input
                      id="discount"
                      type="number"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                      className="w-24 text-right"
                      data-testid="input-discount"
                    />
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Grand Total</span>
                    <span>{formatCurrency(calculations.grandTotal)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label className="text-sm">Payment Mode</Label>
                    <Select value={paymentMode} onValueChange={setPaymentMode}>
                      <SelectTrigger data-testid="select-payment-mode">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="upi">UPI</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="bank">Bank Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => createInvoiceMutation.mutate()}
                    disabled={!selectedCustomer || cartItems.length === 0 || createInvoiceMutation.isPending}
                    data-testid="button-create-invoice"
                  >
                    {createInvoiceMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Receipt className="w-4 h-4 mr-2" />
                        Create Invoice
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
