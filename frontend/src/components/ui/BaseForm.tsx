import Input from "./Input";
import Button from "./Button";
import { type InputProps } from "./Input";
import { type ButtonProps } from "./Button";

interface BaseFormProps {
  inputs: InputProps[];
  buttons: ButtonProps[];
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const BaseForm = ({ inputs, buttons, onSubmit }: BaseFormProps) => {
  return (
    <form onSubmit={onSubmit} >
      {inputs.map((input, index) => {
        return (
          <Input
            key={input.id + index}
            {...input}
          />
        );
      })}
      {buttons.map((button, index) => {
        return (
          <Button
            key={button.name + index}
            {...button}
          />
        );
      })}
    </form>
  );
};

export default BaseForm;
