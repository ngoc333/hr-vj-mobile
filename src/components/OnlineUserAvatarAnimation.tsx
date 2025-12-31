import { useEffect, useState, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
// @ts-ignore
import { useChat } from '@/contexts/ChatContext';

const getAvatarUrl = (userString: string): string | null => {
  // Extract USERID from user string format: "Name (USERID)"
  const match = userString.match(/\((\d+)\)/);
  if (match && match[1]) {
    return `https://api.changshin.vn/EmployeePhoto/${match[1]}.png`;
  }
  return null;
};

interface AnimatedAvatar {
  id: string;
  userString: string;
  avatarUrl: string | null;
  type: 'online' | 'offline';
}

export default function OnlineUserAvatarAnimation() {
  // @ts-ignore
  const { onlineUsers } = useChat();
  const [animatedAvatars, setAnimatedAvatars] = useState<AnimatedAvatar[]>([]);
  const previousUsersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Convert current onlineUsers to Set for easy comparison
    const currentUsersSet = new Set<string>(onlineUsers as string[]);
    
    // Find new users that just came online
    const newUsers = (onlineUsers as string[]).filter(
      (user: string) => !previousUsersRef.current.has(user)
    );

    // Find users that just went offline
    const offlineUsers = Array.from(previousUsersRef.current).filter(
      (user: string) => !currentUsersSet.has(user)
    );

    // Handle new online users
    if (newUsers.length > 0) {
      newUsers.forEach((userString: string) => {
        const avatarUrl = getAvatarUrl(userString);
        const newAvatar: AnimatedAvatar = {
          id: `${userString}-${Date.now()}-${Math.random()}`,
          userString,
          avatarUrl,
          type: 'online',
        };

        setAnimatedAvatars((prev) => [...prev, newAvatar]);

        // Remove avatar after animation completes (total duration ~3s)
        setTimeout(() => {
          setAnimatedAvatars((prev) =>
            prev.filter((avatar) => avatar.id !== newAvatar.id)
          );
        }, 3000);
      });
    }

    // Handle offline users
    if (offlineUsers.length > 0) {
      offlineUsers.forEach((userString: string) => {
        const avatarUrl = getAvatarUrl(userString);
        const offlineAvatar: AnimatedAvatar = {
          id: `${userString}-offline-${Date.now()}-${Math.random()}`,
          userString,
          avatarUrl,
          type: 'offline',
        };

        setAnimatedAvatars((prev) => [...prev, offlineAvatar]);

        // Remove avatar after animation completes (total duration ~3s)
        setTimeout(() => {
          setAnimatedAvatars((prev) =>
            prev.filter((avatar) => avatar.id !== offlineAvatar.id)
          );
        }, 3000);
      });
    }

    // Update previous users ref
    previousUsersRef.current = currentUsersSet;
  }, [onlineUsers]);

  if (animatedAvatars.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full h-24 overflow-visible pointer-events-none border-t-2 border-green-500 border-dashed">
     
      {animatedAvatars.map((avatar) => (
        <div
          key={avatar.id}
          className="absolute top-0 left-0 w-full h-full flex items-center justify-center"
          style={{
            animation: avatar.type === 'online' 
              ? 'avatarSlideOnline 3s ease-in-out forwards'
              : 'avatarSlideOffline 3s ease-in-out forwards',
            zIndex: avatar.type === 'online' ? 20 : 10,
          }}
        >
          <div className="flex flex-col items-center justify-center">
            {/* Arrow and text above avatar */}
            <div className="flex items-center gap-1 mb-1 px-2  rounded-full bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-600">
              {avatar.type === 'online' ? (
                <>
                  <ArrowLeft className="w-3 h-3 text-green-600 dark:text-green-400" />
                  <span className="text-xs font-semibold text-green-600 dark:text-green-400">Vào</span>
                </>
              ) : (
                <>
                  <ArrowRight className="w-3 h-3 text-red-600 dark:text-red-400" />
                  <span className="text-xs font-semibold text-red-600 dark:text-red-400">Ra</span>
                </>
              )}
            </div>
            
            {/* Avatar */}
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-blue-500 overflow-hidden">
              {avatar.avatarUrl ? (
                <img
                  src={avatar.avatarUrl}
                  alt="User avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to default avatar if image fails to load
                    (e.target as HTMLImageElement).src = '';
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                  <span className="text-gray-600 dark:text-gray-300 text-xs">
                    ?
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
      <style>{`
        @keyframes avatarSlideOnline {
          0% {
            transform: translateX(100%);
            opacity: 0;
          }
          5% {
            opacity: 1;
          }
          20% {
            transform: translateX(0%);
            opacity: 1;
          }
          80% {
            transform: translateX(0%);
            opacity: 1;
          }
          95% {
            opacity: 1;
          }
          100% {
            transform: translateX(-100%);
            opacity: 0;
          }
        }

        @keyframes avatarSlideOffline {
          0% {
            transform: translateX(-100%) scale(1);
            opacity: 0;
          }
          5% {
            opacity: 1;
          }
          20% {
            transform: translateX(0%) scale(0.6);
            opacity: 1;
          }
          50% {
            transform: translateX(0%) scale(0.5);
            opacity: 0.8;
          }
          80% {
            transform: translateX(0%) scale(0.6);
            opacity: 1;
          }
          95% {
            opacity: 1;
          }
          100% {
            transform: translateX(100%) scale(1);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

