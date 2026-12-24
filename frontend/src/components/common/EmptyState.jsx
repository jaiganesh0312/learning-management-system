import React from 'react';
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui";

export default function EmptyState({
    icon = "mdi:inbox",
    title = "No data found",
    description = "There are no items to display at the moment.",
    actionLabel,
    onAction
}) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="w-12 h-12 rounded-xl border border-border bg-muted flex items-center justify-center mb-4">
                <Icon icon={icon} className="text-2xl text-gray-500 dark:text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
                {title}
            </h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
                {description}
            </p>
            {actionLabel && onAction && (
                <Button
                    color="primary"
                    variant="flat"
                    onPress={onAction}
                    startContent={<Icon icon="mdi:plus" />}
                >
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
