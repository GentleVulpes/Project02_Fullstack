import React from "react";
import { cva, type VariantProps } from "class-variance-authority";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  id: string;
  labelVariant?: VariantProps<typeof labelVariants>["variant"];
  inputVariant?: VariantProps<typeof inputVariants>["variant"];
}

const labelVariants = cva("", {
  variants: {
    variant: {
      default: "block font-sans text-lg font-bold text-white",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const inputVariants = cva("py-1 px-4 rounded-sm", {
  variants: {
    variant: {
      default:
        "bg-gray-700 border-gray-600 ring-0 focus:ring-1 focus:ring-gray-300 text-white",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const Input = ({
  label,
  id,
  name,
  labelVariant,
  inputVariant,
  ...props
}: InputProps) => {
  return (
    <div className="grid gap-2">
      <label className={labelVariants({ variant: labelVariant })} htmlFor={id}>
        {label}{" "}
      </label>
      <input
        className={inputVariants({ variant: inputVariant })}
        id={id}
        name={name}
        {...props}
      />
    </div>
  );
};

export default Input;
