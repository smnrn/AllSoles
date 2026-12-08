import { readCatalog } from '@/lib/catalog'
import App from '@/storefront/App'

export default async function HomePage() {
  return <App products={await readCatalog()} />
}
