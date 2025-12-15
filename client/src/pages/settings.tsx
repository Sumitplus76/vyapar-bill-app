import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Store,
  Phone,
  Mail,
  MapPin,
  FileText,
  Loader2,
  Save,
  Building2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Settings } from "@shared/schema";

const settingsSchema = z.object({
  shopName: z.string().min(1, "Shop name is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  gstin: z.string().optional(),
  invoicePrefix: z.string().min(1, "Invoice prefix is required"),
  termsAndConditions: z.string().optional(),
  bankDetails: z.string().optional(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      shopName: "",
      address: "",
      phone: "",
      email: "",
      gstin: "",
      invoicePrefix: "INV",
      termsAndConditions: "",
      bankDetails: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        shopName: settings.shopName || "",
        address: settings.address || "",
        phone: settings.phone || "",
        email: settings.email || "",
        gstin: settings.gstin || "",
        invoicePrefix: settings.invoicePrefix || "INV",
        termsAndConditions: settings.termsAndConditions || "",
        bankDetails: settings.bankDetails || "",
      });
    }
  }, [settings, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: SettingsFormData) => {
      const res = await apiRequest("PATCH", "/api/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Settings saved successfully" });
    },
    onError: (error) => {
      toast({
        title: "Failed to save settings",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  function onSubmit(data: SettingsFormData) {
    updateMutation.mutate(data);
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings (सेटिंग्स)</h1>
        <p className="text-muted-foreground">Configure your business details and preferences</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="business" className="space-y-4">
            <TabsList>
              <TabsTrigger value="business" data-testid="tab-business">
                <Store className="w-4 h-4 mr-2" />
                Business Details
              </TabsTrigger>
              <TabsTrigger value="invoice" data-testid="tab-invoice">
                <FileText className="w-4 h-4 mr-2" />
                Invoice Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="business">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="w-5 h-5" />
                      Shop Information
                    </CardTitle>
                    <CardDescription>
                      Basic details about your business
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="shopName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Shop Name (दुकान का नाम) *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter shop name" {...field} data-testid="input-shop-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address (पता)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Enter complete address" 
                              className="resize-none"
                              {...field} 
                              data-testid="input-address"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="gstin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GSTIN (जीएसटी नंबर)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 22AAAAA0000A1Z5" {...field} data-testid="input-gstin" />
                          </FormControl>
                          <FormDescription>
                            15-digit GST Identification Number
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Phone className="w-5 h-5" />
                      Contact Details
                    </CardTitle>
                    <CardDescription>
                      How customers can reach you
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number (फोन नंबर)</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter phone number" {...field} data-testid="input-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email (ईमेल)</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="Enter email address" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="invoice">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Invoice Configuration
                    </CardTitle>
                    <CardDescription>
                      Customize your invoice format
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="invoicePrefix"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Prefix *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., INV" {...field} data-testid="input-invoice-prefix" />
                          </FormControl>
                          <FormDescription>
                            Prefix for invoice numbers (e.g., INV-001)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm font-medium mb-1">Next Invoice Number</p>
                      <p className="text-2xl font-mono font-bold">
                        {form.watch("invoicePrefix")}-{String(settings?.nextInvoiceNumber || 1).padStart(4, "0")}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Additional Details</CardTitle>
                    <CardDescription>
                      Information that appears on invoices
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="bankDetails"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bank Details</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Bank Name, Account Number, IFSC Code..."
                              className="resize-none min-h-[100px]"
                              {...field}
                              data-testid="input-bank-details"
                            />
                          </FormControl>
                          <FormDescription>
                            Appears at the bottom of invoices
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="termsAndConditions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Terms & Conditions</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Goods once sold cannot be returned..."
                              className="resize-none min-h-[100px]"
                              {...field}
                              data-testid="input-terms"
                            />
                          </FormControl>
                          <FormDescription>
                            Standard terms printed on invoices
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end">
            <Button type="submit" disabled={updateMutation.isPending} data-testid="button-save-settings">
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>

      <Card>
        <CardHeader>
          <CardTitle>Invoice Preview</CardTitle>
          <CardDescription>
            This is how your business details will appear on invoices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 border rounded-lg bg-white dark:bg-card">
            <div className="flex justify-between items-start gap-4 flex-wrap">
              <div>
                <h3 className="text-xl font-bold">{form.watch("shopName") || "Your Shop Name"}</h3>
                {form.watch("address") && (
                  <p className="text-muted-foreground text-sm mt-1">{form.watch("address")}</p>
                )}
                {form.watch("phone") && (
                  <p className="text-muted-foreground text-sm">Phone: {form.watch("phone")}</p>
                )}
                {form.watch("email") && (
                  <p className="text-muted-foreground text-sm">Email: {form.watch("email")}</p>
                )}
                {form.watch("gstin") && (
                  <p className="text-muted-foreground text-sm font-mono">GSTIN: {form.watch("gstin")}</p>
                )}
              </div>
              <div className="text-right">
                <h4 className="text-lg font-bold">TAX INVOICE</h4>
                <p className="font-mono">{form.watch("invoicePrefix")}-0001</p>
                <p className="text-muted-foreground text-sm">Date: {new Date().toLocaleDateString("en-IN")}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
