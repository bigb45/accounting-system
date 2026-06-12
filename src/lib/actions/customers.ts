"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function requireText(value: FormDataEntryValue | null, fieldName: string) {
  const text = value?.toString().trim();

  if (!text) {
    throw new Error(`${fieldName} is required`);
  }

  return text;
}

export async function createCustomer(formData: FormData) {
  const firstName = requireText(formData.get("firstName"), "First name");
  const lastName = requireText(formData.get("lastName"), "Last name");
  const phoneNumber = requireText(formData.get("phoneNumber"), "Phone number");

  const customer = await prisma.customer.create({
    data: {
      firstName,
      lastName,
      phoneNumber,
    },
  });

  revalidatePath("/customers");
  return customer;
}

export async function updateCustomer(id: string, formData: FormData) {
  const firstName = requireText(formData.get("firstName"), "First name");
  const lastName = requireText(formData.get("lastName"), "Last name");
  const phoneNumber = requireText(formData.get("phoneNumber"), "Phone number");

  await prisma.customer.update({
    where: { id },
    data: {
      firstName,
      lastName,
      phoneNumber,
    },
  });

  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
}

export async function getCustomers(search?: string) {
  if (!search) {
    return await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  return await prisma.customer.findMany({
    where: {
      OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { phoneNumber: { contains: search } },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
}
