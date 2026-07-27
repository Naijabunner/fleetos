"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { CustomDialog } from "@/components/custom-dialog";
import { voidFormSchema, type VoidFormValues } from "../schemas";

interface VoidDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: VoidFormValues) => void;
  isSubmitting?: boolean;
}

export function VoidDialog({ open, onOpenChange, onSubmit, isSubmitting = false }: VoidDialogProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VoidFormValues>({
    resolver: zodResolver(voidFormSchema),
    defaultValues: { voidReason: "" },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <CustomDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Void settlement"
      description="This permanently locks the settlement. To correct it, create a new settlement that replaces this one."
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FieldGroup>
          <Field data-invalid={!!errors.voidReason}>
            <FieldLabel htmlFor="voidReason">Reason</FieldLabel>
            <Textarea
              id="voidReason"
              rows={3}
              aria-invalid={!!errors.voidReason}
              {...register("voidReason")}
            />
            <FieldError errors={[errors.voidReason]} />
          </Field>
        </FieldGroup>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" variant="destructive" disabled={isSubmitting}>
            Void settlement
          </Button>
        </div>
      </form>
    </CustomDialog>
  );
}
