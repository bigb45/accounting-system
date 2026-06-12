"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { Trash2, Plus } from "lucide-react";
import { createInvoice } from "@/lib/actions/invoices";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/format";
import { t } from "@/lib/i18n";

interface InvoiceFormProps {
  customers: { id: string; firstName: string; lastName: string }[];
  services: { id: string; name: string; currentPrice: any }[];
  initialCustomerId?: string;
}

export function InvoiceForm({ customers, services, initialCustomerId }: InvoiceFormProps) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(initialCustomerId || "");
  const initialCustomer = customers.find((customer) => customer.id === initialCustomerId);
  const [customerSearch, setCustomerSearch] = useState(
    initialCustomer ? `${initialCustomer.firstName} ${initialCustomer.lastName}` : "",
  );
  const [customerSearchOpen, setCustomerSearchOpen] = useState(false);
  const [items, setItems] = useState<{ serviceId: string; quantity: number }[]>([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [amountPaid, setAmountPaid] = useState(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();

    if (!query) {
      return customers;
    }

    return customers.filter((customer) => {
      const fullName = `${customer.firstName} ${customer.lastName}`.toLowerCase();
      return fullName.includes(query);
    });
  }, [customerSearch, customers]);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const service = services.find(s => s.id === item.serviceId);
      return acc + (service ? Number(service.currentPrice) * item.quantity : 0);
    }, 0);
  }, [items, services]);

  const total = Math.max(0, subtotal - discountAmount);
  const remainingBalance = Math.max(0, total - amountPaid);

  const addItem = () => {
    setItems([...items, { serviceId: services[0]?.id || "", quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return alert(t("errors.selectCustomer"));
    if (items.length === 0) return alert(t("errors.addItem"));

    setLoading(true);
    try {
      const payload = {
        customerId,
        items: items.map(item => {
          const service = services.find(s => s.id === item.serviceId)!;
          return {
            serviceId: item.serviceId,
            quantity: item.quantity,
            unitPrice: Number(service.currentPrice),
            serviceName: service.name,
          };
        }),
        discountAmount,
        discountReason,
        amountPaid,
        notes,
      };
      
      const inv = await createInvoice(payload);
      router.push(`/invoices/${inv.id}`);
    } catch (err) {
      console.error(err);
      alert(t("errors.failedCreateInvoice"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="invoice-form">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="relative">
            <label className="block text-sm font-medium mb-1">{t("forms.customer")}</label>
            <Input
              data-testid="invoice-customer"
              value={customerSearch}
              onChange={(e) => {
                setCustomerSearch(e.target.value);
                setCustomerId("");
                setCustomerSearchOpen(true);
              }}
              onFocus={() => setCustomerSearchOpen(true)}
              onBlur={() => window.setTimeout(() => setCustomerSearchOpen(false), 100)}
              placeholder={t("forms.selectCustomer")}
              autoComplete="off"
              required
            />
            {customerSearchOpen && (
              <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white py-1 text-sm shadow-lg">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => {
                    const label = `${customer.firstName} ${customer.lastName}`;

                    return (
                      <button
                        key={customer.id}
                        type="button"
                        className="block w-full px-3 py-2 text-start hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                        data-testid={`invoice-customer-option-${customer.id}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setCustomerId(customer.id);
                          setCustomerSearch(label);
                          setCustomerSearchOpen(false);
                        }}
                      >
                        {label}
                      </button>
                    );
                  })
                ) : (
                  <p className="px-3 py-2 text-gray-500">{t("customers.noMatches")}</p>
                )}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t("forms.internalNotes")}</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder={t("forms.privateNotesPlaceholder")}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
            <h3 className="font-bold border-b pb-2">{t("forms.invoiceSummary")}</h3>
            <div className="flex justify-between text-sm">
              <span>{t("invoices.subtotal")}</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm items-center">
              <span>{t("invoices.discount")}:</span>
              <div className="flex items-center gap-2">
                 <Input 
                   type="number" 
                   value={discountAmount} 
                   onChange={(e) => setDiscountAmount(Number(e.target.value))}
                   className="h-8 w-24 text-end"
                   step="0.01"
                   min="0"
                   data-testid="invoice-discount"
                 />
              </div>
            </div>
            {discountAmount > 0 && (
              <Input 
                placeholder={t("forms.discountReason")}
                value={discountReason}
                onChange={(e) => setDiscountReason(e.target.value)}
                className="h-8 text-xs"
                data-testid="invoice-discount-reason"
              />
            )}
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>{t("invoices.total")}</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between text-sm items-center pt-2">
              <span>{t("forms.amountPaidNow")}</span>
              <Input 
                type="number" 
                value={amountPaid} 
                onChange={(e) => setAmountPaid(Number(e.target.value))}
                className="h-8 w-24 text-end"
                step="0.01"
                min="0"
                max={total}
                data-testid="invoice-amount-paid"
              />
            </div>
            <div className="flex justify-between text-sm font-semibold border-t pt-2">
              <span>{t("invoices.remainingBalance")}</span>
              <span className={remainingBalance > 0 ? "text-danger-text" : "text-success-text"}>
                {formatCurrency(remainingBalance)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-bold">{t("forms.servicesAndItems")}</h3>
          <Button type="button" onClick={addItem} variant="outline" size="sm" className="flex items-center gap-1" data-testid="invoice-add-item">
            <Plus size={14} /> {t("forms.addItem")}
          </Button>
        </div>
        
        {items.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg text-gray-400 text-sm">
            {t("forms.noItems")}
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item, index) => {
              const selectedService = services.find(s => s.id === item.serviceId);
              return (
                <div key={index} className="flex flex-col gap-2 md:flex-row md:items-start">
                  <div className="flex-1">
                    <select 
                      data-testid={`invoice-item-service-${index}`}
                      value={item.serviceId}
                      onChange={(e) => updateItem(index, 'serviceId', e.target.value)}
                      className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                    >
                      {services.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({formatCurrency(s.currentPrice)})</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-full md:w-24">
                    <Input 
                      type="number" 
                      min="1" 
                      value={item.quantity} 
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                      data-testid={`invoice-item-quantity-${index}`}
                    />
                  </div>
                  <div className="w-full py-2 text-end font-medium md:w-32">
                    {formatCurrency(selectedService ? Number(selectedService.currentPrice) * item.quantity : 0)}
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => removeItem(index)}
                    className="text-gray-400 hover:text-danger-text"
                  >
                    <Trash2 size={18} />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-6 border-t">
        <Button type="submit" disabled={loading} className="w-full md:w-auto px-12" data-testid="invoice-submit">
          {loading ? t("forms.creatingInvoice") : t("forms.finalizeInvoice")}
        </Button>
      </div>
    </form>
  );
}
