import type { FieldErrors, FieldValues, Resolver } from 'react-hook-form';
import type { z } from 'zod';
import { parseZodFormValues } from '@skillbridge/shared';

export function zodFormResolver<TSchema extends z.ZodTypeAny>(
  schema: TSchema
): Resolver<z.infer<TSchema> & FieldValues> {
  return async (values) => {
    const parsed = parseZodFormValues(schema, values);
    if (parsed.valid) {
      return {
        values: parsed.data as z.infer<TSchema> & FieldValues,
        errors: {} as Record<string, never>,
      };
    }

    return {
      values: {} as Record<string, never>,
      errors: parsed.fieldErrors as unknown as FieldErrors<z.infer<TSchema> & FieldValues>,
    };
  };
}
