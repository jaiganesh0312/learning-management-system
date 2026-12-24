import { useState } from 'react';
import { Icon } from '@iconify/react';

/** Course thumbnail, with a branded placeholder when it is missing or fails to load. */
export default function CourseImage({ course, className = '' }) {
  const [failed, setFailed] = useState(null);
  const src = course?.thumbnail ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${course.thumbnail}` : null;

  if (src && failed !== src) {
    return <img src={src} alt="" className={`object-cover ${className}`} onError={() => setFailed(src)} />;
  }
  return (
    <div aria-hidden="true" className={`flex items-center justify-center bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200 ${className}`}>
      <Icon icon="mdi:book-open-page-variant-outline" className="text-4xl" />
    </div>
  );
}
