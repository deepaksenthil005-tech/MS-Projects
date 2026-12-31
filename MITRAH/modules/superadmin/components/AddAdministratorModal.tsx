"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, ShieldCheck } from "lucide-react";
import Input from "@/components/ui/Input";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import Button from "@/components/ui/Button";
import { useCreateAdministrator } from "@/hooks/useAdministrators";
import { showToast } from "@/utils/toast";

const addAdministratorSchema = z.object({
  fullName: z
    .string()
    .min(1, "Full name is required")
    .min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email"),
  phoneNumber: z.string(),
  countryId: z.string().optional(),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

type AddAdministratorFormData = z.infer<typeof addAdministratorSchema>;

export interface AddAdministratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddAdministratorModal: React.FC<AddAdministratorModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddAdministratorFormData>({
    resolver: zodResolver(addAdministratorSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      countryId: "",
      password: "",
    },
  });

  const createMutation = useCreateAdministrator({
    onSuccess: () => {
      showToast.success("Administrator created successfully.");
      reset();
      onClose();
      onSuccess?.();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to create administrator.");
    },
  });

  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !createMutation.isPending) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, createMutation.isPending, onClose]);

  if (!isOpen) return null;

  const onSubmit = (data: AddAdministratorFormData) => {
    createMutation.mutate({
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      password: data.password,
      phoneNumber: data.phoneNumber.trim() || undefined,
      countryId: data.countryId ? Number(data.countryId) : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn"
      onClick={() => !createMutation.isPending && onClose()}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Add Administrator
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Create a new administrator account.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={createMutation.isPending}
            className="p-2 -mr-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full name"
              placeholder="Administrator name"
              required
              error={errors.fullName?.message}
              registration={register("fullName")}
            />
            <Input
              label="Email address"
              type="email"
              placeholder="admin@example.com"
              required
              error={errors.email?.message}
              registration={register("email")}
            />
            <PhoneInputWithCountry
              control={control}
              setValue={setValue}
              name="phoneNumber"
              countryName="countryId"
              label="Phone number"
              error={errors.phoneNumber?.message}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Set a password"
              required
              error={errors.password?.message}
              registration={register("password")}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create Administrator
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAdministratorModal;
