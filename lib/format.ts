export function mesAnio(iso: string): string {
  const [yyyy, mm] = iso.split('-')
  const meses = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ]
  return `${meses[parseInt(mm, 10) - 1] ?? ''} ${yyyy}`.trim()
}
