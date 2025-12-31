import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { useAuth } from './AuthContext';
import { CloudCog } from 'lucide-react';

const ChatContext = createContext();

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};

// Helper function to decode HTML entities
const decodeHtmlEntities = (text) => {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
};

export const ChatProvider = ({ children }) => {
    const { user, avatar, logout } = useAuth();
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [messages, setMessages] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [currentUser, setCurrentUser] = useState('');
    const [currentUserAvatar, setCurrentUserAvatar] = useState('');
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [connection, setConnection] = useState(null);
    const [readCursors, setReadCursors] = useState({});
    const [lastReadSeq, setLastReadSeq] = useState(0);

    // Initialize user info from AuthContext
    useEffect(() => {
        if (user) {
            const userData = JSON.parse(user)[0];
            const empName = userData.EMP_NAME_ENG || userData.EMP_NAME || 'Guest User';
            const empId = userData.USERID || 'unknown';
            const decodedEmpName = decodeHtmlEntities(empName);
            setCurrentUser(`${decodedEmpName} (${empId})`);

            // Set avatar
            setCurrentUserAvatar(avatar || '');
        } else {
            // Fallback for unauthenticated users
            setCurrentUser('Guest User (guest001)');
            setCurrentUserAvatar('');
        }
    }, [user, avatar]);

    const connectToSignalR = useCallback(async () => {
        if (isConnected) {
            // Disconnect first
            if (connection) {
                try {
                    if (connection.state === signalR.HubConnectionState.Connected) {
                        await connection.invoke("LeaveRoom", "vjcsg");
                    }
                    if (connection.interval) {
                        clearInterval(connection.interval);
                    }
                    await connection.stop();
                } catch (err) {
                    console.error('Error disconnecting before reconnect:', err);
                }
            }
            setConnection(null);
            setIsConnected(false);
            setOnlineUsers([]);
            return;
        }

        setIsConnecting(true);

        try {
            const room = 'vjhr'; // Fixed room as requested
            const user = currentUser || 'User đang login';

            const conn = new signalR.HubConnectionBuilder()
                .withUrl(`https://api.changshin.vn/hub/chat?user=${encodeURIComponent(user)}`)
                .withAutomaticReconnect()
                .build();

            // Handle connection close
            conn.onclose(() => {
                setIsConnected(false);
            });

            // Handle server events
            conn.on("WhoAmI", (u) => {
                const decodedUser = decodeHtmlEntities(u);
                addOnlineUser(decodedUser);
            });

            conn.on("UserOnline", async (u) => {
                const decodedUser = decodeHtmlEntities(u);
                console.log('UserOnline', decodedUser);
                addOnlineUser(decodedUser);
                await updateOnlineUsers(conn);
            });

            conn.on("UserOffline", async (u) => {
                const decodedUser = decodeHtmlEntities(u);
                console.log('UserOffline', decodedUser);
                removeOnlineUser(decodedUser);
                await updateOnlineUsers(conn);
            });

            conn.on("System", (r, m) => {
                const decodedRoom = decodeHtmlEntities(r);
                const decodedMessage = decodeHtmlEntities(m);
                addMessage({
                    type: 'system',
                    room: decodedRoom,
                    text: decodedMessage,
                    timestamp: new Date().toISOString()
                });
            });

            conn.on("Message", (m) => {
                const decodedRoom = decodeHtmlEntities(m.room);
                const decodedFrom = decodeHtmlEntities(m.from);
                const decodedText = decodeHtmlEntities(m.text);
                addMessage({
                    type: 'message',
                    id: m.id,
                    seq: m.seq,
                    room: decodedRoom,
                    from: decodedFrom,
                    text: decodedText,
                    timestamp: m.sentUtc ? new Date(m.sentUtc).toISOString() : new Date().toISOString()
                });

                // Auto-acknowledge read for current user
                if (m.from !== currentUser) {
                    acknowledgeRead(m.seq);
                }
            });

            conn.on("Direct", (m) => {
                const decodedFrom = decodeHtmlEntities(m.from);
                const decodedTo = decodeHtmlEntities(m.to);
                const decodedText = decodeHtmlEntities(m.text);
                addMessage({
                    type: 'direct',
                    from: decodedFrom,
                    to: decodedTo,
                    text: decodedText,
                    timestamp: new Date().toISOString()
                });
            });

            conn.on("Typing", (r, u, t) => {
                // Handle typing indicator if needed
            });

            conn.on("RoomHistory", (r, items) => {
                const decodedRoom = decodeHtmlEntities(r);
                const historyMessages = items.map(m => ({
                    type: 'message',
                    room: decodeHtmlEntities(m.room),
                    from: decodeHtmlEntities(m.from),
                    text: decodeHtmlEntities(m.text),
                    timestamp: m.sentUtc ? new Date(m.sentUtc).toISOString() : new Date().toISOString()
                }));
                setMessages(prev => [...historyMessages, ...prev]);
            });

            conn.on("RoomMembers", (room, members) => {
                const decodedRoom = decodeHtmlEntities(room);
                const decodedMembers = members.map(u => decodeHtmlEntities(u));
                setOnlineUsers(decodedMembers);
            });

            conn.on("ReadCursors", (room, cursors) => {
                setReadCursors(cursors);
            });

            conn.on("ReadCursor", (room, user, seq) => {
                setReadCursors(prev => ({
                    ...prev,
                    [user]: seq
                }));
            });

            conn.on("ForceLogout", (payload) => {
                const reason = payload?.reason || "Bạn đã bị đăng xuất khỏi hệ thống, vui lòng đăng nhập lại";

                // Hiển thị alert với reason nếu có
                if (payload?.reason) {
                    alert(`Thông báo: ${reason}`);
                } else {
                    alert(reason);
                }

                logout(); // Force logout from server, should auto redirect
            });

            await conn.start();
            await conn.invoke("JoinRoom", room);

            setConnection(conn);
            setIsConnected(true);
            setIsConnecting(false);

            // Try to update online users initially
            try {
                await updateOnlineUsers(conn);
            } catch (err) {
                // Initial online users update failed, continuing...
            }

            // Update online users periodically (only if method exists)
            const interval = setInterval(async () => {
                if (conn.state === signalR.HubConnectionState.Connected) {
                    try {
                        await updateOnlineUsers(conn);
                    } catch (err) {
                        // Silently continue if method doesn't exist
                    }
                }
            }, 30000);

            // Store interval for cleanup
            conn.interval = interval;

        } catch (err) {
            setIsConnecting(false);
        }
    }, [isConnected, currentUser]);

    const disconnect = useCallback(async () => {
        if (connection) {
            try {
                // Leave room before disconnecting
                if (connection.state === signalR.HubConnectionState.Connected) {
                    await connection.invoke("LeaveRoom", room);
                }

                if (connection.interval) {
                    clearInterval(connection.interval);
                }
                await connection.stop();
                setConnection(null);
                setIsConnected(false);
                setOnlineUsers([]);
            } catch (err) {
                // Still clean up state even if server call fails
                setConnection(null);
                setIsConnected(false);
                setOnlineUsers([]);
            }
        }
    }, [connection]);

    const addOnlineUser = useCallback((user) => {
        setOnlineUsers(prev => {
            if (!prev.includes(user)) {
                return [...prev, user];
            }
            return prev;
        });
    }, []);

    const removeOnlineUser = useCallback((user) => {
        setOnlineUsers(prev => prev.filter(u => u !== user));
    }, []);

    const updateOnlineUsers = useCallback(async (conn) => {
        if (conn && conn.state === signalR.HubConnectionState.Connected) {
            try {
                // Try to get room members using the correct method name
                await conn.invoke("OnlineUsersInRoom", room);
            } catch (err) {
                // If method doesn't exist, just continue
            }
        }
    }, []);

    const addMessage = useCallback((message) => {
        setMessages(prev => [...prev, message]);
    }, []);

    const acknowledgeRead = useCallback(async (seq) => {
        if (connection && connection.state === signalR.HubConnectionState.Connected) {
            try {
                await connection.invoke("AckReadUpTo", room, seq);
                setLastReadSeq(seq);
            } catch (err) {
                // Error acknowledging read
            }
        }
    }, [connection]);

    const sendMessage = useCallback(async (text) => {
        if (connection && connection.state === signalR.HubConnectionState.Connected) {
            try {
                // Use SendToRoom method as defined in the server
                await connection.invoke("SendToRoom", room, text);

                // Don't add message locally here - let the server response handle it
                // The server will send the message back via the "Message" event
            } catch (err) {
                // Only add message locally if server call fails completely
                addMessage({
                    type: 'message',
                    from: currentUser,
                    text: text,
                    timestamp: new Date().toISOString()
                });
            }
        }
    }, [connection, currentUser, addMessage]);

    const openChat = useCallback(() => {
        setIsChatOpen(true);
    }, []);

    const closeChat = useCallback(() => {
        setIsChatOpen(false);
    }, []);

    // Auto-connect when component mounts and user is available (not Guest)
    useEffect(() => {
        if (currentUser && !currentUser.includes('Guest') && !isConnected && !isConnecting) {
            connectToSignalR();
        }
    }, [currentUser, isConnected, isConnecting, connectToSignalR]);

    const value = {
        isConnected,
        isConnecting,
        messages,
        onlineUsers,
        currentUser,
        currentUserAvatar,
        isChatOpen,
        readCursors,
        lastReadSeq,
        connectToSignalR,
        disconnect,
        sendMessage,
        acknowledgeRead,
        openChat,
        closeChat
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
};
