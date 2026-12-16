import type { z } from 'zod';

export interface MappedFieldError {
  type: string;
  message: string;
}

/**
 * Shared Zod validation parser returning clean field-level error records
 * compatible with react-hook-form resolvers across both Web and Mobile.
 */
export function parseZodFormValues<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  values: unknown
): {
  valid: boolean;
  data?: z.infer<TSchema>;
  fieldErrors: Record<string, MappedFieldError>;
} {
  const result = schema.safeParse(values);
  if (result.success) {
    return {
      valid: true,
      data: result.data,
      fieldErrors: {},
    };
  }

  const fieldErrors: Record<string, MappedFieldError> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : 'root';
    if (!fieldErrors[key]) {
      fieldErrors[key] = {
        type: issue.code,
        message: issue.message,
      };
    }
  }

  return {
    valid: false,
    fieldErrors,
  };
}
