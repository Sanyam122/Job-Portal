import { Outlet } from 'react-router-dom'
import { Navbar1 } from './ui'
import Footer from './Footer'

const Layout = () => {
  return (
    <div className="min-h-screen">
      <Navbar1 />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout