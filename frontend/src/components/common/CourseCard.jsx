import CourseImage from '@/components/common/CourseImage';
import formatDuration from '@/utils/formatDuration';
import React from 'react';
import { Card, CardBody, CardFooter, Button, Chip, Progress } from "@/components/ui";
import { Icon } from "@iconify/react";
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";

export default function CourseCard({ course, showProgress = false, enrollmentProgress }) {
    const levelColors = {
        beginner: 'success',
        intermediate: 'warning',
        advanced: 'danger'
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
        >
            <Card className="h-full">
                <CardBody className="p-0">
                    <div className="relative">
                        <CourseImage course={course} className="w-full aspect-video" />
                        <div className="absolute top-3 right-3">
                            <Chip
                                color={levelColors[course.level] || 'default'}
                                variant="solid"
                                size="sm"
                                className="capitalize"
                            >
                                {course.level}
                            </Chip>
                        </div>
                        {course.isPublished === false && (
                            <div className="absolute top-3 left-3">
                                <Chip color="warning" variant="flat" size="sm">
                                    Draft
                                </Chip>
                            </div>
                        )}
                    </div>

                    <div className="p-4">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                            {course.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 empty:hidden">
                            {course.description}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                            <div className="flex items-center gap-1">
                                <Icon icon="mdi:clock-outline" className="text-lg" />
                                <span>{formatDuration(course.duration)}</span>
                            </div>
                            {course.category && (
                                <div className="flex items-center gap-1">
                                    <Icon icon="mdi:tag-outline" className="text-lg" />
                                    <span className="capitalize">{course.category}</span>
                                </div>
                            )}
                        </div>

                        {showProgress && enrollmentProgress !== undefined && (
                            <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Progress</span>
                                    <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                                        {Math.round(enrollmentProgress)}%
                                    </span>
                                </div>
                                <Progress
                                    value={enrollmentProgress}
                                    color="primary"
                                    size="sm"
                                    className="max-w-full"
                                />
                            </div>
                        )}
                    </div>
                </CardBody>

                <CardFooter className="pt-0 px-4 pb-4">
                    <Button
                        as={Link}
                        to={`/courses/${course.id}`}
                        color="primary"
                        variant="flat"
                        className="w-full"
                            endContent={<Icon icon="mdi:arrow-right" />}
                        >
                            {showProgress ? 'Continue Learning' : 'View Course'}
                        </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
