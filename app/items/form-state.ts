export type FormState = {
  message: string;
  errors?: Partial<
    Record<'name' | 'sku' | 'categoryId' | 'price' | 'stock' | 'lowStockThreshold', string>
  >;
  success?: boolean;
  createdCategory?: { id: string; name: string };
};

export const emptyFormState: FormState = { message: '' };
