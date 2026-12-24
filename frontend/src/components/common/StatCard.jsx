import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { Card, CardBody } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function StatCard({
    title,
    value,
    icon,
    trend,
    trendValue,
    iconColor = "text-primary-600",
    iconBg = "bg-primary-50 dark:bg-primary-500/15"
}) {
    const isPositive = trend === 'up';
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <Card className="h-full">
                <CardBody>
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <p className="mb-1 text-sm font-medium text-muted-foreground">{title}</p>
                            <p className="text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
                            {trendValue && (
                                <div className={cn('mt-1 flex items-center gap-1 text-xs font-medium', isPositive ? 'text-success-700' : 'text-danger-600')}>
                                    <Icon icon={isPositive ? "mdi:trending-up" : "mdi:trending-down"} className="text-base" />
                                    <span>{trendValue}</span>
                                </div>
                            )}
                        </div>
                        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', iconBg)}>
                            <Icon icon={icon} className={cn('text-xl', iconColor)} />
                        </div>
                    </div>
                </CardBody>
            </Card>
        </motion.div>
    );
}
