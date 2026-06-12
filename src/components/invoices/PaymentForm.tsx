"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { recordPayment } from "@/lib/actions/invoices";
import { t } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";

export function PaymentForm({ 
  invoiceId, 
  remainingBalance 
}: { 
  invoiceId: string; 
  remainingBalance: number 
}) {
  const router = useRouter();
  const toast = useToast();
  const [amountInput, setAmountInput] = useState(
    remainingBalance > 0 ? String(remainingBalance) : "",
  );
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    
    const amount = Number(amountInput);

    if (!Number.isFinite(amount) || amount <= 0) return alert(t("errors.amountGreaterThanZero"));
    if (amount > remainingBalance) return alert(t("errors.failedRecordPayment"));
    
    setLoading(true);
    try {
      await recordPayment(invoiceId, amount, notes);
      setAmountInput("");
      setNotes("");
      toast.success(t("payments.recordedSuccess"));
      router.refresh();
    } catch (err) {
      console.error(err);
      alert(t("errors.failedRecordPayment"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="payment-form">
      <div>
        <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">{t("forms.amount")}</label>
        <Input 
          type="number" 
          step="0.01" 
          max={remainingBalance}
          value={amountInput}
          onChange={(e) => setAmountInput(e.target.value)}
          onFocus={(e) => e.currentTarget.select()}
          required 
          data-testid="payment-amount"
        />
      </div>
      <div>
        <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">{t("forms.optionalNotes")}</label>
        <Input 
          placeholder={t("forms.paymentNotesPlaceholder")}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          data-testid="payment-notes"
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full" data-testid="payment-submit">
        {loading ? t("forms.recording") : t("forms.recordPayment")}
      </Button>
    </form>
  );
}
