import React from 'react';
import { Button } from "@/components/ui";
import { Icon } from "@iconify/react";
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";

export default function PageHeader({
    title,
    description,
    breadcrumbs = [],
    actions = [],
    icon
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
        >
            {/* Breadcrumbs */}
            {breadcrumbs.length > 0 && (
                <nav aria-label="Breadcrumb" className="mb-3">
                    <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                        {breadcrumbs.map((crumb, index) => (
                            <li key={index} className="flex items-center gap-1.5">
                                {index > 0 && <Icon icon="mdi:chevron-right" aria-hidden />}
                                {crumb.href ? (
                                    <Link to={crumb.href} className="hover:text-link">{crumb.label}</Link>
                                ) : (
                                    <span aria-current="page" className="font-medium text-foreground">{crumb.label}</span>
                                )}
                            </li>
                        ))}
                    </ol>
                </nav>
            )}

            {/* Header Content */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-4 flex-1">
                    {icon && (
                        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-500/15 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Icon icon={icon} className="text-2xl text-primary-600 dark:text-primary-400" />
                        </div>
                    )}
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white mb-2">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-gray-600 dark:text-gray-400">
                                {description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Actions */}
                {actions.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                        {actions.map((action, index) => (
                            <Button
                                key={index}
                                color={action.color || "primary"}
                                variant={action.variant || "solid"}
                                startContent={action.icon && <Icon icon={action.icon} />}
                                onPress={action.onClick}
                                as={action.href ? Link : undefined}
                                to={action.href}
                            >
                                {action.label}
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}
