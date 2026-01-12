import {
    Building,
    ChevronRight, // Add this import
    ExternalLink,
    Github,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    Twitter
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const quickLinks = [
        { title: 'Dashboard', path: '/dashboard' },
        { title: 'Employees', path: '/employees' },
        { title: 'Attendance', path: '/attendance' },
        { title: 'Payroll', path: '/payroll' },
        { title: 'Tasks', path: '/tasks' },
        { title: 'Performance', path: '/performance' },
    ];

    const companyLinks = [
        { title: 'About Us', path: '/about' },
        { title: 'Careers', path: '/careers' },
        { title: 'Blog', path: '/blog' },
        { title: 'Press', path: '/press' },
        { title: 'Partners', path: '/partners' },
        { title: 'Newsletter', path: '/newsletter' },
    ];

    const legalLinks = [
        { title: 'Privacy Policy', path: '/privacy' },
        { title: 'Terms of Service', path: '/terms' },
        { title: 'Cookie Policy', path: '/cookies' },
        { title: 'GDPR Compliance', path: '/gdpr' },
        { title: 'Security', path: '/security' },
        { title: 'Status', path: '/status' },
    ];

    const supportLinks = [
        { title: 'Help Center', path: '/help' },
        { title: 'Documentation', path: '/docs' },
        { title: 'API Reference', path: '/api' },
        { title: 'Contact Support', path: '/support' },
        { title: 'Community', path: '/community' },
        { title: 'Training', path: '/training' },
    ];

    return (
        <footer className="bg-gray-900 text-gray-300 mt-auto">
            <div className="max-w-7xl mx-auto px-6 py-12">

                {/* Main Footer Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">

                    {/* Company Info */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center mb-4">
                            <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                                <Building className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">EmployeeHub</h2>
                                <p className="text-sm text-gray-400">Management System</p>
                            </div>
                        </div>

                        <p className="text-gray-400 mb-6 max-w-md">
                            A comprehensive employee management platform that streamlines HR processes,
                            enhances productivity, and empowers organizations to focus on what matters most—their people.
                        </p>

                        {/* Contact Info */}
                        <div className="space-y-3">
                            <div className="flex items-center">
                                <Mail className="h-4 w-4 mr-3 text-gray-400" />
                                <span>support@employeehub.com</span>
                            </div>
                            <div className="flex items-center">
                                <Phone className="h-4 w-4 mr-3 text-gray-400" />
                                <span>+1 (555) 123-4567</span>
                            </div>
                            <div className="flex items-center">
                                <MapPin className="h-4 w-4 mr-3 text-gray-400" />
                                <span>123 Business Ave, Suite 100<br />San Francisco, CA 94107</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-4 text-lg">Quick Links</h3>
                        <ul className="space-y-2">
                            {quickLinks.map((link) => (
                                <li key={link.path}>
                                    <Link
                                        to={link.path}
                                        className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                                    >
                                        <ExternalLink className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="text-white font-semibold mb-4 text-lg">Company</h3>
                        <ul className="space-y-2">
                            {companyLinks.map((link) => (
                                <li key={link.path}>
                                    <Link
                                        to={link.path}
                                        className="text-gray-400 hover:text-white transition-colors duration-200"
                                    >
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal & Support */}
                    <div>
                        <h3 className="text-white font-semibold mb-4 text-lg">Legal & Support</h3>
                        <ul className="space-y-2">
                            {[...legalLinks, ...supportLinks].map((link) => (
                                <li key={link.path}>
                                    <Link
                                        to={link.path}
                                        className="text-gray-400 hover:text-white transition-colors duration-200"
                                    >
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-800 my-8"></div>

                {/* Bottom Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    {/* Copyright */}
                    <div className="mb-4 md:mb-0">
                        <p className="text-gray-400">
                            &copy; {currentYear} EmployeeHub. All rights reserved.
                        </p>
                    </div>

                    {/* Social Links */}
                    <div className="flex items-center space-x-4">
                        <a
                            href="https://github.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-white transition-colors duration-200"
                            aria-label="GitHub"
                        >
                            <Github className="h-5 w-5" />
                        </a>
                        <a
                            href="https://twitter.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-white transition-colors duration-200"
                            aria-label="Twitter"
                        >
                            <Twitter className="h-5 w-5" />
                        </a>
                        <a
                            href="https://linkedin.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-white transition-colors duration-200"
                            aria-label="LinkedIn"
                        >
                            <Linkedin className="h-5 w-5" />
                        </a>
                    </div>
                </div>


                {/* Back to Top */}
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="mt-8 mx-auto flex items-center text-gray-400 hover:text-white transition-colors duration-200"
                >
                    Back to top
                    <ChevronRight className="h-4 w-4 ml-1 rotate-90" />
                </button>
            </div>
        </footer>
    );
};

export default Footer;