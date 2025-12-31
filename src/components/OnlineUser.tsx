import { Users } from 'lucide-react';
// @ts-ignore
import { useChat } from '@/contexts/ChatContext';
// @ts-ignore
import Counter from './Counter';

const OnlineUser = () => {
  // @ts-ignore
  const { onlineUsers, isConnected } = useChat();

  // Calculate places dynamically based on user count
  const userCount = onlineUsers.length;
  const getPlaces = (count: number): number[] => {
    if (count >= 100) return [100, 10, 1];
    if (count >= 10) return [10, 1];
    return [1];
  };
  const places = getPlaces(userCount);

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-blue-500/10 via-pink-500/10 to-purple-500/10 border border-blue-200/20">
      <div className="relative">
        <Users className={`h-5 w-5 ${isConnected ? 'text-blue-400' : 'text-gray-400'}`} />
        {isConnected && (
          <div className="absolute -top-1 -right-1 h-2 w-2 bg-green-500 rounded-full animate-pulse" />
        )}
      </div>
      <Counter
        value={userCount}
        places={places}
        fontSize={20}
        padding={0}
        gap={0}
        textColor="white"
        fontWeight={600}
      />
      <span className="text-sm text-white/80 font-medium">
        online
      </span>
    </div>
  );
};

export default OnlineUser;

