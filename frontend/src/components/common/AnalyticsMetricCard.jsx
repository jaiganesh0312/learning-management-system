import React from 'react';
import { Card, CardBody, Chip } from "@/components/ui";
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
        blue: { text: 'text-primary-600', iconBg: 'bg-primary-50 dark:bg-primary-500/15' },
        green: { text: 'text-success-700', iconBg: 'bg-success-50 dark:bg-success-500/15' },
        purple: { text: 'text-primary-600', iconBg: 'bg-primary-50 dark:bg-primary-500/15' },
        orange: { text: 'text-warning-700', iconBg: 'bg-warning-50 dark:bg-warning-500/15' },
        cyan: { text: 'text-primary-600', iconBg: 'bg-primary-50 dark:bg-primary-500/15' },
    };

    const scheme = colorSchemes[color] || colorSchemes.blue;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Card className="h-full">
                <CardBody>
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-10 h-10 rounded-lg ${scheme.iconBg} flex items-center justify-center`}>
                                    <Icon icon={icon} className={`text-xl ${scheme.text}`} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
                                    {subtitle && (
                                        <p className="text-xs text-gray-600 dark:text-gray-400">{subtitle}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-end gap-2">
                                <p className="text-2xl font-semibold tabular-nums text-gray-900 dark:text-white">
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
