import { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";
import { clsx } from "clsx";

const PasswordInput = forwardRef(({ className, error, ...props }, ref) => {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        ref={ref} // ✅ IMPORTANT
        type={show ? "text" : "password"}
        className={clsx(
          "input-field pr-11",
          error && "input-field-error",
          className,
        )}
        {...props} // includes name, onChange, onBlur
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 transition-colors"
        style={{ color: "var(--text-muted)" }}
        tabIndex={-1}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
});

export default PasswordInput;
