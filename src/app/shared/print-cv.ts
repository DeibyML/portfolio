/** Opens the print dialog; print styles show only `<app-cv>`, so "Save as PDF" yields the CV. */
export function printCv(): void {
  window.print();
}
