import { useEffect } from 'react';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';

export default function Feedback() {
  const { setHeaderConfig } = usePageHeader();

  useEffect(() => {
    setHeaderConfig({
      title: 'Góp ý & phản ánh'
    });

    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig]);

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          <div className="flex-1 pb-6">
            <p className="text-gray-600 dark:text-gray-400">Nội dung trang góp ý & phản ánh</p>
          </div>
        </div>
      </div>
    </div>
  );
}

