
import { VideoChat } from "@/components/video-chat/video-chat"

const ChatWithVideo = () => {
    return (
        <div className="h-screen flex flex-col gap-8 p-8">
            {/* Original VideoChat */}
            <div className="flex items-center gap-20 mx-auto">
                <VideoChat />
            </div>


        </div>
    )
}

export default ChatWithVideo