import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Resolver,
  type UseFormRegisterReturn,
} from 'react-hook-form'
import type { ZodTypeAny } from 'zod'

interface UseNodeFormOptions<TValues extends FieldValues> {
  onSave: (values: TValues) => void | Promise<void>
  schema: ZodTypeAny
  values: TValues
}

export function useNodeForm<TValues extends FieldValues>({
  onSave,
  schema,
  values,
}: UseNodeFormOptions<TValues>) {
  const form = useForm<TValues>({
    defaultValues: values as DefaultValues<TValues>,
    resolver: zodResolver(schema as never) as Resolver<TValues>,
  })

  useEffect(() => {
    form.reset(values)
  }, [form, values])

  const autoSave = async (): Promise<void> => {
    const isValid = await form.trigger()

    if (!isValid || !form.formState.isDirty) {
      return
    }

    await onSave(form.getValues())
  }

  const saveHandler = form.handleSubmit(async (nextValues) => {
    await onSave(nextValues as TValues)
  })

  const saveChanges = async (): Promise<void> => {
    await saveHandler()
  }

  const withAutoSave = (
    registration: UseFormRegisterReturn,
  ): UseFormRegisterReturn => ({
    ...registration,
    onBlur: async (event) => {
      registration.onBlur(event)
      await autoSave()
    },
  })

  return {
    autoSave,
    form,
    isDirty: form.formState.isDirty,
    saveChanges,
    withAutoSave,
  }
}
