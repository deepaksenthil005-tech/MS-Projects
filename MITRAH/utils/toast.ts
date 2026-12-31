import toast, { ToastOptions } from 'react-hot-toast';

export const showToast = {
  success: (message: string, options?: ToastOptions) => {
    return toast.success(message, {
      duration: 3000,
      ...options,
    });
  },
  error: (message: string, options?: ToastOptions) => {
    return toast.error(message, {
      duration: 4000,
      ...options,
    });
  },
  info: (message: string, options?: ToastOptions) => {
    return toast(message, {
      duration: 3000,
      icon: 'ℹ️',
      ...options,
    });
  },
  loading: (message: string, options?: ToastOptions) => {
    return toast.loading(message, options);
  },
  dismiss: (toastId?: string) => {
    toast.dismiss(toastId);
  },
  promise: <T>(
    promise: Promise<T>,
    msgs: { loading: string; success: string; error: string },
    options?: ToastOptions
  ) => {
    return toast.promise(promise, msgs, options);
  },
};

export default showToast;

