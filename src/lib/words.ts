const NUMBERS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

/** A small number in words, as in running text. */
export const spell = (n: number) => NUMBERS[n] ?? String(n);

export const capital = (word: string) => word[0].toUpperCase() + word.slice(1);
