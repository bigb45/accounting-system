"use client";

import { useRouter } from "next/navigation";
import { ServiceForm } from "@/components/services/ServiceForm";

export function ClientEditWrapper({ service }: { service: any }) {
  const router = useRouter();
  
  return (
    <ServiceForm 
      service={service} 
      onSuccess={() => router.push("/services")} 
    />
  );
}
