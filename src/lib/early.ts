/**
 * The radio picked before React arrived, if there is one. By then the browser shows it as picked,
 * and React keeps it that way without knowing, so whoever renders the radios has to ask.
 */
export const pickedEarly = (box: HTMLElement) =>
  [...box.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
    (radio) => radio.checked && !radio.defaultChecked
  )?.value;
