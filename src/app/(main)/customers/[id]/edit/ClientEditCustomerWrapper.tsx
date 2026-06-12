"use client";

import { useRouter } from "next/navigation";
import { CustomerForm } from "@/components/customers/CustomerForm";

export function ClientEditCustomerWrapper({ customer }: { customer: any }) {
  const router = useRouter();
  
  return (
    <CustomerForm 
      customer={customer} 
      onSuccess={() => router.push(`/customers/${customer.id}`)} 
    />
  );
}
