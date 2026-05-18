export const isValidKvK = (value: string): boolean => {
  const normalized = value.replace(/\s+/g, '');
  return /^\d{8}$/.test(normalized);
};

export const isValidDutchVat = (value: string): boolean => {
  const normalized = value.replace(/\s+/g, '').toUpperCase();
  return /^NL\d{9}B\d{2}$/.test(normalized);
};

export const isValidIban = (value: string): boolean => {
  const normalized = value.replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(normalized);
};

export interface IncomingInvoiceValidationResult {
  missingFields: string[];
  invalidFields: string[];
}

export const validateIncomingInvoiceCore = (payload: {
  supplierName?: string;
  invoiceNumber?: string;
  supplierVatNumber?: string;
  supplierKvK?: string;
  supplierIban?: string;
}): IncomingInvoiceValidationResult => {
  const missingFields: string[] = [];
  const invalidFields: string[] = [];

  if (!payload.supplierName?.trim()) missingFields.push('supplierName');
  if (!payload.invoiceNumber?.trim()) missingFields.push('invoiceNumber');

  if (payload.supplierVatNumber && !isValidDutchVat(payload.supplierVatNumber)) {
    invalidFields.push('supplierVatNumber');
  }
  if (payload.supplierKvK && !isValidKvK(payload.supplierKvK)) {
    invalidFields.push('supplierKvK');
  }
  if (payload.supplierIban && !isValidIban(payload.supplierIban)) {
    invalidFields.push('supplierIban');
  }

  return { missingFields, invalidFields };
};
