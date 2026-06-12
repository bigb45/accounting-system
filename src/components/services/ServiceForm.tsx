"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createService, updateService } from "@/lib/actions/services";
import { t } from "@/lib/i18n";

interface ServiceFormProps {
  service?: {
    id: string;
    name: string;
    currentPrice: any; // Decimal from Prisma
    active: boolean;
  };
  onSuccess: () => void;
}

export function ServiceForm({ service, onSuccess }: ServiceFormProps) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      if (service) {
        await updateService(service.id, formData);
      } else {
        await createService(formData);
      }
      onSuccess();
    } catch (error) {
      console.error(error);
      alert(t("errors.failedSaveService"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4" data-testid="service-form">
      <div>
        <label className="block text-sm font-medium mb-1">{t("forms.serviceName")}</label>
        <Input 
          name="name" 
          data-testid="service-name"
          defaultValue={service?.name} 
          placeholder={t("placeholders.serviceName")}
          required 
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t("common.price")}</label>
        <Input 
          name="price" 
          type="number" 
          data-testid="service-price"
          step="0.01" 
          defaultValue={service?.currentPrice?.toString()} 
          placeholder={t("placeholders.price")}
          required 
        />
      </div>
      {service && (
        <input type="hidden" name="active" value={service.active.toString()} />
      )}
      <Button type="submit" disabled={loading} className="w-full" data-testid="service-submit">
        {loading ? t("forms.saving") : service ? t("forms.updateService") : t("forms.createService")}
      </Button>
    </form>
  );
}
