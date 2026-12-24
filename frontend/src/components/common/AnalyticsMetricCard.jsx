import React from 'react';
import { Card, CardBody, Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion } from 'framer-motion';

/**
 * AnalyticsMetricCard - Reusable component for displaying analytics metrics
 * @param {string} label - Metric label
 * @param {string|number} value - Metric value
 * @param {string} icon - Iconify icon name
 * @param {string} color - Color scheme (blue, green, purple, orange, cyan)
 * @param {object} trend - Trend data { direction: 'up'|'down', value: number }
 * @param {string} subtitle - Optional subtitle text
 */
export default function AnalyticsMetricCard({
    label,
    value,
    icon,
    color = 'blue',
    trend,
    subtitle
}) {
    const colorSchemes = {
        blue: {
            gradient: 'bg-primary-600',
            bg: 'bg-primary-50 dark:bg-primary-900/20',
            text: 'text-primary-600 dark:text-primary-400',
            iconBg: 'bg-primary-100 dark:bg-primary-900/30',
        },
        green: {
            gradient: 'bg-primary-600',
            bg: 'bg-success-50 dark:bg-success-900/20',
            text: 'text-success-600 dark:text-success-400',
            iconBg: 'bg-success-100 dark:bg-success-900/30',
        },
        purple: {
            gradient: 'bg-primary-600',
            bg: 'bg-primary-50 dark:bg-primary-900/20',
            text: 'text-primary-600 dark:text-primary-400',
            iconBg: 'bg-primary-100 dark:bg-primary-900/30',
        },
        orange: {
            gradient: 'bg-primary-600',
            bg: 'bg-warning-50 dark:bg-warning-900/20',
            text: 'text-warning-700 dark:text-warning-400',
            iconBg: 'bg-warning-100 dark:bg-warning-900/30',
        },
        cyan: {
            gradient: 'bg-primary-600',
            bg: 'bg-primary-50 dark:bg-primary-900/20',
            text: 'text-primary-600 dark:text-primary-400',
            iconBg: 'bg-primary-100 dark:bg-primary-900/30',
        },
    };

    const scheme = colorSchemes[color] || colorSchemes.blue;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            whileHover={{ y: -4 }}
        >
            <Card className={`border border-gray-200/60 dark:border-gray-800 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden ${scheme.bg}`}>
                <div className={`h-1 ${scheme.gradient}`} />
                <CardBody className="p-6">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-12 h-12 rounded-xl ${scheme.iconBg} flex items-center justify-center`}>
                                    <Icon icon={icon} className={`text-2xl ${scheme.text}`} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
                                    {subtitle && (
                                        <p className="text-xs text-gray-600 dark:text-gray-400">{subtitle}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-end gap-2">
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {value}
                                </p>

                                {trend && (
                                    <Chip
                                        size="sm"
                                        variant="flat"
                                        className={trend.direction === 'up'
                                            ? 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-300'
                                            : 'bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-300'
                                        }
                                        startContent={
                                            <Icon
                                                icon={trend.direction === 'up' ? 'mdi:trending-up' : 'mdi:trending-down'}
                                                className="text-sm"
                                            />
                                        }
                                    >
                                        {trend.value}%
                                    </Chip>
                                )}
                            </div>
                        </div>
                    </div>
                </CardBody>
            </Card>
        </motion.div>
    );
}
