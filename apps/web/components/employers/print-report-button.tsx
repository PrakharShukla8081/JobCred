'use client'

export function PrintReportButton() {
  return <button className="button button-primary" type="button" onClick={() => window.print()}>Print or save as PDF</button>
}
