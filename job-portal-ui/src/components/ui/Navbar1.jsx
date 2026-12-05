import * as React from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  // eslint-disable-next-line no-unused-vars
  motion,
  AnimatePresence,
} from "motion/react"
import { Menu, X, User, LogOut, LayoutDashboard, Briefcase, Heart, ChevronDown } from "lucide-react"
import { useAuth } from "../../context/useAuth"

const Navbar1 = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const { user, isAuthenticated, logout, isEmployer, isJobSeeker, isAdmin } = useAuth()
  const navigate = useNavigate()

  const toggleMenu = () => setIsOpen(!isOpen)
  const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen)

  const handleLogout = () => {
    logout()
    setIsUserMenuOpen(false)
    navigate('/')
  }

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Find jobs", href: "/jobs" },
    { label: "Companies", href: "/companies" },
  ]

  const getUserMenuItems = () => {
    const items = []
    
    if (isJobSeeker) {
      items.push(
        { label: "Profile", href: "/profile", icon: User },
        { label: "Applied Jobs", href: "/applied-jobs", icon: Briefcase },
        { label: "Saved Jobs", href: "/saved-jobs", icon: Heart },
      )
    }
    
    if (isEmployer) {
      items.push(
        { label: "Post a Job", href: "/post-job", icon: Briefcase },
        { label: "My Jobs", href: "/employer/jobs", icon: LayoutDashboard },
      )
    }
    
    if (isAdmin) {
      items.push(
        { label: "Admin Dashboard", href: "/admin", icon: LayoutDashboard },
        { label: "Manage Companies", href: "/admin/companies", icon: Briefcase },
        { label: "Manage Employers", href: "/admin/employers", icon: User },
        { label: "Contact Messages", href: "/admin/contact-messages", icon: Heart },
      )
    }
    
    return items
  }

  return (
    <div className="flex justify-center w-full py-6 px-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="flex items-center justify-between px-6 py-3 bg-gray-900/80 backdrop-blur-md rounded-full shadow-lg w-full max-w-3xl relative z-10 border border-gray-800"
      >
        <div className="flex items-center">
          <motion.div
            className="w-8 h-8 mr-6"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            whileHover={{ rotate: 10 }}
            transition={{ duration: 0.3 }}
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="16" fill="url(#paint0_linear)" />
              <defs>
                <linearGradient id="paint0_linear" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FF9966" />
                  <stop offset="1" stopColor="#FF5E62" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </div>

        {/* Desktop Navigation - all items on left side */}
        <nav className="hidden md:flex items-center space-x-10">
          <AnimatePresence mode="popLayout">
            {navItems.map((item, index) => (
              <motion.a
                key={item.label}
                href={item.href}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="relative text-sm text-gray-300 hover:text-white transition-colors font-medium py-2 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-gradient-to-r after:from-orange-400 after:to-red-500 hover:after:w-full transition-all duration-300"
              >
                {item.label}
              </motion.a>
            ))}
          </AnimatePresence>
        </nav>

        {/* Desktop Auth / User Menu */}
        <motion.div
          className="hidden md:flex items-center gap-3"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {!isAuthenticated ? (
            <>
              <motion.a
                href="/login"
                whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(255, 153, 102, 0.3)" }}
                whileTap={{ scale: 0.95 }}
                className="px-5 py-2 text-sm text-gray-200 hover:text-white font-medium rounded-full transition-colors border border-gray-700 hover:border-orange-500"
              >
                Log in
              </motion.a>
              <motion.a
                href="/register"
                whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(255, 94, 98, 0.4)" }}
                whileTap={{ scale: 0.95 }}
                className="px-5 py-2 text-sm text-gray-900 font-medium rounded-full bg-gradient-to-r from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600 transition-all"
              >
                Sign up
              </motion.a>
            </>
          ) : (
            <>
              {/* User avatar dropdown */}
              <div className="relative">
                <motion.button
                  onClick={toggleUserMenu}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-200 hover:text-white font-medium rounded-full transition-colors border border-gray-700 hover:border-orange-500"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <span className="hidden sm:block">{user?.name || 'User'}</span>
                  <ChevronDown className="h-4 w-4" />
                </motion.button>

                {/* User dropdown menu */}
                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-56 bg-gray-900 rounded-lg shadow-lg border border-gray-700 py-2 z-50"
                    >
                      <div className="px-4 py-2 border-b border-gray-700">
                        <p className="text-sm font-medium text-white">{user?.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
                      </div>
                      
                      {getUserMenuItems().map((item) => (
                        <Link
                          key={item.label}
                          to={item.href}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
                        >
                          <item.icon className="h-4 w-4" />
                          {item.label}
                        </Link>
                      ))}
                      
                      <hr className="my-2 border-gray-700" />
                      
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-gray-800 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </motion.div>

        {/* Mobile Menu Button */}
        <motion.button
          className="md:hidden flex items-center"
          onClick={toggleMenu}
          whileTap={{ scale: 0.9 }}
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.2 }}
        >
          <Menu className="h-6 w-6 text-white" />
        </motion.button>
      </motion.div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-gray-950 z-50 pt-24 px-6 md:hidden"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <motion.button
              className="absolute top-6 right-6 p-2"
              onClick={toggleMenu}
              whileTap={{ scale: 0.9 }}
              whileHover={{ rotate: 90 }}
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              <X className="h-6 w-6 text-white" />
            </motion.button>
            <div className="flex flex-col space-y-4">
              <AnimatePresence mode="popLayout">
                {navItems.map((item, i) => (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    onClick={toggleMenu}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ delay: i * 0.08 + 0.1, duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                    whileHover={{ x: 8 }}
                    whileTap={{ scale: 0.98 }}
                    className="text-base text-gray-200 hover:text-white font-medium py-3 border-b border-gray-800"
                  >
                    {item.label}
                  </motion.a>
                ))}
              </AnimatePresence>

              {!isAuthenticated ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: navItems.length * 0.08 + 0.2, duration: 0.3 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="pt-4 space-y-3"
                >
                  <motion.a
                    href="/login"
                    onClick={toggleMenu}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center justify-center w-full px-5 py-3 text-base text-gray-200 font-medium rounded-full border border-gray-700 hover:border-orange-500 hover:text-white transition-all"
                  >
                    Log in
                  </motion.a>
                  <motion.a
                    href="/register"
                    onClick={toggleMenu}
                    whileHover={{ scale: 1.02, boxShadow: "0 10px 25px rgba(255, 94, 98, 0.4)" }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center justify-center w-full px-5 py-3 text-base text-gray-900 font-medium rounded-full bg-gradient-to-r from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600 transition-all"
                  >
                    Sign up
                  </motion.a>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: navItems.length * 0.08 + 0.2, duration: 0.3 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="pt-4 space-y-3"
                >
                  <div className="p-4 border-b border-gray-700">
                    <p className="text-sm font-medium text-white">{user?.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
                  </div>
                  
                  {getUserMenuItems().map((item) => (
                    <Link
                      key={item.label}
                      to={item.href}
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-4 py-3 text-base text-gray-200 hover:text-white font-medium border-b border-gray-800"
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  ))}
                  
                  <button
                    onClick={() => { handleLogout(); toggleMenu(); }}
                    className="flex items-center gap-3 w-full px-5 py-3 text-base text-red-400 font-medium hover:text-red-300 transition-colors"
                  >
                    <LogOut className="h-5 w-5" />
                    Log out
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export { Navbar1 }