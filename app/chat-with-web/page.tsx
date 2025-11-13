
import { WebChatInterface } from '@/components/web-chat/web-chat-interface';

const ChatWithWeb = () => {
    return (
        <div className="h-screen p-4">
            <div className="h-full max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Chat with Website</h1>
                    <p className="text-gray-600">
                        Enter any website URL to create an AI knowledge agent that can answer questions about the content.
                    </p>
                </div>
                <div className="h-[calc(100vh-8rem)]">
                    <WebChatInterface />
                </div>
            </div>
        </div>
    );
};

export default ChatWithWeb;