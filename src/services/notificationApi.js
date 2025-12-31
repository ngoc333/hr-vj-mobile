// API service for reading markdown notification files
import notification1 from '../api/notifications/1.md?raw';
import notification2 from '../api/notifications/2.md?raw';
import notification3 from '../api/notifications/3.md?raw';
import notification4 from '../api/notifications/4.md?raw';
import notification5 from '../api/notifications/5.md?raw';

// Notification metadata
const notificationMetadata = [
    {
        id: 1,
        title: "Lương tháng 12 đã được cập nhật",
        isRead: false,
        timestamp: "2024-12-20T10:30:00",
        type: "salary"
    },
    {
        id: 2,
        title: "Thông báo mới từ Căn tin",
        isRead: false,
        timestamp: "2024-12-19T15:45:00",
        type: "canteen"
    },
    {
        id: 3,
        title: "Có ý kiến mới trong thảo luận",
        isRead: true,
        timestamp: "2024-12-18T09:15:00",
        type: "discussion"
    },
    {
        id: 4,
        title: "Nhắc nhở: Hoàn thành báo cáo cuối năm",
        isRead: false,
        timestamp: "2024-12-17T14:20:00",
        type: "reminder"
    },
    {
        id: 5,
        title: "Thông báo nghỉ lễ Tết Dương lịch",
        isRead: true,
        timestamp: "2024-12-16T11:00:00",
        type: "holiday"
    }
];

// Map of notification content
const notificationContent = {
    1: notification1,
    2: notification2,
    3: notification3,
    4: notification4,
    5: notification5
};

export const notificationApi = {
    // Get all notifications metadata
    getAllNotifications: async () => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 100));
        return notificationMetadata;
    },

    // Get single notification by ID
    getNotificationById: async (id) => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const metadata = notificationMetadata.find(n => n.id === parseInt(id));
        const content = notificationContent[id];
        
        if (!metadata || !content) {
            throw new Error('Notification not found');
        }
        
        return {
            ...metadata,
            content
        };
    },

    // Mark notification as read
    markAsRead: async (id) => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 50));
        
        const notification = notificationMetadata.find(n => n.id === parseInt(id));
        if (notification) {
            notification.isRead = true;
        }
        
        return { success: true };
    },

    // Mark all notifications as read
    markAllAsRead: async () => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 100));
        
        notificationMetadata.forEach(n => {
            n.isRead = true;
        });
        
        return { success: true };
    }
}; 