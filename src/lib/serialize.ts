type ServiceLike = {
  id: string;
  name: string;
  currentPrice: { toString(): string };
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

export function serializeServiceForClient<TService extends ServiceLike>(
  service: TService,
) {
  return {
    ...service,
    currentPrice: service.currentPrice.toString(),
    createdAt: service.createdAt?.toISOString(),
    updatedAt: service.updatedAt?.toISOString(),
  };
}
