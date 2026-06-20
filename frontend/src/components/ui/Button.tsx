import React from "react";
import { cva, type VariantProps } from "class-variance-authority";

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  name: string;
}

const buttonVariants = cva("hover:cursor-pointer uppercase font-bold text-xl mt-12 py-1 rounded-sm", {
  variants: {
    variant: {
      logout: "bg-red-700 text-black font-bold rounded-full hover:bg-red-500 absolute top-0 right-10 p-5",
      sign: "border-white border-2 text-white hover:border-transparent hover:text-transparent hover:bg-white",
      login:
        "border-gray-300 border-2 text-gray-300 font-medium hover:text-gray-900 hover:bg-gray-300",
      submit:
        "border-gray-300 border-2 text-gray-300 font-medium hover:text-gray-900 hover:bg-gray-300",
      default: "border-gray-300 border-2 text-gray-300 font-medium hover:text-gray-900 hover:bg-gray-300",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const Button = ({ name, variant, type = "button", ...props }: ButtonProps) => {
  return (
    <button className={buttonVariants({ variant })} type={type} {...props}>
      {name}
    </button>
  );
};

export default Button;
