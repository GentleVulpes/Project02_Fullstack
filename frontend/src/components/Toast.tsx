import React from 'react'
import { cva } from 'class-variance-authority';

const toastVariants = cva(
    "fixed bottom-5 right-5 z-50 flex flex-col gap-1 px-6 py-4 text-white rounded-lg shadow-xl transition-all duration-300 ease-in-out",
    {
        variants: {
            type: {
                error: 'bg-rose-400',
                success: 'bg-lime-400',
            },
            visibility: {
                visible: "translate-y-0 opacity-100",
                invisible: "translate-y-10 opacity-0 pointer-events-none",
            }
        },
        defaultVariants: {
            type: 'error',
            visibility: 'invisible',
        }
    }
);




  interface ToastMessage {
        title: 'Error' | 'Success';
        variant: 'error' | 'success';
        message: string;
    }

    const TOAST_CONFIG = {
        LOGIN_ERROR: {
            title: "Error",
            message: "Invalid e-mail or password!",
            variant: 'error',
        },
        EMPTY_FIELDS: {
            title: "Error",
            message: "Please fill all fields!",
            variant: 'error',
        },
        INVALID_VALUE: {
            title: "Error",
            message: "Invalid value!",
            variant: 'error',
        },
        NOT_FOUND: {
            title: "Error",
            message: "Country not found!",
            variant: 'error',
        },
        LOGIN_SUCCESS: {
            title: 'Success',
            message: 'Logged in!!',
            variant: 'success',
        },
        UPDATE_SUCCESS: {
            title: 'Success',
            message: 'Changes saved!',
            variant: 'success',
        },
        DELETE_SUCCESS: {
            title: "Success",
            message: "Country deleted!",
            variant: 'success',
        },
        UNNAUTHORIZED_ACESS: {
            title: "Error",
            message: "You are not authorized to access this page!",
            variant: 'error',
        },
        SERVER_ERROR: {
            title: "Error",
            message: "Server error!",
            variant: 'error',
        },
        NETWORK_ERROR: {
            title: "Error",
            message: "Network error!",
            variant: 'error',
        },
        TOO_MANY_ATTEMPTS: {
            title: "Error",
            message: "Too many attempts! Please try again later.",
            variant: 'error',
        },
    } as const satisfies Record<string, ToastMessage>;
    
    export type toastType = keyof typeof TOAST_CONFIG | null | undefined;

interface ToastProps {
    type: toastType,
    duration: number,
}


const Toast = ({type, duration}: ToastProps) => {
    const [visibility, setVisibility] = React.useState(false);
    
    React.useEffect(()=> {
         const showTimer = setTimeout(() => {
            setVisibility(true);
        }, 10);

        const hiddenTimer = setTimeout(() => {
            setVisibility(false);
        }, duration);

        return () => {
            clearTimeout(showTimer);
            clearTimeout(hiddenTimer);}
    }, [type, duration]);

    if (!type) return null;
    const toastConfig = TOAST_CONFIG[type];

  return (
    <div className={toastVariants({
        type: toastConfig.variant,
        visibility: visibility ? 'visible' : 'invisible',
        })}>
        <div>{toastConfig.title}</div>
        <p>{toastConfig.message}</p>
    </div>
  )
}

export default Toast
