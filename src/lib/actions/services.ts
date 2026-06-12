"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function requireServiceName(formData: FormData) {
  const name = formData.get("name")?.toString().trim();

  if (!name) {
    throw new Error("Service name is required");
  }

  return name;
}

function requirePrice(formData: FormData) {
  const price = Number(formData.get("price"));

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Service price must be zero or greater");
  }

  return price;
}

export async function getServices() {
  return await prisma.service.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createService(formData: FormData) {
  const name = requireServiceName(formData);
  const price = requirePrice(formData);

  await prisma.service.create({
    data: {
      name,
      currentPrice: price,
      active: true,
    },
  });

  revalidatePath("/services");
}

export async function updateService(id: string, formData: FormData) {
  const name = requireServiceName(formData);
  const price = requirePrice(formData);
  const active = formData.get("active") === "true";

  await prisma.service.update({
    where: { id },
    data: {
      name,
      currentPrice: price,
      active,
    },
  });

  revalidatePath("/services");
}

export async function toggleServiceArchive(id: string, currentStatus: boolean) {
  await prisma.service.update({
    where: { id },
    data: {
      active: !currentStatus,
    },
  });

  revalidatePath("/services");
}
