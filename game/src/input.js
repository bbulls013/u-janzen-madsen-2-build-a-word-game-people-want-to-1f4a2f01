// Wordloop input: keyboard typing plus an on-screen letter keyboard,
// so the game plays with a mouse alone too. Both paths feed the same box.

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

export function buildKeys(container, input, onSubmit) {
  container.innerHTML = "";
  for (const row of ROWS) {
    for (const ch of row) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "key";
      b.textContent = ch.toUpperCase();
      b.setAttribute("aria-label", `Type letter ${ch.toUpperCase()}`);
      b.addEventListener("click", () => {
        input.value += ch;
        input.focus();
      });
      container.appendChild(b);
    }
  }
  const back = document.createElement("button");
  back.type = "button";
  back.className = "key wide";
  back.textContent = "⌫ Del";
  back.addEventListener("click", () => {
    input.value = input.value.slice(0, -1);
    input.focus();
  });
  container.appendChild(back);

  const enter = document.createElement("button");
  enter.type = "button";
  enter.className = "key wide";
  enter.textContent = "⏎ Play";
  enter.addEventListener("click", () => onSubmit());
  container.appendChild(enter);
}

export function focusInput(input) {
  input.value = "";
  input.focus();
}
