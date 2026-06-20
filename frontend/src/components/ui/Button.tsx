import React from "react";
import { cva, type VariantProps } from "class-variance-authority";

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  name: string;
}

const buttonVariants = cva("", {
  variants: {
    variant: {
      sign: "border-white border-2 text-white hover:border-transparent hover:text-transparent hover: bg-white",
      login:
        "border-gray-300 border-2 text-gray-300 font-medium hover:text-gray-900 hover:bg-gray-300 hover:cursor-pointer",
      submit:
        "border-gray-300 border-2 text-gray-300 font-medium hover:text-gray-900 hover:bg-gray-300 hover:cursor-pointer",
      default: "border-white border-2 text-white",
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
