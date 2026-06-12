import ar from "@/messages/ar";

type Messages = typeof ar;
type DotPrefix<TPrefix extends string, TKey extends string> = `${TPrefix}.${TKey}`;

type MessageKey<TObject, TPrefix extends string = ""> = {
  [TKey in keyof TObject & string]: TObject[TKey] extends string
    ? TPrefix extends ""
      ? TKey
      : DotPrefix<TPrefix, TKey>
    : TObject[TKey] extends readonly string[]
      ? TPrefix extends ""
        ? TKey
        : DotPrefix<TPrefix, TKey>
      : MessageKey<
          TObject[TKey],
          TPrefix extends "" ? TKey : DotPrefix<TPrefix, TKey>
        >;
}[keyof TObject & string];

export type TranslationKey = MessageKey<Messages>;

export function t(key: TranslationKey): string {
  const value = key.split(".").reduce<unknown>((current, part) => {
    if (current && typeof current === "object" && part in current) {
      return (current as Record<string, unknown>)[part];
    }

    return undefined;
  }, ar);

  return typeof value === "string" ? value : key;
}

export function tm<TKey extends "csv.customers" | "csv.invoices">(key: TKey) {
  const value = key.split(".").reduce<unknown>((current, part) => {
    if (current && typeof current === "object" && part in current) {
      return (current as Record<string, unknown>)[part];
    }

    return undefined;
  }, ar);

  return Array.isArray(value) ? value : [];
}
