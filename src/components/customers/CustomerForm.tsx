"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createCustomer, updateCustomer } from "@/lib/actions/customers";
import { t } from "@/lib/i18n";

interface CustomerFormProps {
  customer?: {
    id: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
  };
  onSuccess: (customer: any) => void;
}

export function CustomerForm({ customer, onSuccess }: CustomerFormProps) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      let result;
      if (customer) {
        await updateCustomer(customer.id, formData);
        result = { ...customer, ...Object.fromEntries(formData) };
      } else {
        result = await createCustomer(formData);
      }
      onSuccess(result);
    } catch (error) {
      console.error(error);
      alert(t("errors.failedSaveCustomer"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4" data-testid="customer-form">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-1">{t("forms.firstName")}</label>
          <Input 
            name="firstName" 
            data-testid="customer-first-name"
            defaultValue={customer?.firstName} 
            placeholder={t("placeholders.firstName")}
            required 
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t("forms.lastName")}</label>
          <Input 
            name="lastName" 
            data-testid="customer-last-name"
            defaultValue={customer?.lastName} 
            placeholder={t("placeholders.lastName")}
            required 
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t("forms.phoneNumber")}</label>
        <Input 
          name="phoneNumber" 
          data-testid="customer-phone-number"
          defaultValue={customer?.phoneNumber} 
          placeholder={t("placeholders.phone")}
          required 
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full" data-testid="customer-submit">
        {loading ? t("forms.saving") : customer ? t("forms.updateCustomer") : t("forms.createCustomer")}
      </Button>
    </form>
  );
}
