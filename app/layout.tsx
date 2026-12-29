import './styles.css'
export const metadata = { title: 'Monis | Workspace Builder' }
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>
}
