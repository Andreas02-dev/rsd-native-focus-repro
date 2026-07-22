import { useRef } from "react";
import { html } from "react-strict-dom";

export default function App() {
  const inputRef = useRef(null);

  return (
    <html.div>
      <html.input ref={inputRef} placeholder="Target input" />

      <html.button
        onClick={() => {
          const strictRef = inputRef.current;
          const nativeRef = strictRef.getNativeRef();

          console.log("same function:", strictRef.focus === nativeRef.focus); // true

          strictRef.focus(); // ❌ does not focus
        }}
      >
        strictRef.focus() (broken)
      </html.button>

      <html.button
        onClick={() => {
          const strictRef = inputRef.current;
          const nativeRef = strictRef.getNativeRef();

          console.log("same function:", strictRef.focus === nativeRef.focus); // true

          strictRef.focus.call(nativeRef); // ✅ focuses
        }}
      >
        strictRef.focus.call(nativeRef) (works)
      </html.button>

      <html.input placeholder="Switch focus here" />
    </html.div>
  );
}
