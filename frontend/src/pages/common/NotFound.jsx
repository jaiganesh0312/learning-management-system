import React from 'react';
import { Card, CardBody, Button } from "@/components/ui";
import { Icon } from "@iconify/react";
import { Link, useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";
import { useAuth } from '@/context/AuthContext';

const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger = {
    show: {
        transition: {
            staggerChildren: 0.1,
        },
    },
};

export default function NotFound() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleGoBack = () => {
        navigate(-1);
    };

    const quickLinks = [
        {
            name: "Dashboard",
            link: "/dashboard",
            icon: "mdi:view-dashboard",
            description: "Access your personalized dashboard",
            show: !!user
        },
        {
            name: "My Courses",
            link: "/my-courses",
            icon: "mdi:book-open-page-variant",
            description: "View your enrolled courses",
            show: !!user
        },
        {
            name: "Browse Courses",
            link: "/courses",
            icon: "mdi:school",
            description: "Explore available courses",
            show: true
        },
        {
            name: "My Certificates",
            link: "/certificates",
            icon: "mdi:certificate",
            description: "View your certificates",
            show: !!user
        },
    ];

    return (
        <div className="min-h-screen w-full bg-background">
            {/* Hero Section */}
            <section className="py-16 px-4">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={stagger}
                        className="flex flex-col items-center"
                    >
                        <motion.div
                            variants={fadeInUp}
                            className="max-w-xl text-center"
                        >
                            <div className="mb-8">
                                <div className="text-6xl font-semibold tabular-nums text-primary-600 mb-3">
                                    404
                                </div>
                                <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white mb-6">
                                    Page Not Found
                                </h1>
                                <p className="text-base text-muted-foreground mb-8">
                                    The page you're looking for doesn't exist or has been moved.
                                    Don't worry, we'll help you find what you need.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Button
                                    as={Link}
                                    to="/"
                                    size="lg"
                                    color="primary"
                                    startContent={
                                        <Icon icon="mdi:home" className="w-5 h-5" />
                                    }
                                >
                                    Go Home
                                </Button>
                                <Button
                                    onClick={handleGoBack}
                                    size="lg"
                                    variant="bordered"
                                    startContent={
                                        <Icon icon="mdi:arrow-left" className="w-5 h-5" />
                                    }
                                >
                                    Go Back
                                </Button>
                                <Button
                                    as={Link}
                                    to="/enquiry"
                                    size="lg"
                                    variant="flat"
                                    startContent={
                                        <Icon icon="mdi:email" className="w-5 h-5" />
                                    }
                                >
                                    Contact Support
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Quick Links Section */}
            <section className="py-12 px-4 border-y border-border bg-card">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={stagger}
                    >
                        <motion.div variants={fadeInUp} className="text-center mb-8">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                                Popular Pages
                            </h2>
                            <p className="text-base text-muted-foreground max-w-3xl mx-auto">
                                Here are some popular pages you might be looking for
                            </p>
                        </motion.div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {quickLinks.filter(link => link.show).map((link, index) => (
                                <motion.div key={index} variants={fadeInUp}>
                                    <Card
 as={Link}
 to={link.link}
 isPressable
 className="h-full"
                                    >
                                        <CardBody className="p-6 text-center">
                                            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                                                <Icon
                                                    icon={link.icon}
                                                    className="w-8 h-8 text-primary-600 dark:text-primary-400"
                                                />
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                {link.name}
                                            </h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                {link.description}
                                            </p>
                                            <div className="mt-4 flex items-center justify-center text-primary-600 dark:text-primary-400 font-medium">
                                                <span className="text-sm">Visit Page</span>
                                                <Icon icon="mdi:arrow-right" className="w-4 h-4 ml-1" />
                                            </div>
                                        </CardBody>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Help Section */}
            <section className="py-12 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={fadeInUp}
                    >
                        <Card className="p-8">
                            <CardBody className="space-y-6">
                                <div className="w-20 h-20 bg-success-100 dark:bg-success-900/30 rounded-xl flex items-center justify-center mx-auto">
                                    <Icon
                                        icon="mdi:headset"
                                        className="w-10 h-10 text-success-600 dark:text-success-400"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        Need Help Finding Something?
                                    </h3>
                                    <p className="text-lg text-gray-600 dark:text-gray-300">
                                        Our support team is here to help you find the information
                                        you're looking for.
                                    </p>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button
                                        as={Link}
                                        to="/enquiry"
                                        size="lg"
                                        color="success"
                                        startContent={
                                            <Icon icon="mdi:email" className="w-5 h-5" />
                                        }
                                    >
                                        Contact Support
                                    </Button>
                                    {user && (
                                        <Button
                                            as={Link}
                                            to="/dashboard"
                                            size="lg"
                                            variant="bordered"
                                            startContent={
                                                <Icon icon="mdi:view-dashboard" className="w-5 h-5" />
                                            }
                                        >
                                            Go to Dashboard
                                        </Button>
                                    )}
                                </div>
                            </CardBody>
                        </Card>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}
