import Skeleton from "./Skeleton";

function MessageListSkeleton()
{
    return (
        <div className="flex flex-col gap-4 p-4">
            {[...Array(8)].map((_, i) => (
                <div key={i} className={`flex gap-3 ${i % 3 === 0 ? 'flex-row-reverse' : ''}`}>
                    <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                    <div className="flex flex-col gap-1.5">
                        <Skeleton className="w-16 h-2.5" />
                        <Skeleton className={`h-9 rounded-2xl ${i % 2 === 0 ? 'w-48' : 'w-64'}`} />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default MessageListSkeleton;